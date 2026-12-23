import {inline} from './bundle.mjs';
import {openBrowser} from './browser.mjs';
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {strict as assert} from 'node:assert';
const temp=await mkdtemp(join(tmpdir(),'texas-settlements-')),file=join(temp,'places.html');
const out=process.argv[2]||'.work/settlements.json';
try{
  const code=await inline('scripts/settlement-fixture.mjs');
  await writeFile(file,'<!doctype html><meta charset="utf-8"><title>Texas geometry test</title><script>'+code+'</script>');
  const {browser,page,errors,warnings,requests}=await openBrowser(file);
  try{
    const report=await page.evaluate(()=>window.report);
    for(const v of [errors,warnings,requests])assert.deepEqual(v,[]);
    assert.equal(report.camps,252);assert.equal(report.origins.length,39);
    assert.equal(report.near,372);assert.equal(report.distant,372);
    assert.equal(new Set(report.workers.map(w=>w.id)).size,84);
    assert.equal(new Set(report.workers.map(w=>w.site)).size,10);
    assert.ok(report.workers.every(w=>w.distance>1e-6&&w.rotation>1e-4));
    await mkdir(dirname(out),{recursive:true});await writeFile(out,JSON.stringify({...report,errors,warnings,requests},null,2)+'\n');
    console.log(report.near,'near and distant models,',report.camps,'camp centers and',report.workers.length,'walking workers across',report.moving.length,'field site types');
  }finally{await browser.close()}
}finally{await rm(temp,{recursive:true,force:true})}
