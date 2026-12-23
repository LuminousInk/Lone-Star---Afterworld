// Record the production HTML, including its DOM, real pointer handling,
// generated ZzFX samples and rendered 3D frames. Advance presentation time
// between frames so a software GPU can finish rendering before capture.
// The real-time interaction / playback test is check.mjs.
import assert from 'node:assert/strict';
import {openBrowser} from '../browser.mjs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {newGame} from '../../src/sim/state.mjs';
import {stateHash} from '../../src/sim/hash.mjs';
import {bandsOf} from '../../src/sim/world.mjs';
import {issue} from '../../src/sim/commands.mjs';
import {tick} from '../../src/sim/tick.mjs';
import {firstSurvey} from '../../src/ui/first-orders.mjs';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';
const [html='dist/owb-texas-3d.html',out='.work/tx77-film',cut='route']=process.argv.slice(2);
const sha=b=>createHash('sha256').update(b).digest('hex');
const width=1280,height=720,rate=16,dt=1000/rate;
const file=join(out,'game.html');
await mkdir(out,{recursive:true});await copyFile(html,file);
const {browser,page,errors,warnings,requests}=await openBrowser(file,{view:{width,height}});
const log={game:sha(await readFile(file)),width,height,rate,frames:0,cut,
  engine:browser.version(),errors,warnings,requests,actions:[],stations:[],screens:[]};
