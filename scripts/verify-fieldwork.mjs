import {openBrowser,nonblank} from './browser.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const [file='dist/owb-texas-3d.html',out='.work/fieldwork']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const {browser,page,errors,warnings,requests}=await openBrowser(file);
const click=id=>page.locator('[data-do="'+id+'"]:visible').first().click();
const stats=()=>page.evaluate(()=>window.__OWB_3D__.stats());
const hash=()=>page.evaluate(()=>window.__OWB_3D__.hash());
const frame=async()=>{
  const {frames}=await stats();
  await page.waitForFunction(n=>window.__OWB_3D__.stats().frames>=n+2,frames);
};
const photos={};
async function shot(key){
  const path=join(out,key+'.png');
  await frame();
  await page.screenshot({path});
  const v=await stats();
  assert.equal(v.glError,0);assert(v.programsOK);
  photos[key]={...await nonblank(path),sky:v.sky,time:v.visualTime,particles:v.particles};
  console.log(key,v.sky,v.particles,v.camera.distance);
}
try{
  await click('begin');await click('dismiss');
  await page.keyboard.press('v');
  await click('focusBand');
  await page.waitForFunction(()=>window.__OWB_3D__.stats().camera.distance<.097);
  const original=await hash();
  await click('lens');await click('sky:3');await click('still');await click('keep:1');
  await shot('weather');
  assert.equal(photos.weather.sky,'Rad-storm');assert(photos.weather.particles>0);
  await click('lens');await click('shutter');await shot('rain');
  assert.equal(photos.rain.time,photos.weather.time);
  await click('shutter');await click('lens');await click('sky:2');await click('light:noon');
  await click('lens');await click('shutter');await shot('drought');
  assert(photos.drought.particles>0&&photos.drought.particles<photos.rain.particles);
  await click('shutter');await click('overview');await click('lens');
  await page.waitForFunction(()=>window.__OWB_3D__.stats().camera.distance>12);
  await click('recall:1');await frame();
  const v=await stats();
  assert.equal(v.lighting,'sunset');assert.equal(v.sky,'Rad-storm');assert(v.camera.distance<.097);
  await click('lens');
  for(const [width,height] of [[320,568],[844,390],[390,844]]){
    await page.setViewportSize({width,height});
    assert(await page.evaluate(()=>[...document.querySelectorAll('.lens-case,.camera-strip')].every(el=>{
      const r=el.getBoundingClientRect();
      return r.left>=0&&r.right<=innerWidth+.1&&r.bottom<=innerHeight+.1&&el.scrollWidth<=el.clientWidth+1;
    })));
  }
  await page.setViewportSize({width:1366,height:768});
  await click('sky:1');await click('still');await click('lens');await click('locate');
  await page.waitForFunction(()=>window.__OWB_3D__.stats().camera.distance>2.39);
  await shot('dallas');
  await page.keyboard.press('v');await frame();
  assert.equal((await stats()).sky,'Clear');assert.equal(await hash(),original);
  assert.deepEqual([...errors,...warnings,...requests],[]);
  await writeFile(join(out,'report.json'),JSON.stringify({original,photos,errors,warnings,requests},null,2));
  console.log('Field camera passed');
}catch(e){
  console.error(errors,warnings,requests);await page.screenshot({path:join(out,'fail.png')});throw e;
}finally{await browser.close()}
