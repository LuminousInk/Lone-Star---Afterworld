import assert from 'node:assert/strict';
import {openBrowser} from './browser.mjs';
import {controls} from './pilot.mjs';
import {join} from 'node:path';
import {readFile,writeFile,mkdir,rm,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';

export async function checkStorage(file,out){
  const temp=await mkdtemp(join(tmpdir(),'texas-saves-'));
  const {page,browser,errors,warnings,requests}=await openBrowser(file);
  const report={browser:browser.version(),blocked:true,errors,warnings,requests};
  const {act,click,wait,hash,next,check}=controls(page,out,report);
  try{
    await page.addInitScript(()=>{
      Object.defineProperty(globalThis,'localStorage',{get(){throw new DOMException('Local files denied','SecurityError')}});
      Object.defineProperty(navigator,'clipboard',{get:()=>undefined});
    });
    await page.reload();await page.evaluate(()=>document.fonts.ready);
    await act('nations');await act('nationList');await click('[data-preview="alamo"]');await act('select:alamo');await act('begin');
    await wait(()=>__OWB_3D__.ui().modal==='briefing');await act('dismiss');
    await next(2);
    await act('save');await check('storage denied');
    assert.match(await page.locator('#overlay').innerText(),/storage is blocked/i);
    await act('saveLocal');
    const start=await hash();
    const downloadPromise=page.waitForEvent('download');
    await act('export');const download=await downloadPromise;
    assert.ok(download.suggestedFilename().endsWith('.owb-save.json'));
    const jsonPath=join(temp,download.suggestedFilename());
    await download.saveAs(jsonPath);
    const text=await readFile(jsonPath,'utf8');
    report.hashes={original:start,exported:stateHash(deserialize(text))};
    assert.equal(start,report.hashes.exported);
    await act('code');await check('save code');
    const box=page.locator('#save-code'),code=await box.inputValue();
    assert.equal(Buffer.from(code,'base64').toString('utf8'),text);
    await act('copyCode');
    assert.equal(await box.evaluate(e=>e.selectionEnd-e.selectionStart),code.length);
    await act('close');await act('close');
    await next();assert.notEqual(await hash(),start);
    await act('save');await act('load:manual');
    report.hashes.memory=await hash();assert.equal(report.hashes.memory,start);
    await next();
    const changed=await hash();
    await act('settings');await act('menu');await act('continue');
    report.sessionAutosave=await hash();assert.equal(report.sessionAutosave,changed);
    await page.reload();await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('.continue').count(),0);
    await act('load');await check('empty slots on reload');
    await act('code');await box.fill(code);await act('restoreCode');
    report.hashes.text=await hash();assert.equal(report.hashes.text,start);
    await next();assert.equal(await hash(),changed);
    await act('save');
    const bad=JSON.parse(text);bad.state.day++;
    await page.locator('#upload').setInputFiles({name:'damaged.owb-save.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))});
    await wait(()=>document.getElementById('toasts').textContent.includes('checksum mismatch'));
    assert.equal(await hash(),changed,'Invalid import must preserve the campaign');
    report.rejectedDamagedSave=true;
    await page.locator('#upload').setInputFiles(jsonPath);await wait(h=>__OWB_3D__.hash()===h,start);
    report.hashes.json=await hash();assert.equal(report.hashes.json,start);
    await check('restored from JSON');
    assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);assert.deepEqual(requests,[]);
    return report;
  }finally{await browser.close();await rm(temp,{recursive:true,force:true})}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const dir='artifacts/phases/p5/';
  const result=await checkStorage('dist/owb-texas-3d.html',dir);
  await mkdir(dir,{recursive:true});
  await writeFile(dir+'storage.json',JSON.stringify(result,null,2)+'\n');
  console.log(result.hashes);
}
