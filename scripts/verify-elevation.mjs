import {openBrowser} from './browser.mjs';
import {inspectViewport,assertRenderer} from './measure.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const [html='dist/owb-texas-3d.html',out='.work/camera-lift']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const {page,browser,errors,warnings,requests}=await openBrowser(html,{look:'nation-tex_bos'});
page.setDefaultTimeout(360000);
const click=id=>page.evaluate(id=>document.querySelector('[data-do="'+id+'"]').click(),id);
const state=()=>page.evaluate(()=>({hash:__OWB_3D__.hash(),stats:__OWB_3D__.stats()}));
const rows=[];
async function frame(step){
  const v=await page.evaluate(inspectViewport);
  const cut=await page.evaluate(()=>[...document.querySelectorAll('.camera-strip button')].filter(button=>{
    const rect=button.getBoundingClientRect();
    return rect.top<0||rect.left<0||rect.bottom>innerHeight+.05||rect.right>innerWidth+.05||
      button.scrollWidth>button.clientWidth+1||button.scrollHeight>button.clientHeight+1;
  }).map(b=>b.getAttribute('data-do')));
  assert.deepEqual([...v.unresolvedIcons,...v.problems,...v.external,...cut],[]);
  const {hash,stats}=await state();
  assertRenderer(stats);
  const {elevation}=stats.camera;
  console.log(step,v.width,v.height,elevation,hash);
  if(rows.length)assert.equal(rows[0].hash,hash);
  rows.push({step,w:v.width,h:v.height,elevation,hash});
  return elevation;
}
try{
  await page.waitForFunction(()=>__OWB_3D__.ui().origin==='tex_bos');
  await click('begin');
  await page.waitForFunction(()=>__OWB_3D__.ui().modal==='briefing');
  await click('dismiss');await click('photo');
  await page.waitForFunction(()=>__OWB_3D__.stats()?.frames>2);
  assert.equal(await frame('auto'),0);
  await click('elevation');assert.ok(await frame('roof')>.1);
  await page.keyboard.press('PageUp');const top=await frame('up');
  assert.ok(top>rows[1].elevation);
  await page.keyboard.press('PageDown');assert.ok(await frame('down')<top);
  await page.evaluate(()=>document.querySelector('#tabletop').dispatchEvent(new WheelEvent('wheel',{shiftKey:true,deltaY:107})));
  assert.ok(await frame('wheel')<rows[1].elevation);
  await click('elevation');assert.ok(await frame('street')<0);
  await click('elevation');assert.equal(await frame('auto'),0);
  await click('elevation');
  await click('focusBand');assert.equal(await frame('refocus'),0);
  for(const [width,height] of [[900,518],[676,322],[412,875],[360,770],[320,644]]){
    await page.setViewportSize({width,height});
    await frame('fit');
  }
  assert.deepEqual([...requests,...errors,...warnings],[]);
  await writeFile(join(out,'elevation.json'),JSON.stringify({rows,errors,warnings,requests},null,2)+'\n');
}finally{await browser.close()}
