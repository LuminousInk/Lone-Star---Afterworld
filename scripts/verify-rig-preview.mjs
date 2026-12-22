// Exercise the visible model controls in a fresh file:// profile, including
// the paused single-step path. No diagnostic command changes campaign state.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdtemp,mkdir,copyFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openBrowser} from './browser.mjs';
import {controls} from './pilot.mjs';

const [out='.work/rig-preview',source='dist/owb-texas-3d.html']=process.argv.slice(2);
const temp=await mkdtemp(join(tmpdir(),'texas-watch-')),file=join(temp,'owb-texas-3d.html');
await mkdir(out,{recursive:true});await copyFile(source,file);
const {browser,page,errors,warnings,requests}=await openBrowser(file);
const report={browser:browser.version(),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),
  poses:{},errors,warnings,requests,pass:false};
const {wait,act,hash,picture}=controls(page,out+'/',report);
const sample=()=>page.evaluate(()=>__OWB_3D__.figure());
const click=async key=>page.locator('#overlay [data-do="turn:'+key+'"]').click({timeout:120000});
async function pose(name){
  const d=await sample();
  assert.ok(d.programsOK&&d.webgl2&&d.glError===0&&d.visible);
  assert.equal(d.motion.skins,2);assert.ok(d.motion.bones>=16);
  assert.equal(d.motion.running,false);
  report.poses[name]=d;
  await picture(name);
  console.log(name,d.motion);
}
try{
  await page.evaluate(()=>document.fonts.ready);
  await act('begin');await wait(()=>__OWB_3D__.ui().modal==='briefing');
  await act('dismiss');await wait(()=>__OWB_3D__.stats().frames>1);
  report.start=await hash();
  await act('band');await act('model');await wait(()=>__OWB_3D__.figure()?.motion.elapsed>0);
  await click('motion');await pose('watch');
  assert.equal(report.poses.watch.motion.walking,false);
  await click('step');
  const one=await sample();
  assert.ok(Math.abs(one.motion.elapsed-report.poses.watch.motion.elapsed-1/24)<1e-6);
  await click('march');
  await wait(()=>__OWB_3D__.figure().motion.walking&&__OWB_3D__.figure().motion.elapsed>.35);
  await click('motion');await pose('march');
  await click('right');await click('kit');await click('step');
  await wait(n=>__OWB_3D__.figure().frames>n,report.poses.march.frames);
  await pose('grip');
  assert.equal(report.poses.grip.zoom,1);
  assert.notEqual(report.poses.grip.rotation,one.rotation);
  await act('close');await act('close');
  await page.emulateMedia({reducedMotion:'reduce'});
  await act('band');await act('model');await click('march');
  assert.equal((await sample()).motion.running,false);
  await click('step');assert.equal((await sample()).motion.walking,true);
  await act('close');await act('close');
  report.end=await hash();
  assert.equal(report.start,report.end);
  assert.deepEqual([...errors,...warnings,...requests],[]);
  report.pass=true;
}finally{
  await writeFile(join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
  await browser.close();await rm(temp,{recursive:true,force:true});
}
