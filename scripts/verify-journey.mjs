import assert from 'node:assert/strict';
import {mkdir,mkdtemp,copyFile,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openBrowser,nonblank} from './browser.mjs';
import {inspectViewport,assertViewport} from './measure.mjs';
import {planJourney} from '../src/sim/journey.mjs';
import {pathTo} from '../src/sim/world.mjs';
import {roadOptions} from '../src/sim/roads.mjs';

const [html='dist/owb-texas-3d.html',out='.work/trip-check']=process.argv.slice(2);
const tmp=await mkdtemp(join(tmpdir(),'texas-road-')),file=join(tmp,'texas.html');
await mkdir(out,{recursive:true});await copyFile(html,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file);
page.setDefaultTimeout(120000);
const report={engine:browser.version(),errors,warnings,requests,checks:[]};
const state=()=>page.evaluate(()=>window.__OWB_3D__.state());
const hash=()=>page.evaluate(()=>window.__OWB_3D__.hash());
async function check(name,itinerary){
  await page.waitForFunction(()=>{
    const modal=document.querySelector('.journey');
    return modal&&getComputedStyle(modal).opacity==='1';
  });
  const s=await state(),b=s.bands[1],path=itinerary?.path??pathTo('dallas','stockton',s.factions.tex_bos);
  const t=planJourney(s,b,path,{type:'Convoy',item:'water',amount:10,leaveCache:true});
  const expected=[b.pack.rations,b.pack.water,t.pack.rations,t.pack.water].map(x=>x/10);
  const actual=(await page.locator('.pack-preview .mini').allTextContents()).map(Number);
  assert.deepEqual(actual,expected);
  const alert=await page.locator('.pack-preview p').innerText();
  const time=await page.locator('.journey-grid .info-line').allTextContents();
  assert.ok(time.some(v=>v.includes(t.outbound+'d out + '+(t.days-t.outbound)+'d back')));
  if(itinerary)assert(time.includes('Trip ambush chance'+itinerary.risk));
  const m=assertViewport(await page.evaluate(inspectViewport),name);
  const file=join(out,name+'.png');
  await page.screenshot({path:file});
  report.checks.push({name,day:s.day,pack:actual,alert,time,screen:await nonblank(file),problems:m.problems});
  console.log(name,alert,actual);
  return t;
}
try{
  await page.locator('[data-do=begin]').click();
  if(await page.locator('#screening[open]').count()){
    await page.waitForFunction(()=>document.querySelector('#screening video').currentTime>0);
    await page.keyboard.press('Escape');
  }
  await page.locator('[data-do=dismiss]').click();
  await page.evaluate(()=>{
    const game=window.__OWB_3D__;
    function choice(){
      if(game.state().crisis&&!game.command({type:'CrisisChoice',choice:0}).ok)throw Error('Cannot resolve crisis');
    }
    for(const targetRegionId of ['waco','hood','austin','junction','stockton']){
      choice();
      const r=game.command({type:'Move',bandId:'tex_bos-1',targetRegionId});
      if(!r.ok)throw Error(r.reason);
      for(let n=0;n<18&&game.state().bands[0].order.type!=='Idle';n++){
        choice();if(!game.step())throw Error('Missed a day');
      }
    }
    choice();
  });
  await page.locator('[data-do="tray:bands"]').click();
  await page.locator('[data-band="tex_bos-2"]').click();
  report.before=await hash();await page.keyboard.press('c');
  await page.locator('[data-field="dest"]').selectOption('stockton');
  await page.locator('.road-book summary').click();
  assert.equal(await page.locator('.road-book tbody tr').count(),8);
  await page.screenshot({path:join(out,'book.png')});
  await page.locator('.road-book summary').click();
  assert.equal(report.before,await hash());
  const a=await check('low');assert.equal(report.before,await hash());
  assert.ok(a.danger.rations&&report.checks[0].alert.includes('day '+a.danger.rations));
  const stock=(await state()).towns.find(t=>t.regionId==='dallas').stock;
  await page.locator('.pack-preview [data-cmd*="Supply"]').click();
  const b=await check('filled');assert.ok(!b.danger.rations&&!b.danger.water);
  const s=await state(),newStock=s.towns.find(t=>t.regionId==='dallas').stock;
  assert.equal(stock.rations-newStock.rations,80);assert.equal(stock.water-newStock.water,60);
  assert.equal(s.bands[1].order.type,'Idle');
  const beforeDetour=await hash();
  const detour=roadOptions(s,s.bands[1],'stockton','Convoy').find(r=>r.path.includes('hood'));
  assert(detour&&detour.days>b.days);
  await page.locator('[data-field="road"]').selectOption(detour.key);
  const c=await check('detour',detour);
  assert.equal(c.days,detour.days);
  assert.equal(await hash(),beforeDetour);
  const submit=page.locator('.journey .bottom-row button[data-cmd*="Convoy"]');
  assert(await submit.isDisabled());
  assert.match(await submit.getAttribute('data-disabled-reason'),/No open market/);
  const dispatch=roadOptions(s,s.bands[1],'austin','Convoy').find(r=>r.path.includes('hood'));
  assert(dispatch);
  await page.locator('[data-field="dest"]').selectOption('austin');
  await page.locator('[data-field="road"]').selectOption(dispatch.key);
  await page.mouse.move(0,0);
  await check('austin',dispatch);
  assert.equal(await hash(),beforeDetour);
  assert(await submit.isEnabled());
  await submit.click();
  const order=(await state()).bands[1].order;
  assert.equal(order.type,'Convoy');
  assert.deepEqual(order.route,dispatch.path);
  report.dispatch=dispatch;
  report.detour=detour;
  assert.deepEqual([...errors,...warnings,...requests],[]);
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Route verified');
}catch(e){
  console.error(e,errors,warnings,requests);await page.screenshot({path:join(out,'fail.png')}).catch(()=>{});
  process.exitCode=1;
}finally{await browser.close();await rm(tmp,{recursive:true,force:true})}
