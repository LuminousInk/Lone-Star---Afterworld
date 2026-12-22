import assert from 'node:assert/strict';
import {mkdir,mkdtemp,copyFile,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openBrowser,nonblank} from './browser.mjs';
import {inspectViewport,assertRenderer,assertViewport} from './measure.mjs';

const [html='dist/owb-texas-3d.html',out='.work/field-check']=process.argv.slice(2);
const tmp=await mkdtemp(join(tmpdir(),'texas-field-')),file=join(tmp,'texas.html');
await mkdir(out,{recursive:true});await copyFile(html,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file);
page.setDefaultTimeout(120000);
const click=id=>page.locator('[data-do="'+id+'"]:visible').last().click();
const tab=id=>page.locator('[data-tab="'+id+'"]:visible').click();
const cmd=id=>page.locator('#overlay button[data-cmd*="'+id+'"]:visible').first().click();
const hash=()=>page.evaluate(()=>window.__OWB_3D__.hash());
const state=()=>page.evaluate(()=>window.__OWB_3D__.state());
const report={engine:browser.version(),errors,warnings,requests,checks:[]};
async function capture(name,mode){
  if(mode)await page.waitForFunction(mode=>{
    const p=window.__OWB_3D__.site();return p.visible&&p.status===mode&&p.frames>=2;
  },mode);
  const {model,map,day}=await page.evaluate(()=>{
    const g=window.__OWB_3D__;
    return {model:g.site(),map:g.stats().models.sites.find(s=>s.id==='greenville'),day:g.state().day};
  });
  const path=join(out,name+'.png');await page.screenshot({path});
  const screen=await nonblank(path);
  const v=assertViewport(await page.evaluate(inspectViewport),name);
  console.log(name,day,model?.status,model?.triangles,map?.condition);
  if(mode){
    assert.equal(model.region,'greenville');assert.equal(model.glError,0);
    assert.ok(model.programsOK&&model.triangles>500);
  }
  report.checks.push({name,day,model,map,screen,problems:v.problems});
  return model;
}
async function advance(){
  return page.evaluate(()=>{
    const g=window.__OWB_3D__;let days=0;
    while(g.state().bands[0].order.type!=='Idle'&&days<12){
      if(g.state().crisis||!g.step())break;
      days++;
    }
    const s=g.state();return [days,s.day,s.crisis?.id];
  });
}
try{
  await click('begin');await page.waitForFunction(()=>window.__OWB_3D__.ui().modal==='briefing');await click('dismiss');
  const ok=await page.evaluate(()=>window.__OWB_3D__.command({type:'Move',targetRegionId:'greenville',bandId:'tex_bos-1'}));
  assert.ok(ok.ok);console.log(await advance());
  await click('tray:orders');await click('field');const before=await hash();
  const a=await capture('arrival','intact');
  await click('rotateSite:left');await tab('Restore');
  const b=await capture('rebuild','restored');assert.notEqual(a.yaw,b.yaw);
  await tab('Strip');const c=await capture('salvage','stripped');
  assert.ok(c.triangles<b.triangles);assert.equal(before,await hash());
  await tab('');await cmd('Scavenge');console.log(await advance());
  await click('tray:orders');await click('field');await tab('Restore');await cmd('Restore');console.log(await advance());
  assert.equal((await state()).crisis.id,'orthodoxy');await cmd('CrisisChoice');
  console.log(await advance());
  const s=await state();
  assert.equal(s.regions.greenville.field.status,'restored');
  assert.equal(s.factions.tex_bos.ideas.at(-1).id,'depots');
  assert.equal(s.bands[0].offers.length,3);
  report.hash=await hash();
  await click('tray:orders');await click('field');await capture('operating','restored');await click('close');
  await click('tray:nav');await click('ideas');await page.locator('[data-idea="depots"]').click();
  await capture('ideas');await click('close');
  await page.reload();await click('continue');
  assert.equal(report.hash,await hash());
  await page.waitForFunction(()=>window.__OWB_3D__.stats().frames>=2);
  const stats=assertRenderer(await page.evaluate(()=>window.__OWB_3D__.stats()));
  assert.equal(stats.models.sites.find(t=>t.id==='greenville').condition,'restored');
  report.reloaded=await hash();
  const second=s.bands[1].id;
  await click('tray:bands');await page.locator('[data-band="'+second+'"]').click();
  await click('tray:nav');await click('convoy');await tab('collect');
  await page.locator('[data-field="dest"]').selectOption('greenville');
  await capture('collection');
  await cmd('Convoy');assert.ok((await state()).bands[1].order.collect);
  report.delivery=await page.evaluate(()=>{
    const g=window.__OWB_3D__,trip={};
    for(let n=0;n<=12;n++){
      const s=g.state(),b=s.bands[1],stock=s.towns.find(t=>t.regionId==='dallas').stock;
      if(s.crisis){
        const response=g.command({type:'CrisisChoice',choice:0});
        if(!response.ok)throw Error(response.reason);
      }
      if(b.order.returning&&!trip.loaded)trip.loaded={day:s.day,scrap:b.order.cargo.scrap,caps:b.order.cargo.caps,
        cache:s.regions.greenville.cache.scrap};
      if(b.order.type==='Idle')return {...trip,day:s.day,place:b.regionId,stock:stock.scrap};
      trip.lastStock=stock.scrap;
      if(!g.step())throw Error('Cannot step');
    }
  });
  const {loaded,place,stock,lastStock}=report.delivery;
  assert.ok(loaded.caps>0&&loaded.scrap>0);assert.equal(loaded.cache,0);
  assert.equal(place,'dallas');assert.ok(stock-lastStock>=loaded.scrap);
  assert.deepEqual([...errors,...warnings,...requests],[]);
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Offline field work verified',report.hash);
}catch(e){
  console.error(e,errors,warnings,requests);
  await page.screenshot({path:join(out,'fail.png')}).catch(()=>{});process.exitCode=1;
}finally{await browser.close();await rm(tmp,{recursive:true,force:true})}
