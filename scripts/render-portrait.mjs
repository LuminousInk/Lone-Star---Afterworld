import {inline} from './bundle.mjs';
import {openBrowser} from './browser.mjs';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';

const dir=await mkdtemp(join(tmpdir(),'texas-portrait-')),file=join(dir,'model.html');
try{
  await writeFile(file,'<!doctype html><meta charset="utf-8"><script>'+await inline('scripts/portrait-source.mjs')+'</script>');
  const {page,browser,errors,warnings}=await openBrowser(file);
  try{
    const frame=await page.evaluate(()=>window.frame);
    assert.deepEqual([...errors,...warnings],[]);
    assert.ok(frame.startsWith('data:image/webp;base64,'));
    await writeFile('src/ui/art/flock.webp',Buffer.from(frame.split(',')[1],'base64'));
  }finally{await browser.close()}
}finally{await rm(dir,{recursive:true,force:true})}
