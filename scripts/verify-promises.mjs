// Exercise all four optional positions through the same file picker as a player.
// The radio and road trials must reach the next save without importing it.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,copyFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {openBrowser} from './browser.mjs';
import {controls} from './pilot.mjs';
import {assertRenderer} from './measure.mjs';
import {makePromises,packDir,sha} from './promises.mjs';
import {LEGENDS,legendIds,rank} from '../src/sim/legends.mjs';
import {deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {tick} from '../src/sim/tick.mjs';
import {issue} from '../src/sim/commands.mjs';

const {archive,manifest}=await makePromises();
const [out='.work/promises-test',engine='chromium']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const dir=await mkdtemp(join(tmpdir(),'eden-promises-')),file=join(dir,'game.html');
await copyFile('dist/owb-texas-3d.html',file);
assert.equal(sha(await readFile(file)),manifest.game);
const {browser,page,errors,warnings,requests}=await openBrowser(file,{engine});
page.setDefaultTimeout(125000);
const report={manifest,engine,browser:browser.version(),imports:[],recruited:[],profiles:[],days:[],errors,warnings,requests};
const {act,check,order,click,wait,stats,hash,route,select,picture,next}=controls(page,out+sep,report);
const snap=async name=>engine==='chromium'?picture(name):check(name);
let position;
async function sync(){
  const expected=stateHash(position);
  assert.equal(await hash(),expected);
  const auto=await page.evaluate(()=>localStorage.getItem('owb-3d.save.v1.auto'));
  assert.equal(stateHash(deserialize(auto)),expected);
  return expected;
}
async function load(i){
  const {file:name,hash:expected}=manifest.saves[i];
  const path=resolve(packDir,name);
  assert.equal(await readFile(path,'utf8'),archive.get(name));
  position=deserialize(archive.get(name));
  await page.getByRole('button',{name:'Load campaign'}).click();
  const opener=page.waitForEvent('filechooser');
  await page.getByRole('button',{name:'Import file'}).click();
  await (await opener).setFiles(path);
  await wait(h=>__OWB_3D__.hash()===h,expected);
  await wait(()=>__OWB_3D__.stats()?.frames>1);
  assertRenderer(await stats());
  await check('Import '+name);
  report.imports.push(await sync());
  console.log('Loaded',name,expected);
}
async function send(button){
  const cmd=await button,result=issue(position,cmd);
  assert.ok(result.ok,result.reason);
  await sync();
}
async function days(count){
  await next(count);
  for(let i=0;i<count;i++)assert.ok(tick(position));
  const checksum=await sync();
  report.days.push({day:position.day,hash:checksum});
  console.log('Checked both game and save on day',position.day,checksum);
}
async function selectPerson(id){
  await act('office:'+LEGENDS[id].post);await act('legend:'+id);
  assert.equal(await page.locator('.contact-bio h3').textContent(),LEGENDS[id].name);
}
async function adopt(bandId,custom){
  await click('[data-inspect="'+bandId+'"]');
  await send(order('Custom',{bandId,custom}));await act('close');
}
const menu=async()=>{await act('close');await act('settings');await act('menu')};
async function run(){
  await load(0);await act('advisors');
  for(const advisor of legendIds){
    await selectPerson(advisor);
    assert.equal(await page.locator('.contract-row button:enabled').count(),2);
    await send(order('Advisor',{task:'hire',advisor,terms:'oath'}));
    await check('Oath '+advisor);report.recruited.push(advisor);
  }
  for(const advisor of ['scout','rose','marshal']){
    await selectPerson(advisor);
    await send(order('Advisor',{task:'appoint',advisor}));
  }
  await snap('thirteen-promises');
  report.contracts=await sync();
  assert.equal(report.contracts,manifest.saves[1].hash);
  await menu();

  await load(1);
  const watch='eden-1',medics='eden-2';
  await adopt(medics,'medic');
  await act('ideas');await click('[data-idea="irrigation"]');
  await send(order('Research',{idea:'irrigation'}));await act('close');
  await send(route(watch,'brady'));await days(2);
  await adopt(watch,'scout');
  await click('[data-band="'+watch+'"]');await act('field');
  await send(order('Scavenge',{bandId:watch}));await days(3);
  await click('[data-band="'+medics+'"]');await act('convoy');await select('dest','austin');
  await check('Water to Austin');
  await send(order('Convoy',{bandId:medics,item:'water',amount:10,targetRegionId:'austin'}));
  await send(route(watch,'ballinger'));await days(2);
  await send(route(watch,'junction'));await days(1);
  report.trade=await sync();
  assert.equal(report.trade,manifest.trade.hash);
  await act('advisors');await selectPerson('ribbon');await snap('trade-kept');await act('close');
  await days(3);
  report.homecoming=await sync();
  assert.equal(report.homecoming,manifest.saves[2].hash);
  await act('advisors');await menu();

  await load(2);await act('advisors');await selectPerson('rose');
  assert.equal(rank(position.advisors.roster.rose),1);
  await select('pupil',medics);
  await send(order('Advisor',{advisor:'rose',task:'teach',bandId:medics}));
  assert.equal(await page.locator('.one-lesson').textContent(),'Lesson given');
  assert.equal(position.bands.find(b=>b.id===medics).offers.length,3);
  report.lesson=await sync();
  await menu();

  await load(3);await page.reload({timeout:125000});await act('continue');
  await wait(()=>__OWB_3D__.stats()?.frames>1);
  report.restored=await sync();assert.equal(report.restored,manifest.saves[3].hash);
  await act('advisors');
  for(const id of legendIds){
    await selectPerson(id);
    assert.match(await page.locator('.contact-bio small').textContent(),/· Legend$/);
    assert.equal(rank(position.advisors.roster[id]),2);
    await check('Legend '+id);report.profiles.push(id);
  }
  await selectPerson('t51');
  await send(order('Advisor',{advisor:'t51',task:'appoint'}));
  await snap('legend-june');
  await select('pupil',watch);
  await send(order('Advisor',{advisor:'t51',task:'teach',bandId:watch}));
  await act('close');await days(1);
  report.final=await sync();
}
try{
  await run();
  for(const list of [errors,warnings,requests])assert.deepEqual(list,[]);
  assert.equal(sha(await readFile(file)),manifest.game);
  report.pass=true;
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Verified all four files, thirteen hires, three appointments, two lessons and a saved rotation.');
}catch(e){
  console.error({errors,warnings,requests});
  await page.screenshot({path:join(out,'failed.png'),timeout:60000}).catch(()=>{});
  throw e;
}finally{
  await browser.close();await rm(dir,{recursive:true,force:true});
}
