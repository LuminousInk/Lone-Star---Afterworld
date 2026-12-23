// A portrait contact reel, with a chapter per detent. Hold the actual
// browser screenshots rather than interpolating the soldiers between stops.
import assert from 'node:assert/strict';
import {openBrowser} from '../browser.mjs';
import {inspectViewport,assertViewport} from '../measure.mjs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {FACTIONS,ORIGINS} from '../../src/sim/canon_texas.mjs';

const [dir='.work/pocket',html='dist/owb-texas-3d.html',mode='all']=process.argv.slice(2);
assert(['all','capture','encode'].includes(mode));
const key=f=>join(dir,f),sha=b=>createHash('sha256').update(b).digest('hex');
const game=sha(await readFile(html)),width=390,height=844,scale=2,rate=12,hold=2;
const number=n=>String(n).padStart(2,'0');
const photo=n=>key(number(n)+'.jpg');
const hz=44100,seconds=FACTIONS.length*hold;
await mkdir(dir,{recursive:true});
if(mode!=='encode'){
  const {browser,page,errors,warnings,requests}=await openBrowser(html,{view:{width,height},touch:true,scale});
  const log={game,width,height,scale,hold,engine:browser.version(),errors,warnings,requests,stops:[]};
  const pcm=new Float32Array(hz*seconds);
  const tap=op=>page.locator('[data-do="'+op+'"]:visible').first().tap();
  const settle=async()=>page.evaluate(async()=>{
    // Wait for the two actual WebP images in the new station, the change
    // of number, and the transient entry animation to complete.
    await Promise.all([...document.querySelectorAll('.catalog .company [data-portrait]')].map(async e=>{
      const raw=getComputedStyle(e).backgroundImage;
      const img=new Image();img.src=raw.slice(5,-2);await img.decode();
      if(img.width<400||img.height<360)throw Error('Portrait too small');
    }));
    await Promise.allSettled(document.getAnimations().filter(a=>a.playState==='running'&&
      Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished));
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
  });
  try{
    await page.evaluate(async()=>{
      await document.fonts.ready;
      const start=AudioBufferSourceNode.prototype.start;
      window.sounds=[];
      AudioBufferSourceNode.prototype.start=function(...args){
        const buf=this.buffer;
        if(buf)sounds.push({hz:buf.sampleRate,values:Array.from(buf.getChannelData(0))});
        return start.apply(this,args);
      };
    });
    for(const [i,id] of FACTIONS.entries()){
      await tap(i?'tune:next':'nations');
      await page.waitForFunction(name=>window.__OWB_3D__.ui().preview===name,id);
      await settle();
      const item=await page.evaluate(()=>{
        const get=s=>document.querySelector(s);
        const flag=get('.radio-mark canvas');
        return {
          name:get('.nation-info h3').textContent,flag:get('.radio-mark').dataset.ensign,
          value:get('#dial').getAttribute('aria-valuenow'),choose:get('.choose-here').dataset.do,
          members:[...document.querySelectorAll('.catalog .company [data-portrait]')].map(e=>e.dataset.portrait),
          gl:flag.getContext('webgl2').getError(),blank:__OWB_3D__.state()===null,
          sounds:sounds.splice(0)
        };
      });
      const {sounds,...state}=item,n=i+1;
      assert.deepEqual(state,{name:ORIGINS[id].name,flag:id,value:String(n),choose:'select:'+id,
        members:['far-'+id,id],gl:0,blank:true});
      const layout=assertViewport(await page.evaluate(inspectViewport),id,width,height);
      const frame=await page.screenshot({type:'jpeg',quality:95,scale:'device',animations:'disabled',path:photo(n)});
      assert(frame.length>24000);
      const cues=sounds.map(s=>{
        assert.equal(s.hz,hz);assert(s.values.length>500&&s.values.length<hz);
        const offset=Math.round(hz*(i*hold+.04));
        for(const [j,value] of s.values.entries())pcm[offset+j]+=value;
        return s.values.length;
      });
      log.stops.push({n,id,name:item.name,controls:layout.controlCount,cues,jpg:sha(frame)});
      console.log(n,item.name,frame.length,'bytes',cues);
    }
    await tap('tune:next');await settle();
    assert.equal(await page.evaluate(()=>__OWB_3D__.ui().preview),FACTIONS[0]);
    assert.equal(await page.evaluate(()=>__OWB_3D__.state()),null);
    assert.deepEqual([...errors,...warnings,...requests],[]);
    assert.equal(new Set(log.stops.map(s=>s.jpg)).size,39);
    const peak=pcm.reduce((max,v)=>Math.max(max,Math.abs(v)),0);
    assert(peak>.001&&Number.isFinite(peak)&&peak<1);
    for(let i=0;i<pcm.length;i++)pcm[i]*=.36/peak;
    const track=Buffer.from(pcm.buffer);log.audio=sha(track);
    await writeFile(key('dial.f32'),track);
    await writeFile(key('capture.json'),JSON.stringify(log,null,2)+'\n');
  }catch(e){
    await page.screenshot({path:key('error.png')}).catch(()=>{});throw e;
  }finally{await browser.close()}
}
if(mode==='capture')process.exit(0);
const log=JSON.parse(await readFile(key('capture.json')));
assert.equal(log.game,game);
assert.deepEqual(log.stops.map(s=>s.id),FACTIONS);
assert.deepEqual([log.width,log.height,log.scale,log.hold],[width,height,scale,hold]);
assert.equal(sha(await readFile(key('dial.f32'))),log.audio);
let chapters=';FFMETADATA1\ntitle=Texas · The nation dial\n';
for(const {n,name,jpg,id} of log.stops){
  assert.equal(sha(await readFile(photo(n))),jpg);
  assert.equal(ORIGINS[id].name,name);
  assert(!/[\n\r\\;#=]/.test(name));
  chapters+='[CHAPTER]\nTIMEBASE=1/1000\nSTART='+(n-1)*1000*hold+'\nEND='+n*1000*hold+'\ntitle='+number(n)+' · '+name+'\n';
}
await writeFile(key('chapters.txt'),chapters);
const ffmpeg=(...args)=>execFileSync('ffmpeg',['-y','-v','error',...args],{stdio:'inherit'});
const video=key('all-39.mp4'),w=width,h=height;
ffmpeg('-threads','2','-framerate','1/'+hold,'-start_number','1','-i',key('%02d.jpg'),
  '-f','f32le','-ar',String(hz),'-ac','1','-i',key('dial.f32'),'-i',key('chapters.txt'),
  '-map','0:v:0','-map','1:a:0','-map_metadata','2','-map_chapters','2',
  '-vf','scale='+w+':'+h+':flags=lanczos:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p,fps='+rate,
  '-threads','2','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
  '-c:v','libx264','-preset','medium','-crf','22','-g',String(rate*hold),
  '-force_key_frames','chapters','-c:a','aac','-b:a','64k','-movflags','+faststart',video);
ffmpeg('-xerror','-threads','2','-i',video,'-f','null','-');
const info=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_chapters','-show_entries',
 'stream=nb_read_frames,duration,r_frame_rate,width,height,codec_name,pix_fmt','-of','json',video]));
