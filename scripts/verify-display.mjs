// Test the actual single file with the X key held down. Moving only the
// offscreen render targets must leave a fully painted presentation surface.
import {openBrowser,nonblank} from './browser.mjs';
import {terrainCoverage} from './terrain-coverage.mjs';
import {assertRenderer,assertViewport,inspectViewport} from './measure.mjs';
import {PNG} from 'pngjs';
import {mkdir,copyFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';

const [game='dist/owb-texas-3d.html',out='.work/display']=process.argv.slice(2);
const temp=await mkdtemp(join(tmpdir(),'texas-display-')),file=join(temp,'texas.html');
await mkdir(out,{recursive:true});
await copyFile(game,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file);
const evidence={engine:browser.version(),errors,warnings,requests,checks:[]};
const hash=()=>page.evaluate(()=>__OWB_3D__.hash());
const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:150000});
const click=id=>page.locator('[data-do="'+id+'"]:visible').first().click();
const state=async()=>{
  const stats=assertRenderer(await page.evaluate(()=>__OWB_3D__.stats()));
  const {detail,frames,renderWidth,renderHeight,pixelRatio,samples,camera:{yaw}}=stats;
  const [w,h]=await page.evaluate(()=>{const c=document.querySelector('#tabletop');return [c.width,c.height]});
  return {detail,frames,renderWidth,renderHeight,pixelRatio,samples,yaw,w,h};
};
page.setDefaultTimeout(150000);
try{
  await click('begin');await wait(()=>__OWB_3D__.ui().modal==='briefing');
  await click('dismiss');await wait(()=>__OWB_3D__.stats().frames>3);
  evidence.hash=await hash();
  for(const [width,height] of [[1366,768],[390,844],[844,390]]){
    await page.setViewportSize({width,height});
    for(const detail of ['auto','battery','full']){
      const name=[width,detail].join('-');
      await page.keyboard.press('Escape');
      await page.locator('[data-detail="'+detail+'"]:visible').click();
      await page.keyboard.press('Escape');
      await wait(mode=>!__OWB_3D__.ui().modal&&__OWB_3D__.stats().detail===mode,detail);
      const initial=await state();
      await wait(f=>__OWB_3D__.stats().frames>f+1,initial.frames);
      assertViewport(await page.evaluate(inspectViewport),name,width,height);
      const before=await state();
      await page.evaluate(()=>{
        window.resizes=0;
        window.auditSize=new MutationObserver(entries=>window.resizes+=entries.length);
        window.auditSize.observe(document.getElementById('tabletop'),{attributes:true,attributeFilter:['width','height']});
      });
      await page.keyboard.down('x');
      await wait(f=>__OWB_3D__.stats().frames>=f+3,before.frames);
      const during=await state();
      const path=join(out,name+'.png');
      const png=await page.screenshot({path,animations:'disabled'});
      await page.keyboard.up('x');
      const coverage=terrainCoverage(PNG.sync.read(png));
      const shot=await nonblank(path);
      await wait(f=>{
        const s=__OWB_3D__.stats(),c=document.getElementById('tabletop');
        return s.frames>f+4&&s.renderWidth===c.width&&s.renderHeight===c.height;
      },during.frames);
      const after=await state();
      const resizes=await page.evaluate(()=>{window.auditSize.disconnect();return window.resizes});
      const sample={width,height,detail,before,during,after,resizes,shot,coverage};
      evidence.checks.push(sample);
      console.log(name,'surface',before.w,before.h,'moving',during.renderWidth,during.renderHeight,'settled',after.renderWidth,after.renderHeight,'tiles',coverage.populated);
      assert.equal(await hash(),evidence.hash);
      assert.ok(coverage.populated>=24&&resizes===0);
    }
  }
  evidence.pass=true;
}finally{
  await browser.close();
  await writeFile(join(out,'report.json'),JSON.stringify(evidence,null,2)+'\n');
  await rm(temp,{recursive:true,force:true});
}
