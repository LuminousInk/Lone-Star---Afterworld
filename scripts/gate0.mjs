import {inline} from './bundle.mjs';
import {writeFile} from 'node:fs/promises';
import {openBrowser,nonblank} from './browser.mjs';
import assert from 'node:assert/strict';
const dir='artifacts/gate0/',base=dir+'gate0-3d';
await writeFile(base+'.html', `<!DOCTYPE html><meta charset="utf-8"><title>Texas relief · WebGL proof</title>
<style>body{margin:0;background:#151c1e;overflow:hidden;font:15px monospace;color:#ffc16a}aside{position:absolute;top:5%;left:4%;line-height:2;letter-spacing:.18em}b{font-size:27px;color:wheat}</style>
<aside>FIELD TEST / 00<br><b>TEXAS RELIEF</b><br>CLICK TO SURVEY</aside>
<script>${await inline('scripts/prototype.mjs')}</script>`);
const {browser,page,errors,warnings,requests}=await openBrowser(base+'.html');
try{
  await page.waitForFunction(()=>window.proof?.glError===0,null,{timeout:10000});
  const before=await page.evaluate(()=>window.proof);
  assert.ok(before.webgl2);assert.match(before.renderer,/swiftshader/i);
  await page.mouse.click(673,340);
  await page.waitForFunction(()=>window.proof.clicks===1);
  const after=await page.evaluate(()=>window.proof);
  assert.notDeepEqual(after.highlight,before.highlight);
  assert.equal(after.glError,0);
  await page.screenshot({path:base+'.png'});
  const pixels=await nonblank(base+'.png');
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  const result={node:process.version,chromium:browser.version(),protocol:new URL(page.url()).protocol,before,after,pixels,errors,requests,warnings};
  await writeFile(dir+'report.json',JSON.stringify(result,null,2)+'\n');console.log(result);
}finally{await browser.close()}
