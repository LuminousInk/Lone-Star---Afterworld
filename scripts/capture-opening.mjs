// A small, silent phone walkthrough. Use actual touchscreen taps, including
// a visible touch indicator. Step the animation clock and hold the menus long
// enough to read. This is an offline capture, not a realtime FPS benchmark.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {openBrowser} from './browser.mjs';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {firstSurvey} from '../src/ui/first-orders.mjs';
import {playLesson} from './capture-lesson.mjs';

const file='dist/owb-texas-3d.html',out=process.argv[2]||'.work/eden-opening';
const width=390,height=844,rate=20,kind=process.argv[3]||'opening';
assert.ok(['opening','lesson'].includes(kind));
await mkdir(out,{recursive:true});
assert.equal((await readdir(out)).length,0,'Use an empty capture directory.');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const s=newGame(2077,'eden'),band=bandsOf(s)[0],targetRegionId=firstSurvey(s,band);
const {page,browser,errors,warnings,requests}=await openBrowser(file,{view:{width,height},touch:true});
const log={browser:browser.version(),sha256:sha(await readFile(file)),width,height,rate,frames:0,
  taps:[],stops:[],errors,warnings,requests};
const step=(ms=50)=>page.evaluate(elapsed=>window.expose(elapsed),ms);
const frameName=i=>join(out,String(i).padStart(4,'0')+'.jpg');
const shoot=async frames=>{
  const data=await page.screenshot({type:'jpeg',quality:96,scale:'css',animations:'disabled',timeout:120000});
  assert.ok(data.length>7000,'Empty view');
  for(let i=0;i<frames;i++)await writeFile(frameName(log.frames++),data);
};
async function run(frames){
  for(let i=0;i<frames;i++){await step();await shoot(1)}
}
async function tap(id,selector='[data-do="'+id+'"]'){
  const el=page.locator(selector+':visible').first();
  await el.waitFor({state:'visible',timeout:90000});
  const [x,y]=await el.evaluate(e=>{
    if(e.disabled)throw Error('Disabled '+e.outerHTML.slice(0,100));
    e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    const r=e.getBoundingClientRect();
    const x=Math.floor(r.x+r.width/2),y=Math.floor(r.y+r.height/2);
    if(!e.contains(document.elementFromPoint(x,y)))throw Error('Tap would miss '+e.outerHTML.slice(0,100));
    const mark=document.getElementById('touch-mark');
    if(e.closest('dialog'))e.closest('dialog').append(mark);
    mark.style.left=x+'px';mark.style.top=y+'px';mark.hidden=false;
    return [x,y];
  });
  log.taps.push({id,x,y,frame:log.frames});
  console.log(id,log.frames,x,y);
  await shoot(5);
  await page.evaluate(()=>document.getElementById('touch-mark').hidden=true);
  await page.touchscreen.tap(x,y);await step();
}
async function verify(label){
  const status=await page.evaluate(()=>{
    const game=window.__OWB_3D__,r=game.stats();
    return {hash:game.hash(),day:game.state().day,webgl2:r.webgl2,programs:r.programsOK,
      gl:r.glError,selected:game.ui().band,region:game.ui().region,view:r.camera};
  });
  assert.equal(status.hash,stateHash(s),label);assert.equal(status.day,s.day);
  assert.equal(status.selected,band.id);assert.ok(status.webgl2&&status.programs&&status.gl===0);
  log.stops.push({label,frame:log.frames,...status});
}
try{
  await page.evaluate(async()=>{
    await document.fonts.ready;
    let id=0,t=performance.now(),pending=new Map();
    window.requestAnimationFrame=callback=>{pending.set(++id,callback);return id};
    window.cancelAnimationFrame=key=>pending.delete(key);
    window.expose=ms=>{
      t+=ms;
      const batch=pending;pending=new Map();
      for(const callback of batch.values())callback(t);
    };
    const dot=document.createElement('div');
    dot.id='touch-mark';dot.hidden=true;
    dot.style.cssText='position:fixed;transform:translate(-50%,-50%);pointer-events:none;z-index:2147483647;border-radius:50%;width:37px;height:37px;border:2px solid #fffce5;box-shadow:0 1px 5px #111,0 0 0 5px #ffdd8a35;background:#fbeabd35';
    document.body.append(dot);
  });
  await shoot(20);
  if(kind==='lesson'){
    await playLesson({page,log,s,verify,shoot,step,tap,run});
  }else await opening();
  assert.deepEqual([...errors,...warnings,...requests],[]);
} catch(error){
  await page.screenshot({path:join(out,'diagnostic.png')}).catch(()=>{});
  throw error;
} finally {
  await browser.close();
}