const s=newGame(2077,'eden'),b=bandsOf(s)[0],targetRegionId=firstSurvey(s,b);
const key=name=>join(out,name);
const fileFor=i=>key(String(i).padStart(4,'0')+'.jpg');
let samples=[];
const status=()=>page.evaluate(()=>{
  const app=window.__OWB_3D__,u=app.ui(),r=app.stats();
  return {station:u.origin,modal:u.modal,day:app.state()?.day,hash:app.hash(),speed:u.speed,
    program:r?.programsOK,gl:r?.glError,frames:r?.frames};
});
async function setup(){
  await page.evaluate(async()=>{
    await Promise.all([...document.fonts].map(f=>f.load()));
    let wall=performance.now(),frame=0,id=0,todo=new Map();
    window.requestAnimationFrame=fn=>{todo.set(++id,fn);return id};
    window.cancelAnimationFrame=i=>todo.delete(i);
    Object.defineProperty(performance,'now',{value:()=>wall});
    const seen=new WeakMap();
    const capture=window.exposure={bursts:[]};
    capture.tick=(at,ms,draw)=>{
      wall+=ms;frame=at;
      if(draw){
        const batch=todo;todo=new Map();
        for(const f of batch.values())f(wall);
      }
      for(const anim of document.getAnimations()){
        if(!seen.has(anim)){
          seen.set(anim,anim.playState==='paused'?Infinity:wall);
          anim.pause();
        }
        const when=seen.get(anim);
        anim.currentTime=Number.isFinite(when)?Math.max(0,wall-when):0;
      }
    };
    const play=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const data=this.buffer;
      if(data)capture.bursts.push({frame,hz:data.sampleRate,values:Array.from(data.getChannelData(0))});
      return play.apply(this,args);
    };
  });
}
const advance=(ms=dt,draw=true)=>page.evaluate(([at,ms,draw])=>window.exposure.tick(at,ms,draw),[log.frames,ms,draw]);
async function snap(frames=1){
  const bytes=await page.screenshot({type:'jpeg',quality:95,scale:'css',timeout:150000});
  assert.ok(bytes.length>10000);
  for(let i=0;i<frames;i++)await writeFile(fileFor(log.frames++),bytes);
}
async function run(n,draw=true){
  for(let i=0;i<n;i++){await advance(dt,draw);await snap()}
}
async function hold(n){
  await advance(dt);await snap(n);
  await advance(dt*(n-1),false);
}
async function control(action,selector='[data-do="'+action+'"]',fx=.5){
  const [x,y]=await page.evaluate(([selector,fx])=>{
    const e=[...document.querySelectorAll(selector)].find(el=>el.offsetWidth>0);
    if(!e||e.disabled)throw Error('No active '+selector);
    const r=e.getBoundingClientRect();
    const x=Math.round(r.x+fx*r.width),y=Math.round(r.y+r.height/2);
    if(!e.contains(document.elementFromPoint(x,y)))throw Error('Missed '+selector);
    return [x,y];
  },[selector,fx]);
  console.log(log.frames,action,x,y);
  log.actions.push({action,x,y,at:log.frames});
  await page.mouse.move(x,y);await page.mouse.down();
  await advance(0);await advance(dt);
  await snap(2);
  await advance(dt,false);
  await page.mouse.up();
  await advance(0,false);
}
async function checkpoint(name){
  const r=await status();
  log.screens.push({name,frame:log.frames,...r});
  console.log('At',log.frames,name,r.day,r.hash);
  assert.equal(r.hash,stateHash(s));
  assert.ok(r.program&&r.gl===0&&r.frames>0);
}
// Use real pointer events on the rim. The player can see the knob,
// the flags, both bands and the flashing units drum track the same station.
async function turnRim(from,to,frames=7){
  const {x,y,r}=await page.evaluate(()=>{
    const b=document.querySelector('#dial').getBoundingClientRect();
    return {x:b.x+b.width/2,y:b.y+b.height/2,r:b.width*.39};
  });
  const point=async n=>{
    const a=2*Math.PI*n/FACTIONS.length;
    await page.mouse.move(x+r*Math.sin(a),y-r*Math.cos(a));
  };
  await point(from);
  await page.mouse.down();
  log.actions.push({action:'dial',from,to,at:log.frames});
  for(let t=0;t<frames;t++){
    await point(from+(to-from)*(1-Math.cos(Math.PI*(t+1)/frames))*.5);
    await run(1);
  }
  await page.mouse.up();
  await station(to);
}
async function station(index,live=false){
  const v=await page.evaluate(()=>{
    const game=window.__OWB_3D__,u=game.ui(),f=game.figure();
    const flag=document.querySelector('.radio-mark canvas');
    return {active:u.preview,models:document.querySelectorAll('.broadcast [data-portrait]').length,
      dial:Number(document.getElementById('dial').getAttribute('aria-valuenow')),
      glError:flag?.getContext('webgl2')?.getError(),visible:f?.displayed,program:f?.programsOK,
      frame:f?.frames,gl:f?.glError,state:game.state()};
  });
  assert.equal(v.active,FACTIONS[index]);assert.equal(v.dial,index+1);assert.equal(v.state,null);
  if(live)assert.ok(v.visible===2&&v.program&&v.frame>0&&v.gl===0);
  else{assert.equal(v.models,2);assert.equal(v.glError,0)}
  log.stations.push(v.active);
  console.log('At',log.frames,'tuned to',v.active,live?'studio':'receiver');
}
async function compare(){
  await advance(0);await run(20);
  await control('nations');await run(12);await station(0);
  await control('muster:open');await run(8);await station(0,true);
  const movement=await page.evaluate(()=>__OWB_3D__.figure().motion.elapsed);
  await control('turn:march');await run(22);await station(0,true);
  const rig=await page.evaluate(()=>__OWB_3D__.figure());
  assert.ok(rig.motion.walking&&rig.motion.elapsed!==movement);
  await control('tune:next');await run(16);await station(1,true);
  await control('muster:close');await run(13);await station(1);
  for(let i=1;i<5;i++){
    await turnRim(i,i+1);
    await run(i===4?23:13);
  }
  await control('select:eden');
  await page.mouse.move(0,height-1);
  await run(23);
  const now=await status();assert.equal(now.station,'eden');assert.equal(now.hash,null);
}
async function chooseNation(){
  assert.equal(FACTIONS[0],'tex_bos');assert(FACTIONS.includes('eden'));
  await advance(0);await run(6);await hold(24);
  await control('nations');
  await run(5);await station(0);await hold(17);
  await turnRim(0,5,18);
  await run(4);await hold(21);
  await control('select:eden');
  const now=await status();assert.equal(now.station,'eden');assert.equal(now.hash,null);
  log.stations.push(now.station);
  await page.mouse.move(0,height-1);
  await hold(21);
}
async function depart(){
  await control('begin','.plate-key.start .plunger');
  await run(4,false);
  for(let i=0;i<60;i++){
    await advance(dt);
    const r=await status();
    if(r.modal==='briefing'&&r.frames>1)break;
  }
  await checkpoint('Eden');await hold(32);
  await control('scout:'+targetRegionId);await run(17);await hold(15);
  await checkpoint('Survey preview');
  await control('explore','.orders button[data-cmd].primary');
  assert.ok(issue(s,{type:'Move',bandId:b.id,targetRegionId}).ok);
  await run(12);await checkpoint('Departing');
  await control('play','.time-row .transport');
  await page.mouse.move(0,height-1);
  let stopped=false;
  for(let i=0;i<55;i++){
    await run(1);
    const actual=await status();
    if(actual.day!==s.day){
      assert.ok(tick(s));assert.equal(actual.day,s.day);
      await checkpoint(s.day===3?'Brady':'On the road');
    }
    if(actual.day===3&&!actual.speed){stopped=true;break}
  }
  assert(stopped);assert.equal(b.regionId,targetRegionId);
  await run(7);await hold(16);
  await control('armory');
  await page.mouse.move(0,height-1);
  await run(6);
  await checkpoint('Equipment');
  assert.equal(log.screens.at(-1).modal,'equipment');
  assert.ok(await page.evaluate(()=>window.__OWB_3D__.figure()?.programsOK));
  await hold(26);
  await control('medStims','#rack-medStims');
  await page.mouse.move(0,height-1);await hold(20);
  assert.equal(await page.evaluate(()=>window.__OWB_3D__.ui().gearSlot),'medStims');
  await control('dismiss','.done-key');await run(4);
  await control('tray:nav');await hold(12);
  await control('band','#campaign-menu [data-do=band]');
  await page.mouse.move(0,height-1);await run(14);await hold(18);
  await checkpoint('Vault Watch');
  assert.equal(log.screens.at(-1).modal,'band');
}
try{
  await setup();
  if(cut==='dial')await compare();else await chooseNation();
  if(cut==='route')await depart();
  samples=await page.evaluate(()=>window.exposure.bursts);
  assert.deepEqual([...errors,...warnings,...requests],[]);
  assert.equal(sha(await readFile(file)),log.game);
}catch(e){
  await page.screenshot({path:key('failed.png')}).catch(()=>{});
  throw e;
}finally{await browser.close()}
const pcm=new Float32Array(Math.ceil(44100*log.frames/rate));
assert.ok(samples.length>=5);
log.bursts=samples.map(({frame,hz,values})=>{
  assert.equal(hz,44100);
  const start=Math.round(44100*frame/rate);
  for(let j=0;j<values.length&&start+j<pcm.length;j++)pcm[start+j]+=values[j];
  return [frame,values.length];
});
const peak=pcm.reduce((max,v)=>Math.max(max,Math.abs(v)),0);
assert(Number.isFinite(peak)&&peak>.001&&peak<1);
for(let i=0;i<pcm.length;i++)pcm[i]*=.63/peak;
await writeFile(key('controls.f32'),Buffer.from(pcm.buffer));
const video=key('tx77-'+cut+'.mp4');
const ffmpeg=(...args)=>execFileSync('ffmpeg',['-y','-v','error',...args],{stdio:'inherit'});
ffmpeg('-threads','2','-framerate',String(rate),'-i',key('%04d.jpg'),
  '-f','f32le','-ar','44100','-ac','1','-i',key('controls.f32'),'-frames:v',String(log.frames),
  '-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
  '-threads','3','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
  '-c:v','libx264','-preset','medium','-crf','19','-maxrate','1700k','-bufsize','2500k',
  '-c:a','aac','-b:a','96k','-movflags','+faststart',video);
ffmpeg('-xerror','-threads','2','-i',video,'-f','null','-');
const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries',
 'stream=nb_read_frames,duration,r_frame_rate,width,height,codec_name,pix_fmt','-of','json',video]));
const [v,a]=meta.streams;
assert.equal(v.codec_name,'h264');assert.equal(v.pix_fmt,'yuv420p');
assert.equal(v.r_frame_rate,rate+'/1');assert.equal(+v.nb_read_frames,log.frames);
assert.equal(+v.duration,log.frames/rate);assert.equal(v.width,width);assert.equal(v.height,height);
assert.equal(a.codec_name,'aac');assert(Math.abs(+a.duration-+v.duration)<.2);
const movie=await readFile(video);
log.movie={bytes:movie.length,seconds:+v.duration,sha256:sha(movie)};
await writeFile(key('report.json'),JSON.stringify(log,null,2)+'\n');
console.log('Decoded',log.frames,'frames and',log.bursts.length,'ZzFX sounds.',log.movie);
