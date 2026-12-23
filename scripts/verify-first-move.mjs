// Complete the initial survey with only visible controls on desktop and
// on a small touchscreen. Compare the result to pure simulation commands.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {copyFile,mkdir,readFile,rm,mkdtemp,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {PNG} from 'pngjs';
import {terrainCoverage} from './terrain-coverage.mjs';
import {openBrowser,nonblank,checkArtLoad} from './browser.mjs';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf,free} from '../src/sim/world.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {firstSurvey} from '../src/ui/first-orders.mjs';

const [out='.work/first-move',source='dist/owb-texas-3d.html',engine='chromium']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'first-move-')),file=join(dir,'texas.html');
await mkdir(out,{recursive:true});await copyFile(source,file);
const report={engine,transport:'file:',network:engine==='webkit'?'reject network requests':'offline',sha256:createHash('sha256').update(await readFile(file)).digest('hex'),routes:[]};
async function journey(player,width,height,touch){
  const s=newGame(2077,player),b=bandsOf(s)[0],home=b.regionId,targetRegionId=firstSurvey(s,b);
  const {page,browser,errors,warnings,requests}=await openBrowser(file,{view:{width,height},touch,engine});
  report.browser=browser.version();
  const record={player,width,height,touch,home,targetRegionId,errors,warnings,requests,shots:[]};
  report.routes.push(record);
  const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:120000});
  const hash=()=>page.evaluate(()=>__OWB_3D__.hash());
  const choose=async selector=>{
    const control=page.locator(selector+':visible').first();
    if(touch)await control.tap();else await control.click();
  };
  const act=id=>choose('[data-do="'+id+'"]');
  async function take(name){
    const path=join(out,player+'-'+name+'.png');
    await page.mouse.move(2,2);
    const image=await page.screenshot({path,animations:'disabled'});
    const shot=await nonblank(path);
    const coverage=terrainCoverage(PNG.sync.read(image));
    const {frame,w,h}=await page.evaluate(()=>{
      const canvas=document.getElementById('tabletop');
      return {frame:__OWB_3D__.stats().frames,w:canvas.width,h:canvas.height};
    });
    record.shots.push({name,frame,...shot,...coverage});
    assert.deepEqual([w,h],[width,height]);
    assert.ok(coverage.populated>=24,player+' '+name+' lost terrain ('+coverage.populated+'/32)');
  }
  page.setDefaultTimeout(120000);
  try{
    await page.evaluate(()=>document.fonts.ready);
    if(!report.assets)report.assets=await checkArtLoad(page);
    await act('nations');await act('nationList');await choose('[data-preview="'+player+'"]');
    await act('select:'+player);await act('begin');
    await wait(()=>__OWB_3D__.ui().modal==='briefing');
    record.initial=await hash();assert.equal(record.initial,stateHash(s));
    await act('scout:'+targetRegionId);
    await wait(()=>__OWB_3D__.stats().frames>3);
    await wait(()=>__OWB_3D__.ui().modal==='');
    const move=page.locator('.orders button[data-cmd].primary:visible');
    record.caption=await move.innerText();
    assert.match(record.caption,/Explore · \d+ days?$/);
    if(touch)assert.equal(await page.evaluate(()=>__OWB_3D__.ui().tray),'orders');
    assert.equal(await hash(),record.initial);
    await wait(id=>{
      const pin=document.querySelector('.map-pin[data-region="'+id+'"]');
      if(!pin)return false;
      const rect=pin.getBoundingClientRect();
      return pin.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
    },targetRegionId);
    record.plan=await page.evaluate(id=>{
      const box=document.querySelector('.map-pin[data-region="'+id+'"]').getBoundingClientRect();
      const order=document.querySelector('.hud-right').getBoundingClientRect();
      return {x:box.x,y:box.y,bottom:box.bottom,drawer:order.top,route:__OWB_3D__.stats().models.preview};
    },targetRegionId);
    assert.deepEqual(record.plan.route,[home,targetRegionId]);
    if(touch)assert.ok(record.plan.bottom<record.plan.drawer);
    await page.evaluate(()=>{
      const canvas=document.getElementById('tabletop');
      window.resizeCount=0;
      // A canvas width or height write discards even a same-size frame.
      new MutationObserver(records=>window.resizeCount+=records.length)
        .observe(canvas,{attributes:true,attributeFilter:['width','height']});
    });
    await take('plan');
    if(touch)await move.tap();else await move.click();
    const cmd={type:'Move',bandId:b.id,targetRegionId};
    assert.equal(issue(s,cmd).ok,true);
    record.ordered=await hash();
    assert.equal(await page.evaluate(()=>__OWB_3D__.stats().models.preview.length),0);
    assert.equal(record.ordered,stateHash(s));
    assert.equal(await page.locator('.time-row .transport.active').getAttribute('aria-label'),'Play');
    const days=Number(record.caption.match(/\d+/)[0]);
    for(let i=0;i<days;i++)assert.ok(tick(s));
    assert.ok(free(b));assert.equal(b.regionId,targetRegionId);
    if(touch){
      await act('pace');assert.equal(await page.evaluate(()=>__OWB_3D__.ui().speed),0);
      await choose('button[data-speed="2"]');
    }else{
      await page.locator('[data-speed]').focus();
      await page.keyboard.press('Enter');
      const state=await page.evaluate(()=>({button:document.activeElement.getAttribute('aria-label'),speed:__OWB_3D__.ui().speed}));
      assert.equal(state.button,'Pause');assert.equal(state.speed,1);
    }
    await wait(d=>__OWB_3D__.state().day>=d,s.day);
    record.final=await hash();record.day=s.day;
    assert.equal(record.final,stateHash(s));assert.equal(await page.evaluate(()=>__OWB_3D__.ui().speed),0);
    assert.equal(await page.evaluate(()=>__OWB_3D__.ui().region),targetRegionId);
    if(!touch)assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Play');
    record.shields=await page.locator('.map-note.interstate:visible').allTextContents();
    assert.equal(new Set(record.shields).size,record.shields.length);
    // Preserve the first paint, even if it fails. Then look again on two
    // later presentations to catch games that only render intermittently.
    await take('arrival');
    for(const name of ['transition','settled']){
      await wait(f=>__OWB_3D__.stats().frames>f,record.shots.at(-1).frame);
      await take(name);
    }
    record.resizes=await page.evaluate(()=>window.resizeCount);
    assert.equal(record.resizes,0,'The map surface changed size during the camera move');
    if(touch){
      await act('tray:nav');await act('equipment');
      const disabled=page.locator('#overlay button:disabled[data-disabled-reason]:visible').first();
      await disabled.scrollIntoViewIfNeeded();
      record.blocked=await disabled.getAttribute('data-disabled-reason');
      assert.ok(record.blocked);
      const point=await disabled.boundingBox();
      await page.touchscreen.tap(point.x+point.width/2,point.y+point.height/2);
      assert.equal(await page.locator('#toasts').textContent(),record.blocked);
      assert.equal(await hash(),record.final);
    }
    const stats=await page.evaluate(()=>__OWB_3D__.stats());
    assert.ok(stats.webgl2&&stats.programsOK&&!stats.glError);
    record.graphics={webgl2:stats.webgl2,programsOK:stats.programsOK,glError:stats.glError,triangles:stats.triangles};
    assert.deepEqual([...errors,...requests],[]);
    record.pass=warnings.length===0;
    console.log(player,record.caption,record.final,record.blocked||'keyboard');
  }catch(e){
    await page.screenshot({path:join(out,player+'-failure.png')}).catch(()=>{});
    throw e;
  }finally{await browser.close()}
}
try{
  await journey('tex_bos',1366,768,false);
  await journey('eden',390,844,true);
  // Keep both viewport reports when the engine issued a diagnostic.
  for(const r of report.routes)assert.deepEqual(r.warnings,[]);
  report.pass=true;
}finally{
  await writeFile(join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
  await rm(dir,{recursive:true,force:true});
}