const [v,a]=info.streams;
assert.equal(v.codec_name,'h264');assert.equal(v.pix_fmt,'yuv420p');
assert.equal(v.r_frame_rate,rate+'/1');assert.equal(+v.nb_read_frames,rate*seconds);
assert.equal(+v.duration,seconds);assert.equal(v.width,w);assert.equal(v.height,h);
assert.equal(a.codec_name,'aac');assert(Math.abs(+a.duration-seconds)<.1);
assert.equal(info.chapters.length,39);
for(const [i,c] of info.chapters.entries()){
  assert.equal(c.tags.title,number(i+1)+' · '+ORIGINS[FACTIONS[i]].name);
  assert.equal(+c.start_time,i*hold);
  assert.equal(+c.end_time,(i+1)*hold);
}
// Check the first frame at each chapter boundary. An off-by-one in the
// image sequence would put a different country's name or flag on screen.
const tiny=(...args)=>execFileSync('ffmpeg',['-v','error','-threads','2',...args,
  '-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:32*1024*1024});
const size='scale=180:390:flags=area',stride=180*390*3;
const original=tiny('-framerate','1/'+hold,'-start_number','1','-i',key('%02d.jpg'),
  '-vf',size+':in_range=pc:in_color_matrix=bt601');
const decoded=tiny('-i',video,'-vf','select=not(mod(n\\,'+(rate*hold)+')),'+size+':in_range=tv:in_color_matrix=bt709');
assert.equal(original.length,stride*39);assert.equal(decoded.length,original.length);
for(const [i,stop] of log.stops.entries()){
  let error=0,nearest=Infinity;
  for(let j=0;j<39;j++){
    let distance=0;
    for(let p=0;p<stride;p+=7)distance+=Math.abs(original[j*stride+p]-decoded[i*stride+p]);
    distance/=Math.ceil(stride/7);
    if(i===j)error=distance;else nearest=Math.min(nearest,distance);
  }
  assert(error<6&&error<nearest,stop.id+' chapter does not match the screenshot');
  stop.error=+error.toFixed(3);stop.other=+nearest.toFixed(3);
}
const bytes=await readFile(video);
log.movie={width:w,height:h,rate,seconds,chapters:info.chapters.length,bytes:bytes.length,sha256:sha(bytes)};
await writeFile(key('pocket.json'),JSON.stringify(log,null,2)+'\n');
console.log('Verified',log.movie);