async function opening(){
  await tap('nations');await tap('nationList');await shoot(20);
  await tap('Eden','[data-preview="eden"]');await shoot(27);
  await tap('select:eden');await shoot(15);
  await tap('begin');await step(60);
  for(let i=0;i<80;i++){
    await step(90);
    if(await page.evaluate(()=>window.__OWB_3D__?.ui()?.modal==='briefing'&&__OWB_3D__.stats()?.frames>0))break;
    await page.waitForTimeout(50);
  }
  await verify('Briefing');await shoot(32);
  await tap('scout:'+targetRegionId);await run(25);
  await verify('Preview');await shoot(10);
  await tap('Explore','.orders button[data-cmd].primary');
  assert.ok(issue(s,{type:'Move',bandId:band.id,targetRegionId}).ok);
  await verify('Departing');await run(18);
  for(const label of ['On the road','Arrival']){
    await tap('day');assert.ok(tick(s));await run(24);await verify(label);
  }
  assert.equal(band.regionId,targetRegionId);assert.equal(s.day,3);
  await tap('tools','.map-tools [data-do="tools"]');await shoot(13);
  await tap('photo','#camera-options [data-do="photo"]');await shoot(15);
  await tap('focusBand','.camera-strip [data-do="focusBand"]');await run(33);
  await tap('shutter');await run(39);await verify('Vault Watch in Brady');
  assert.ok(log.stops.at(-1).view.distance<.65);
}

const video=join(out,kind==='opening'?'eden.mp4':'first-week.mp4');
const ffmpeg=(...args)=>execFileSync('ffmpeg',['-v','error','-threads','2',...args],{stdio:'inherit'});
ffmpeg('-framerate',String(rate),'-i',join(out,'%04d.jpg'),'-frames:v',String(log.frames),
  '-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
  '-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
  '-an','-c:v','libx264','-threads','2','-crf','20','-preset','medium','-movflags','+faststart',video);
ffmpeg('-xerror','-i',video,'-f','null','-');
const bytes=await readFile(video);
log.movie=sha(bytes);
if(kind==='lesson'){
  log.bytes=bytes.length;
  assert.ok(log.bytes<4e6&&bytes.indexOf('moov')>0&&bytes.indexOf('moov')<bytes.indexOf('mdat'));
  const decoded=execFileSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0',
    '-show_entries','stream=nb_read_frames,duration,r_frame_rate,width,height,codec_name,pix_fmt','-of','json',video]);
  const meta=JSON.parse(decoded.toString()).streams[0];
  assert.equal(meta.codec_name,'h264');assert.equal(meta.pix_fmt,'yuv420p');
  assert.equal(meta.r_frame_rate,rate+'/1');assert.equal(+meta.nb_read_frames,log.frames);
  assert.equal(+meta.duration,log.frames/rate);assert.equal(meta.width,width);assert.equal(meta.height,height);
  log.seconds=+meta.duration;
}
await writeFile(join(out,kind==='opening'?'phone.json':'first-week.json'),JSON.stringify(log,null,2)+'\n');
console.log(log.frames,'frames recorded',video,log.movie);
