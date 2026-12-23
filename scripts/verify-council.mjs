import assert from 'node:assert/strict';
import {mkdir,mkdtemp,copyFile,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openBrowser,nonblank} from './browser.mjs';
import {inspectViewport,assertViewport} from './measure.mjs';

const [html='dist/owb-texas-3d.html',out='.work/council-check']=process.argv.slice(2);
const tmp=await mkdtemp(join(tmpdir(),'texas-council-')),file=join(tmp,'texas.html');
await mkdir(out,{recursive:true});await copyFile(html,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file);
page.setDefaultTimeout(120000);
const click=id=>page.locator('#overlay [data-do="'+id+'"]:visible,#main:not([inert]) [data-do="'+id+'"]:visible').first().click();
const cmd=id=>page.locator('#overlay button[data-cmd*="'+id+'"]:visible').first().click();
const hash=()=>page.evaluate(()=>window.__OWB_3D__.hash());
const state=()=>page.evaluate(()=>window.__OWB_3D__.state());
const report={engine:browser.version(),errors,warnings,requests,checks:[]};
async function shot(name){
  await page.waitForFunction(()=>{
    const modal=document.querySelector('.council-panel');
    const figure=window.__OWB_3D__.figure();
    return modal&&getComputedStyle(modal).opacity==='1'&&figure?.visible&&figure.triangles>100;
  });
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const path=join(out,name+'.png');await page.screenshot({path});
  const screen=await nonblank(path);
  const m=assertViewport(await page.evaluate(inspectViewport),name),s=await state();
  const model=await page.evaluate(()=>window.__OWB_3D__.figure());
  assert.equal(model.glError,0);
  console.log(name,m.modal,s.day);
  report.checks.push({name,day:s.day,screen,problems:m.problems});
}
try{
  await click('begin');await page.waitForFunction(()=>window.__OWB_3D__.ui().modal==='briefing');await click('dismiss');
  await page.evaluate(()=>window.__OWB_3D__.command({type:'SetLook',bandId:'tex_bos-1',look:'rose'}));
  await click('tray:nav');await click('band');await click('council');
  await page.waitForFunction(()=>window.__OWB_3D__.figure().frames>=1);
  await shot('requests');
  await cmd('arm');await shot('oath');
  // The sworn request remains open. Its Check equipment button goes
  // straight to the ledger even while the map menu is inert.
  await click('equipment');
  const rifles=page.locator('.gear-row').filter({hasText:'Scrap Rifles'});
  await click('lot:5');
  await rifles.getByRole('button',{name:'Give band 5 Scrap Rifles',exact:true}).click();
  await click('close');await click('day');await click('day');
  assert.equal((await state()).bands[0].pledge.count,2);
  report.before=await hash();
  await page.reload();await click('continue');
  report.reloaded=await hash();assert.equal(report.before,report.reloaded);
  await click('tray:orders');await page.locator('.promise-line').click();await shot('halfway');
  await click('close');await click('day');await click('day');
  const first=(await state()).bands[0];
  assert.ok(first.lastPledge.kept);assert.equal(first.lastPledge.day,4);assert.equal(first.pledge,undefined);
  report.kept=first.lastPledge;
  await click('tray:bands');await page.locator('[data-band="tex_bos-2"]').click();
  await page.keyboard.press('r');await cmd('Pledge');await click('close');
  await click('tray:nav');await click('band');await cmd('Coerce');
  assert.ok((await state()).bands[1].isDominated);
  const other=(await state()).bands[1];
  report.broken=other.lastPledge;
  assert.equal(other.lastPledge.kept,false);assert.ok(other.traumas.includes('Broken Promise'));
  await click('council');await shot('broken');
  assert.deepEqual([...errors,...warnings,...requests],[]);
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Council verified',report.before);
}catch(e){
  console.error(e,errors,warnings,requests);
  await page.screenshot({path:join(out,'fail.png')}).catch(()=>{});process.exitCode=1;
}finally{await browser.close();await rm(tmp,{recursive:true,force:true})}
