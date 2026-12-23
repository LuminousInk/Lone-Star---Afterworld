import {createHash} from 'node:crypto';
import {openBrowser,nonblank} from './browser.mjs';
import {inspectViewport,assertViewport,assertRenderer} from './measure.mjs';
import {FACTIONS,ORIGINS} from '../src/sim/canon_texas.mjs';
import {newGame} from '../src/sim/state.mjs';
import {tick} from '../src/sim/tick.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir=process.argv[2]||'artifacts/phases/p5/',file='dist/owb-texas-3d.html';
await mkdir(dir,{recursive:true});
const {page,browser,errors,warnings,requests}=await openBrowser(file);
const report={browser:browser.version(),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),titles:[],selections:[],pictures:{},screens:0,minContrast:Infinity,errors,warnings,requests};
const button=(selector)=>page.evaluate(sel=>{
  const root=document.querySelector('#overlay.visible')||document;
  const b=[...root.querySelectorAll(sel)].find(el=>el.getClientRects().length);
  if(!b||b.disabled||b.closest('[inert]'))throw Error('Unavailable '+sel);b.click();
},selector);
const act=a=>button('[data-do="'+a+'"]');
const hash=()=>page.evaluate(()=>__OWB_3D__.hash());
const inspect=async name=>{
  const view=await page.evaluate(inspectViewport);
  assertViewport(view,name);
  report.screens++;
  report.minContrast=Math.min(...Object.values(view.contrast),report.minContrast);
};
const capture=async name=>{
  await page.mouse.move(1,1);
  const path=dir+name+'.png';
  await page.screenshot({path,animations:'disabled',timeout:90000});
  report.pictures[name]=await nonblank(path);
};
try{
  await page.evaluate(()=>document.fonts.ready);
  await inspect('cover');await capture('cover');
  await act('nations');await act('nationList');
  for(let i=0;i<4;i++){
    await inspect('register '+i);
    report.titles.push(...await page.locator('[data-preview]').evaluateAll(rows=>rows.map(el=>el.dataset.preview)));
    if(i===0)await capture('nations');
    if(i<3)await act('older');
  }
  assert.deepEqual(report.titles,FACTIONS);
  for(const group of ['core','texas','expedition','alternate']){
    await button('[data-group="'+group+'"]');await inspect(group);
    const ids=await page.locator('[data-preview]').evaluateAll(rows=>rows.map(e=>e.dataset.preview));
    assert.ok(ids.length>0&&ids.every(id=>ORIGINS[id].group===group));
  }
  await button('[data-group="all"]');await page.fill('#nation-search','zzz unmapped');await inspect('empty search');
  assert.equal(await page.locator('[data-preview]').count(),0);
  await act('close');await act('settings');await act('audio');await act('close');
  for(const id of ['eden',...FACTIONS.filter(id=>id!=='eden')]){
    const o=ORIGINS[id],ref=newGame(2077,id);
    await act('nations');await act('nationList');
    await page.locator('#nation-search').fill(o.name);
    await button('[data-preview="'+id+'"]');
    await inspect(id+' preview');
    if(id==='eden')await capture('eden-preview');
    await act('select:'+id);await inspect(id+' rail');
    await act('begin');
    await page.waitForFunction(id=>window.__OWB_3D__.ui().modal==='briefing'&&__OWB_3D__.state().player===id,id);
    await inspect(id+' briefing');assert.equal(await hash(),stateHash(ref),id);
    await act('dismiss');await inspect(id+' base');
    assert.equal(await page.locator('.roster-row').count(),2);
    assert.equal(await page.locator('.map-pin.known').count(),1);
    await act('settings');await act('archive');await inspect(id+' archive');
    if(o.opening)assert.ok((await page.locator('.archive-report').innerText()).includes(o.briefing));
    await act('close');await act('close');
    if(id==='eden'){
      await page.waitForFunction(()=>__OWB_3D__.stats().frames>=2);
      report.renderer=assertRenderer(await page.evaluate(()=>__OWB_3D__.stats()));
      await capture('eden-base');
      await act('tray:bands');await act('eden');await inspect('G.E.C.K.');await act('close');
      await act('tray:nav');await act('band');
      await page.waitForFunction(()=>__OWB_3D__.figure()?.frames>0);
      await inspect('Eden inspector');await capture('eden-band');
      const fig=await page.evaluate(()=>__OWB_3D__.figure());
      await act('model');
      await page.waitForFunction(n=>__OWB_3D__.figure().frames>n,fig.frames);
      await inspect('Eden miniature');await capture('eden-miniature');
      const first=await page.evaluate(()=>__OWB_3D__.figure());
      await act('turn:left');await act('turn:kit');
      await page.waitForFunction(n=>__OWB_3D__.figure().frames>n,first.frames);
      const next=await page.evaluate(()=>__OWB_3D__.figure());
      assert.notEqual(first.rotation,next.rotation);assert.equal(next.zoom,1);
      await page.locator('#overlay select[data-field="band"]').selectOption(id+'-2');
      await page.waitForFunction(n=>__OWB_3D__.figure().frames>n,next.frames);
      await capture('eden-medic');
      report.figures=[fig,first,next,await page.evaluate(()=>__OWB_3D__.figure())];
      assert.notEqual(first.model,report.figures.at(-1).model);
      for(const f of report.figures)assert.ok(f.webgl2&&f.programsOK&&!f.glError&&f.triangles>15000);
      await act('close');await act('close');
    }
    if(id==='feast'){
      await act('tray:nav');await act('band');await act('model');
      await page.waitForFunction(()=>__OWB_3D__.figure()?.model?.startsWith('feast/')&&__OWB_3D__.figure().width>350);
      report.bird=await page.evaluate(()=>__OWB_3D__.figure());
      assert.ok(report.bird.programsOK&&report.bird.glError===0&&report.bird.triangles>50000);
      await inspect('Harvest flock');await capture('flock');await act('close');await act('close');
    }
    const elapsed=await page.evaluate(()=>{let d=0;while(d<6&&__OWB_3D__.step())d++;return d});
    for(let d=0;d<elapsed;d++)assert.ok(tick(ref));
    assert.ok(ref.crisis,id+' missing opening');
    await inspect(id+' crisis');assert.equal(await hash(),stateHash(ref));
    if(id==='eden')await capture('eden-crisis');
    const index=FACTIONS.indexOf(id)%2;
    assert.ok(issue(ref,{type:'CrisisChoice',choice:index}).ok,id+' decision unavailable');
    await page.evaluate(i=>document.querySelectorAll('.crisis-choice')[i].click(),index);
    await inspect(id+' legacy');assert.equal(await hash(),stateHash(ref));
    assert.ok(ref.factions[id].legacy||o.group==='core');
    await act('tray:nav');await act('goals');await inspect(id+' objectives');await act('close');
    await act('settings');await act('menu');
    report.selections.push({id,home:o.home,decision:ref.history[0].id,index,hash:stateHash(ref),legacy:ref.factions[id].legacy});
    console.log(report.selections.length, id,ref.day,ref.factions[id].legacy,report.screens);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);assert.deepEqual(requests,[]);
  await writeFile(dir+'origins.json',JSON.stringify(report,null,2)+'\n');
}finally{await browser.close()}
