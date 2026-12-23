import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {openBrowser} from './browser.mjs';
import {controls} from './pilot.mjs';
import {assertRenderer} from './measure.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {EDEN_STAGES} from '../src/sim/origins.mjs';
import assert from 'node:assert/strict';

const target=process.argv[2]||'dist/owb-texas-3d.html',dir=join(process.argv[3]||'artifacts/phases/p5','./');
await mkdir(dir,{recursive:true});
const {browser,page,errors,warnings,requests}=await openBrowser(target);
const report={browser:browser.version(),sha256:createHash('sha256').update(await readFile(target)).digest('hex'),origin:'eden',seed:2077,stages:[],commands:[],errors,warnings,requests};
const {wait,stats,hash,click,act,select,order,check,picture,route,next}=controls(page,dir,report);
const s=newGame(2077,'eden'),f=s.factions.eden;
const checkHash=async()=>{
  const expected=stateHash(s);
  assert.equal(await hash(),expected,'Divergence on day '+s.day);
  assert.equal(stateHash(deserialize(serialize(s))),expected);
};
async function send(command){
  const c=await command;
  assert.deepEqual(issue(s,c).ok,true,'Invalid command '+JSON.stringify(c));
  report.commands.push({day:s.day,...c});await checkHash();
}
async function days(count=1){
  await next(count);for(let d=0;d<count;d++)assert.ok(tick(s));await checkHash();
}
async function answer(id){
  assert.equal(s.crisis?.id,id);
  await check(id);await send(order('CrisisChoice',{choice:0}));
}
async function stage(index){
  assert.equal(f.eden,index);
  await wait(i=>__OWB_3D__.stats().eden===i,index);
  const r={index,name:EDEN_STAGES[index],day:s.day,seen:[...f.seen],hash:await hash()};
  report.stages.push(r);console.log(r.day,r.name,r.hash);
}
const custom=async bandId=>{
  await click('[data-inspect="'+bandId+'"]');
  assert.equal(await page.locator('.custom-choices button').count(),3);
  await send(order('Custom',{bandId}));await act('close');
};
const research=async idea=>{
  await act('ideas');await click('[data-idea="'+idea+'"]');
  await check(idea);await send(order('Research',{idea}));await act('close');
};
try{
  await act('nations');await act('nationList');await click('[data-preview="eden"]');await act('select:eden');await act('begin');
  await wait(()=>__OWB_3D__.ui().modal==='briefing');await act('dismiss');
  await checkHash();await stage(0);
  await act('workshop');await click('[data-tab="build"]');
  await send(order('Build',{item:'cistern',regionId:'junction'}));await act('close');
  await send(route('eden-1','austin'));await days();
  await send(route('eden-2','stockton'));await days();
  await stage(1);await answer('crusher');
  await click('[data-band="eden-1"]');await check('Parley at Austin');
  await send(order('Parley',{bandId:'eden-1'}));
  assert.ok(f.ideas.find(i=>i.id==='integration').unlocked);
  assert.ok(!f.ideas.find(i=>i.id==='heavy').unlocked);
  await send(route('eden-1','junction'));await days();
  await stage(2);await custom('eden-1');await send(route('eden-2','odessa'));await days(2);
  await stage(3);await answer('battlewagon');await custom('eden-2');
  await send(route('eden-2','junction'));await days();await answer('opening_eden');
  await days(12);await answer('assembly');await days(2);await answer('storm');
  await days(8);await custom('eden-1');await days(4);
  await research('rationing');await days(2);await research('clinics');await days(4);
  await stage(4);await act('home');
  await wait(()=>__OWB_3D__.stats().shroud===1&&Math.abs(__OWB_3D__.stats().camera.distance-4.6)<.008);
  await picture('paradise');
  await act('eden');await picture('paradise-report');
  assert.equal(await page.locator('#overlay .info-line .good').count(),5);
  await act('close');await page.keyboard.press('f');await page.keyboard.press('v');
  await wait(()=>__OWB_3D__.stats().camera.distance<.614);
  await picture('paradise-close');
  report.renderer=assertRenderer(await stats());report.council=f.stats;
  await checkHash();assert.equal(s.day,39);
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);assert.deepEqual(requests,[]);
  await writeFile(dir+'eden.json',JSON.stringify(report,null,2)+'\n');
}finally{await browser.close()}
