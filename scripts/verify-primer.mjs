// Test the local lesson through visible controls. Compare a manually driven
// reference campaign and confirm all four browser save slots stay isolated.
import {readFile,mkdtemp,mkdir,copyFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,sep} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {openBrowser,nonblank} from './browser.mjs';
import {controls} from './pilot.mjs';
import {inspectViewport,assertViewport,assertRenderer} from './measure.mjs';
import {newGame,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';

const [out='.work/primer',engine='chromium',source='dist/owb-texas-3d.html']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'owb-lesson-')),file=join(dir,'Practice.html');
await mkdir(out,{recursive:true});await copyFile(source,file);
const {browser,page,errors,warnings,requests}=await openBrowser(file,{engine});
const report={engine,browser:browser.version(),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),
  visits:[],endings:[],errors,warnings,requests};
const {act,wait,stats,hash,check,picture}=controls(page,out+sep,report);
const slots=()=>page.evaluate(()=>Object.fromEntries(['auto','practice','moment','manual'].map(
  k=>[k,JSON.parse(localStorage.getItem('owb-3d.save.v1.'+k)||'null')?.hash||''])));
const press=key=>act('learn:'+key);
const screen=(width,height)=>page.setViewportSize({width,height});
const nextPaint=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const snap=async name=>{
  await nextPaint();
  const {width,height}=page.viewportSize();
  assertViewport(await page.evaluate(inspectViewport),name,width,height);
  const overflow=await page.evaluate(()=>{
    const guide=document.querySelector('.first-week');
    return !guide?null:{x:guide.scrollWidth-guide.clientWidth,y:guide.scrollHeight-guide.clientHeight};
  });
  if(overflow)assert(Math.max(overflow.x,overflow.y)<=1,name+' scroll '+JSON.stringify(overflow));
  if(engine!=='chromium'||!['start','survey','needs','contact','idea','crisis','finish','phone-intro','phone-needs','phone-council'].includes(name))return;
  if(width===1366){await picture(name);return}
  await page.mouse.move(0,0);
  const path=join(out,name+'.png');
  await page.screenshot({path,animations:'disabled',timeout:125000});await nonblank(path);
};
let expected;
async function verify(id){
  const seen=await page.evaluate(()=>document.querySelector('.first-week')?.dataset.step);
  assert.equal(seen,id);
  assert.equal(await hash(),stateHash(expected),id);
  report.visits.push({step:id,day:expected.day,hash:await hash()});
}
async function advance(key,id,cmd){
  const applied=cmd?issue(expected,cmd).ok:key==='day'?tick(expected):true;
  assert(applied,'Bad reference order '+key);
  await press(key);await verify(id);
}
async function show(id,full){
  if(full)await snap(id);
  else if(['junction','needs','contact','idea','crisis','finish'].includes(id)){
    await snap(({junction:'phone-intro',crisis:'phone-council'})[id]||'phone-'+id);
  }
}
async function lesson(full){
  expected=newGame(2077,'eden');
  await act('learn');await verify('junction');
  await wait(()=>__OWB_3D__.stats()?.frames>3);
  assertRenderer(await stats());
  await show(full?'survey':'junction',full);
  const move=targetRegionId=>({type:'Move',targetRegionId,bandId:'eden-1'});
  const advice=(task,extra={})=>({type:'Advisor',advisor:'scout',task,...extra});
  await advance('send','enroute',move('brady'));await advance('day','arrive');
  await advance('day','needs');await show('needs',full);
  await advance('nutrition','needs');
  assert((await page.locator('.practice-foot').textContent()).includes('slept'));
  await advance('shelter','contact');await show('contact',full);
  const terms=full?'oath':'paid';
  await advance(terms,'seat',advice('hire',{terms}));
  await advance('appoint','next',advice('appoint'));await advance('send','crossing',move('ballinger'));
  await advance('day','river');await advance('day','idea');await show('idea',full);
  await advance('research','credit',{type:'Research',idea:'irrigation'});
  await advance('day',full?'lesson':'council');
  if(full)await advance('teach','council',advice('teach',{bandId:'eden-2'}));
  await advance('day','crisis');await show('crisis',full);
  assert.equal(expected.crisis.id,'opening_eden');
  const choice=full?0:1;
  await advance(full?'records':'farms','finish',{type:'CrisisChoice',choice});
  await show('finish',full);report.endings.push({terms,choice,hash:stateHash(expected)});
  console.log('Day',expected.day,'Eden',terms,choice,stateHash(expected));
}
page.setDefaultTimeout(125000);
try{
  await page.evaluate(()=>document.fonts.ready);await snap('start');
  await act('begin');await wait(()=>__OWB_3D__.ui().modal==='briefing');await act('dismiss');
  await act('save');await act('saveLocal');await act('close');
  await act('settings');await act('menu');
  await act('moments');await act('play:waco');await wait(()=>__OWB_3D__.state()?.day>=1);
  if(await page.evaluate(()=>__OWB_3D__.ui().modal))await act('close');
  await act('settings');await act('menu');
  const before=await slots();assert(before.auto&&before.manual&&before.moment&&!before.practice);
  await lesson(true);assert.deepEqual(await slots(),before);
  await press('keep');
  const held=stateHash(expected);
  assert.deepEqual(await slots(),{...before,practice:held});
  assert.equal(await hash(),held);
  await act('settings');await act('menu');await check('Return to the title after practice');
  await screen(390,844);await lesson(false);await press('exit');
  assert.deepEqual(await slots(),{...before,practice:held});
  await screen(320,568);await snap('phone-title');await act('learn');await snap('narrow-intro');
  await screen(844,390);await snap('horizontal-intro');await page.keyboard.press('Escape');
  await screen(1366,768);await page.reload({timeout:125000});
  await act('load');await check('Practice save');await act('load:practice');assert.equal(await hash(),held);
  await act('day');
  assert.deepEqual(await slots(),{...before,practice:await hash()});
  assert.equal(deserialize(await page.evaluate(()=>__OWB_3D__.snapshot())).day,8);
  await act('settings');await act('menu');await act('continue');assert.equal(await hash(),before.auto);
  report.slots=await slots();
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);assert.deepEqual(requests,[]);
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Passed',report.visits.length,'steps in',engine,browser.version());
}finally{
  if(errors.length||warnings.length||requests.length)console.error({errors,warnings,requests});
  await browser.close();await rm(dir,{recursive:true,force:true});
}
