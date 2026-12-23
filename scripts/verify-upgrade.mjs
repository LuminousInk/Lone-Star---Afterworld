// Create real saves with the previous public release. Replace the HTML
// in place, keep the browser profile and continue with the new release.
import assert from 'node:assert/strict';
import {copyFile,readFile,writeFile,mkdir,mkdtemp,rm} from 'node:fs/promises';
import {join,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {openBrowser} from './browser.mjs';
import {controls} from './pilot.mjs';
import {newGame,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {playMoment} from '../src/sim/moments.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
const [old,out='.work/upgrade',nextBuild='dist/owb-texas-3d.html']=process.argv.slice(2);
const sha=async f=>createHash('sha256').update(await readFile(f)).digest('hex');
const previous=await sha(old);
assert.equal(previous,'011f71d5d29db82c38a49f146becd4bf942ce52dcec1ec5eeccb7265bf4e8c91');
await mkdir(out,{recursive:true});
const root=await mkdtemp(join(tmpdir(),'owb-upgrade-')),file=join(root,'index.html');
await copyFile(old,file);
const {browser,page,errors,warnings,requests}=await openBrowser(file);
page.setDefaultTimeout(125000);
const report={previous,sha256:await sha(nextBuild),browser:browser.version(),errors,warnings,requests};
const {act,order,hash,wait,route,click,next}=controls(page,out+sep,report);
const slots=()=>page.evaluate(()=>Object.fromEntries(['auto','manual','moment','practice'].map(slot=>
  [slot,JSON.parse(localStorage.getItem('owb-3d.save.v1.'+slot)||'null')?.hash||''])));
const goMenu=async()=>{await act('settings');await act('menu')};
try{
  assert.equal(await page.locator('[data-do="learn"]').count(),0);
  // Version 5 shows the desktop roster immediately. Its Browse button
  // is a narrow-screen scroll control. The dial arrives only after reload.
  await act('nations');
  assert.equal(await page.locator('[data-preview="eden"]:visible').count(),1);
  await click('[data-preview="eden"]');await act('select:eden');await act('begin');
  await wait(()=>__OWB_3D__.ui().modal==='briefing');await act('dismiss');
  const s=newGame(2077,'eden');
  assert.equal(await hash(),stateHash(s));
  assert(issue(s,await route('eden-1','brady')).ok);
  await next(1);assert(tick(s));assert.equal(await hash(),stateHash(s));
  await act('save');await act('saveLocal');await act('close');const manual=stateHash(s);
  await next(1);assert(tick(s));assert.equal(await hash(),stateHash(s));
  const auto=stateHash(s);
  await act('save');
  const download=page.waitForEvent('download');
  await act('export');
  const save=join(out,'old-save.json');
  await (await download).saveAs(save);await act('close');
  report.exported=stateHash(deserialize(await readFile(save,'utf8')));
  assert.equal(report.exported,auto);
  await goMenu();await act('moments');await act('play:waco');
  const moment=stateHash(playMoment('waco'));
  await wait(h=>__OWB_3D__.hash()===h,moment);
  if(await page.evaluate(()=>__OWB_3D__.ui().modal))await act('close');
  await goMenu();
  report.before=await slots();assert.deepEqual(report.before,{auto,manual,moment,practice:''});
  console.log('Created three separate slots with the old build',report.before);
  await copyFile(nextBuild,file);
  assert.equal(await sha(file),report.sha256);
  await page.reload();assert(await page.locator('[data-do="learn"]').isVisible());
  assert.deepEqual(await slots(),report.before);
  await act('continue');await wait(()=>__OWB_3D__.stats()?.frames>0);
  report.restored={auto:await hash()};assert.equal(report.restored.auto,auto);
  await act('advisors');await act('office:field');await act('legend:scout');
  for(const cmd of [{task:'hire',terms:'oath'},{task:'appoint'}]){
    const applied=await order('Advisor',{advisor:'scout',...cmd});
    assert(issue(s,applied).ok);assert.equal(await hash(),stateHash(s));
  }
  await act('close');report.appointment=stateHash(s);
  await goMenu();await act('load');await act('load:manual');
  report.restored.manual=await hash();assert.equal(report.restored.manual,manual);
  await next(1);report.afterTravel=await hash();assert.equal(report.afterTravel,auto);
  await goMenu();await act('moments');await act('resumeMoment');
  await wait(h=>__OWB_3D__.hash()===h,moment);
  report.restored.moment=await hash();assert.equal(report.restored.moment,moment);
  if(await page.evaluate(()=>__OWB_3D__.ui().modal))await act('close');
  await goMenu();await act('load');
  const chooser=page.waitForEvent('filechooser');
  await page.getByRole('button',{name:'Import file'}).click();
  await (await chooser).setFiles(save);
  await wait(h=>__OWB_3D__.hash()===h,auto);
  report.imported=await hash();assert.equal(report.imported,report.exported);
  report.after=await slots();assert.deepEqual(report.after,report.before);
  for(const a of [errors,warnings,requests])assert.deepEqual(a,[]);
  await writeFile(join(out,'upgrade.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Restored all three slots, appointed Mara, continued the journey and imported the old export.');
}catch(e){
  console.error(errors,warnings,requests);await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});throw e;
}finally{await browser.close();await rm(root,{recursive:true,force:true})}
