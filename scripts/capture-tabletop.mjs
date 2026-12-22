// Optional film of the released tabletop, captured from the actual WebGL
// canvas at controlled animation times. It does not replace the browser QA.
// Launch from the project root with ffmpeg available for MP4 export.
import {openBrowser} from './browser.mjs';
import {assertRenderer} from './measure.mjs';
import {newGame,serialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {mkdir,readFile,writeFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const file='dist/owb-texas-3d.html',dir=process.argv[2]||'.work/tabletop';
const width=1280,height=720,rate=24;
await mkdir(dir,{recursive:true});
const list=await readdir(dir);
if(list.some(f=>f.endsWith('.jpg')))throw Error('Choose an empty output folder for this take.');
const session=await openBrowser(file);
const {browser,page,errors,warnings,requests}=session;
const log={sha256:createHash('sha256').update(await readFile(file)).digest('hex'),width,height,rate,
  scenes:[],browser:browser.version(),errors,warnings,requests};
let frame=0;
const counter=i=>String(i).padStart(4,'0');
const click=async sel=>page.evaluate(sel=>{
  const el=[...document.querySelectorAll(sel)].find(e=>e.getClientRects().length&&e.closest('#main,#overlay'));
  if(!el||el.disabled)throw Error('Control unavailable '+sel);
  el.click();
},sel);
const act=async name=>click('[data-do="'+name+'"]');
const day=async()=>assert.ok(await page.evaluate(()=>__OWB_3D__.step()));
const order=async command=>{
  const res=await page.evaluate(c=>__OWB_3D__.command(c),command);
  assert.ok(res.ok,res.reason);
};
async function warm(n=6,ms=135){
  for(let i=0;i<n;i++)await page.evaluate(d=>window.drawFrame(d,false),ms);
}
async function scene(name){
  const sample=await page.evaluate(()=>({stats:__OWB_3D__.stats(),hash:__OWB_3D__.hash(),day:__OWB_3D__.state().day}));
  assertRenderer(sample.stats);
  log.scenes.push({name,frame,...sample});
  console.log('Frame',frame,name,'day',sample.day,sample.hash);
}
async function shoot(n,ms,key=null){
  if(key)await page.keyboard.down(key);
  for(let i=0;i<n;i++){
    const url=await page.evaluate(d=>window.drawFrame(d,true),ms);
    const jpeg=Buffer.from(url.split(',')[1],'base64');
    assert.ok(jpeg.length>28000,'Empty frame '+frame);
    if(frame%24===0)console.log('Capturing',frame);
    await writeFile(join(dir,counter(frame)+'.jpg'),jpeg);
    frame++;
  }
  if(key)await page.keyboard.up(key);
}
async function paradise(){
  // Replay the published Eden playthrough with the same order timing.
  const record=JSON.parse(await readFile('artifacts/phases/p7/eden.json','utf8'));
  const s=newGame(record.seed,'eden');
  for(const {day,...command} of record.commands){
    while(s.day<day)assert.ok(tick(s));
    const r=issue(s,command);assert.ok(r.ok,r.reason);
  }
  const last=record.stages.at(-1);
  while(s.day<last.day)assert.ok(tick(s));
  assert.equal(stateHash(s),last.hash);
  await act('settings');await act('menu');await act('load');
  await page.locator('#upload').setInputFiles({name:'eden.owb-save.json',mimeType:'application/json',buffer:Buffer.from(serialize(s))});
  await page.waitForFunction(h=>__OWB_3D__.hash()===h,last.hash,{polling:100,timeout:60000});
}
try{
  await page.setViewportSize({width,height});
  await page.evaluate(async()=>{
    await document.fonts.ready;
    // Let the software GPU finish each real frame before advancing the clock.
    let sequence=0,now=0,queue=new Map();
    window.requestAnimationFrame=cb=>{queue.set(++sequence,cb);return sequence};
    window.cancelAnimationFrame=id=>queue.delete(id);
    window.drawFrame=(ms,capture)=>{
      now+=ms;
      const batch=queue;queue=new Map();
      for(const cb of batch.values())cb(now);
      if(capture)return document.getElementById('tabletop').toDataURL('image/jpeg',.963);
    };
  });
  await act('settings');await click('[data-detail="full"]');await act('close');
  await act('begin');await warm(3);
  await act('dismiss');await act('tools');await act('overview');await warm();
  await scene('Texas');await shoot(16,38);
  await act('home');await shoot(30,14);
  await scene('Dallas');await page.keyboard.press('f');await shoot(43,15);
  await scene('Iron Spur');await shoot(39,21,'z');await shoot(9,24);
  // Use the same validated appearance setting and day-one ledger as the
  // player. Keep the scouts and town moving behind the illustrated armor.
  const patrol=await page.evaluate(()=>__OWB_3D__.hash());
  await order({type:'SetLook',bandId:'tex_bos-1',look:'rose',ink:true});
  await page.keyboard.press('f');await warm(6);
  await scene('Rose Assaultron');
  assert.ok(log.scenes.at(-1).stats.models.details.some(m=>m.look==='rose'&&m.ink&&m.fine));
  await shoot(11,29);await shoot(47,29,'x');await shoot(14,32);
  await order({type:'SetLook',bandId:'tex_bos-1',look:''});
  assert.equal(await page.evaluate(()=>__OWB_3D__.hash()),patrol);
  await page.keyboard.press('f');await warm(4);await act('home');await warm();
  await order({type:'Move',bandId:'tex_bos-1',targetRegionId:'waco'});
  await scene('The road south');await shoot(11,32);await day();await shoot(19,35);
  await day();await scene('Waco Railhead');await shoot(34,37);
  assert.ok(await page.evaluate(()=>__OWB_3D__.state().factions.tex_bos.seen.includes('waco')));
  await click('[data-band="tex_bos-2"]');
  await order({type:'Convoy',bandId:'tex_bos-2',targetRegionId:'waco',item:'water',amount:10});
  await shoot(12,33);await page.keyboard.press('f');await shoot(32,21);
  await scene('Water convoy');await day();await shoot(26,29);
  await day();await shoot(12,25,'z');await shoot(13,32);
  await day();await scene('Delivery');await shoot(26,31);
  await paradise();await warm(8);await scene('Junction restored');await shoot(11,36);
  await page.keyboard.press('f');await shoot(41,16);
  await scene('Vault Watch');await shoot(32,22,'z');await shoot(13,27);
  assert.equal(await page.evaluate(()=>__OWB_3D__.stats().eden),4);
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);assert.deepEqual(requests,[]);
  assert.ok(log.scenes.every(s=>s.stats.detail==='full'&&s.stats.pixelRatio===1));
  log.frames=frame;
  await writeFile(join(dir,'flight.json'),JSON.stringify(log,null,2)+'\n');
}finally{await browser.close()}
execFileSync('ffmpeg',['-v','error','-n','-framerate',String(rate),'-i',join(dir,'%04d.jpg'),
  '-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
  '-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
  '-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','medium','-movflags','+faststart',
  join(dir,'tabletop.mp4')],{stdio:'inherit'});
log.movieSha256=createHash('sha256').update(await readFile(join(dir,'tabletop.mp4'))).digest('hex');
await writeFile(join(dir,'flight.json'),JSON.stringify(log,null,2)+'\n');
console.log(frame,'frames exported at',rate,'fps');
