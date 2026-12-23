// Runs against a single isolated HTML file. The physical controls are
// alternate input paths, so test that the setup and game state agree.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {copyFile,mkdtemp,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openBrowser} from '../browser.mjs';
import {inspectViewport,assertViewport,assertRenderer} from '../measure.mjs';
import {FACTIONS,ORIGINS} from '../../src/sim/canon_texas.mjs';
import {GEAR_KEYS} from '../../src/sim/constants.mjs';
import {assetsAt,bandsOf} from '../../src/sim/world.mjs';
import {power} from '../../src/sim/combat.mjs';
import {issue} from '../../src/sim/commands.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {stateHash} from '../../src/sim/hash.mjs';

const [html='dist/owb-texas-3d.html',out='.work/terminal-proof',engine='chromium',mode='all']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'tx77-')),file=join(dir,'field-terminal.html');
const sha=data=>createHash('sha256').update(data).digest('hex');
await mkdir(out,{recursive:true});
await copyFile(html,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file,{touch:engine==='chromium',engine});
const report={engine,browser:browser.version(),game:sha(await readFile(file)),errors,warnings,requests,
  controls:0,stations:[],views:{},pictures:{},mode};
const $=key=>page.locator(key);
const click=key=>$('[data-do="'+key+'"]:visible').first().click();
const readUI=()=>page.evaluate(()=>window.__OWB_3D__.ui());
const hash=()=>page.evaluate(()=>window.__OWB_3D__.hash());
const key=k=>page.keyboard.press(k);
const box=async sel=>{
  const b=await $(sel).boundingBox();
  assert(b?.width>0&&b.height>0,sel);
  return {x:b.x+b.width/2,y:b.y+b.height/2};
};
async function view(name,shot=false){
  const {width,height}=page.viewportSize();
  const r=assertViewport(await page.evaluate(inspectViewport),name,width,height);
  report.views[name]={width,height,actions:r.controlCount};
  if(shot){
    await page.mouse.move(0,height-1);
    report.pictures[name]=sha(await page.screenshot({path:join(out,name+'.png'),timeout:145000}));
  }
}
async function select(i,seed=2077){
  const r=await page.evaluate(()=>{
    const read=key=>document.querySelector(key);
    const ui=window.__OWB_3D__.ui();
    return {nation:ui.origin,seed:ui.seed,name:read('.nation-switch strong').textContent,
      number:read('.station-number').textContent,legend:read('#select-origin').getAttribute('aria-label'),
      seedText:read('.seed-plate .counter').textContent,
      clipped:['.seed-plate','.title-dossier p','.nation-switch strong','.title-screen'].filter(k=>{
        const el=read(k);return el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1;
      }).map(k=>{const el=read(k);return k+' '+el.clientWidth+'×'+el.clientHeight+' scroll '+el.scrollWidth+'×'+el.scrollHeight})};
  });
  const origin=FACTIONS[i],o=ORIGINS[origin];
  assert.equal(r.nation,origin);
  assert.equal(r.name,o.name);
  assert.equal(r.number,String(i+1).padStart(2,'0'));
  assert(r.legend.includes(o.name));
  assert.equal(r.seed,seed);
  assert.equal(r.seedText,String(seed).padStart(4,'0'));
  assert.deepEqual(r.clipped,[],o.name+' '+r.clipped.join(', '));
  report.controls++;
}
async function drag(from,x,y){
  const p=await box(from);
  await page.mouse.move(p.x,p.y);
  await page.mouse.down();
  await page.mouse.move(p.x+x,p.y+y,{steps:3});
  await page.mouse.up();
}
async function cover(){
  const glass='#select-origin',button=$(glass);
  await page.evaluate(()=>document.fonts.ready);
  await select(0);
  await view('dallas-menu',true);
  const cap=await box('.plate-key.start .plunger');
  const face=()=>$('.plate-key.start .plunger').evaluate(e=>getComputedStyle(e).backgroundImage);
  const normal=await face();
  assert.match(normal,/^url\(.+image\/webp/);
  await page.mouse.move(cap.x,cap.y);
  // Check actual travel in CSS pixels. The spelling and rounding of
  // computed transforms during transitions differ between engines.
  async function travel(target){
    await page.waitForFunction(({base,target})=>{
      const r=document.querySelector('.plate-key.start .plunger').getBoundingClientRect();
      return Math.abs(r.top+r.height/2-base-target)<.075;
    },{base:cap.y,target},{timeout:15000,polling:50});
    const y=(await box('.plate-key.start .plunger')).y-cap.y;
    assert(Math.abs(y-target)<.1,'Key travel '+y+'px');
    return y;
  }
  await page.mouse.down();
  const pressed=await travel(1);
  assert.notEqual(await face(),normal);
  await page.mouse.move(4,4);await page.mouse.up();
  const released=await travel(0);
  assert.equal(await hash(),null);
  assert.equal(await face(),normal);
  report.spring={pressed,released};
  const originButton=await $('#select-origin').elementHandle();
  await originButton.focus();
  await key('ArrowUp');await select(FACTIONS.length-1);
  await key('ArrowDown');await select(0);
  assert(await originButton.evaluate(el=>el===document.activeElement&&el.isConnected));
  report.keyboard=true;
  for(let i=0;i<FACTIONS.length;i++){
    if(i)await key('ArrowDown');
    await select(i);
    await view('station-'+i);
    report.stations.push(FACTIONS[i]);
  }
  await key('ArrowDown');await select(0);
  await button.hover();
  await page.mouse.wheel(0,96);
  await page.waitForFunction(id=>window.__OWB_3D__.ui().origin===id,FACTIONS[1],{timeout:20000});
  await select(1);
  await drag(glass,-77,0);await select(2);
  await button.click();
  assert.equal((await readUI()).modal,'nations');
  await key('Escape');await select(2);
  report.wheel=true;
  console.log('Checked',FACTIONS.length,'nation labels, keyboard wrap, scrolling and red button travel');
  await page.setViewportSize({width:390,height:844});
  const handheld=glass;
  if(engine==='chromium'){
    const session=await page.context().newCDPSession(page),p=await box(handheld);
    const touch=(type,dx)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:dx==null?[]:[{x:p.x+dx,y:p.y}]});
    await touch('touchStart',0);await touch('touchMove',-13);await touch('touchMove',-67);await touch('touchEnd');
    await select(3);
    report.swipe='touch';
    await $(handheld).tap();
  }else{
    await drag(handheld,-67,0);await select(3);
    report.swipe='pointer';
    await $(handheld).click();
  }
  assert.equal((await readUI()).modal,'nations');
  await key('Escape');await select(3);
  await view('pocket',true);
  await page.setViewportSize({width:568,height:320});
  await view('landscape',true);
  await page.setViewportSize({width:1366,height:768});
  await page.emulateMedia({reducedMotion:'reduce'});
  await button.focus();
  for(let i=2;i>=0;i--){await key('ArrowUp');await select(i)}
  assert.equal(await page.evaluate(()=>document.querySelector('.embers').getAnimations().length),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await click('settings');
  await click('help');
  assert(await $('.manual').getByText('Choose a nation').isVisible());
  await key('Escape');
  assert.equal((await readUI()).modal,'settings');
  report.instructions=true;
  for(const [action,setting] of [['audio','muted'],['crt','crt'],['pauseOrder','pauseOrder']]){
    const original=(await readUI())[setting];
    for(const enabled of [!original,original]){
      await click(action);
      assert.equal((await readUI())[setting],enabled);
      if(action==='crt'){
        const alpha=await page.evaluate(()=>Number(getComputedStyle(document.querySelector('.tube-glass'),':before').opacity));
        assert.equal(alpha>0,enabled);
      }
      const field='[role=switch][data-do="'+action+'"]';
      assert.equal(await $(field).getAttribute('aria-checked'),String(setting==='muted'?!enabled:enabled));
    }
  }
  for(const theme of ['green','contrast','amber']){
    await $('.tabs [data-theme='+theme+']').click();
    assert.equal((await readUI()).theme,theme);
    await view('prefs-'+theme,theme==='amber');
  }
  await key('Escape');await select(0);
  assert.equal(await hash(),null);
  await click('settings');
  await $('#seed').fill('4294967295');
  await key('Escape');
  await button.focus();
  for(let i=0;i<FACTIONS.length;i++){
    if(i)await key('ArrowDown');
    await select(i,4294967295);
  }
  await key('ArrowDown');
  await click('settings');
  await $('#seed').fill('2077');
  await key('Escape');await select(0);
  report.maxSeed=4294967295;
  report.settings=true;
  console.log('Verified mouse and swipe selection, settings, readouts, themes and reduced motion');
}
async function inventory(){
  const s=newGame(2077,'tex_bos'),[first,second]=bandsOf(s);
  await click('armory');
  assert.equal((await readUI()).modal,'equipment');
  await page.waitForFunction(()=>window.__OWB_3D__.figure()?.frames>0);
  const gear=report.armory={selections:[],movements:[],crew:[],initial:await hash()};
  assert.equal(gear.initial,stateHash(s));
  await view('ledger',true);
  const current=async(b,item)=>{
    const seen=await page.evaluate(()=>{
      const api=window.__OWB_3D__,el=document.querySelector('.equipment-panel');
      const row=el.querySelector('.selected');
      const get=q=>row.querySelector(q).textContent;
      const view=api.figure();
      return {store:+get('.stock-qty'),held:+get('.held-qty'),item:row.querySelector('input:checked').value,
        strength:+el.querySelector('.stat-set div:nth-child(4) span:last-child').textContent,
        band:el.querySelector('select').value,leader:el.querySelector('.read-glass h3').textContent,
        hash:api.hash(),model:view.model,webgl2:view.webgl2,glError:view.glError,programsOK:view.programsOK};
    });
    assert.equal(seen.store,assetsAt(s,b.regionId,s.player)[item]);assert.equal(seen.held,b.gear[item]);
    assert.equal(seen.band,b.id);assert.equal(seen.leader,b.prominentLeader.name);
    assert.equal(seen.item,item);assert.equal(seen.strength,power(s,b));
    assert.equal(seen.hash,stateHash(s));
    assert.ok(seen.model&&seen.webgl2&&!seen.glError&&seen.programsOK);
    return seen;
  };
  gear.crew.push(await current(first,'scrapRifles'));
  const angle=()=>page.evaluate(()=>window.__OWB_3D__.figure().rotation);
  const rotation=await angle();
  await drag('.figure-stage canvas',57,0);
  gear.turned=Math.abs((await angle())-rotation)>.01;
  assert(gear.turned);
  // Use real row hits and ensure switching the selected row never spends gear.
  for(const item of GEAR_KEYS){
    await $('#rack-'+item).click();
    const seen=await current(first,item);
    gear.selections.push(seen.item);
  }
  await click('lot:5');
  for(const amount of [5,-5]){
    const name=(amount>0?'Give band ':'Return to stock · ')+'5 Scrap Rifles';
    assert.ok(issue(s,{type:'Equip',bandId:first.id,item:'scrapRifles',amount}).ok);
    await page.getByRole('button',{name,exact:true}).click();
    gear.movements.push(await current(first,'scrapRifles'));
    if(amount===5)await view('rifles',true);
  }
  await $('select[data-field=band]').selectOption(second.id);
  gear.crew.push(await current(second,'scrapRifles'));
  await $('select[data-field=band]').selectOption(first.id);
  await click('dismiss');
  assert.equal((await readUI()).modal,'');
  assert.equal(await hash(),gear.initial);
  console.log('Turned the 3D model, inspected all equipment, exchanged five rifles and switched bands');
}
async function clock(){
  await click('begin');
  await click('dismiss');
  await page.waitForFunction(()=>window.__OWB_3D__.stats()?.frames>1);
  const initial=await hash();
  assert.equal(initial,stateHash(newGame(2077,'tex_bos')));
  assertRenderer(await page.evaluate(()=>window.__OWB_3D__.stats()));
  await view('campaign',true);
  console.log('Opening camera and switches visible',initial);
  await inventory();
  const drive=async()=>page.evaluate(()=>{
    const api=window.__OWB_3D__,today=document.querySelector('.today');
    return {state:today.classList.contains('running')?'running':'paused',indicator:today.querySelector('small').textContent,
      counter:today.querySelector('.counter').textContent,speed:api.ui().speed,day:api.state().day};
  });
  assert.equal((await drive()).state,'paused');
  const modes=[];
  for(const rate of [2,4,1]){
    await click('pace');
    const ui=await readUI();
    assert.equal(ui.pace,rate);
    assert.equal(ui.speed,0);
    assert.equal(await $('.time-row .pace').textContent(),rate+'×');
    modes.push(rate);
  }
  await $('.time-row .pace').hover();await page.mouse.wheel(0,-120);
  await page.waitForFunction(()=>window.__OWB_3D__.ui().pace===2);
  await click('pace');await click('pace');
  assert.equal((await readUI()).pace,1);
  assert.equal(await hash(),initial);
  await click('day');
  const manual=await drive();
  console.log('Stepped',manual.day,'after checking speed settings',modes);
  assert.equal(manual.day,2);assert.equal(manual.counter,'002');assert.equal(manual.speed,0);
  // React to the first date change, independently of the machine's frame
  // rate. Sample all three running speeds and press Pause in one task.
  const spin=await page.evaluate(async()=>{
    const api=window.__OWB_3D__,action=selector=>document.querySelector('.time-row '+selector).click();
    function read(){
      const today=document.querySelector('.today');
      return {speed:api.ui().speed,day:api.state().day,hash:api.hash(),
        indicator:today.querySelector('small').textContent,counter:today.querySelector('.counter').textContent};
    }
    const target=api.state().day+1;
    action('.transport');
    const first=read();
    const states=await new Promise(resolve=>{
      const observer=new MutationObserver(()=>{
        if(api.state().day<target)return;
        observer.disconnect();
        const moving=read();
        action('.pace');const twice=read();
        action('.pace');const fast=read();
        action('.transport');resolve({first,moving,twice,fast,parked:read()});
      });
      observer.observe(document.querySelector('#main'),{childList:true,subtree:true});
    });
    await new Promise(resolve=>setTimeout(resolve,520));
    return {...states,last:read()};
  });
  assert.equal(spin.first.speed,1);assert.equal(spin.moving.day,3);
  assert.equal(spin.twice.speed,2);assert.equal(spin.fast.speed,4);
  assert.deepEqual(spin.parked,spin.last);assert.equal(spin.parked.speed,0);
  const saved=await hash();
  await click('settings');await click('menu');
  await click('continue');
  await page.waitForFunction(()=>window.__OWB_3D__.stats()?.frames>1);
  assert.equal(await hash(),saved);
  assert.equal((await drive()).state,'paused');
  assertRenderer(await page.evaluate(()=>window.__OWB_3D__.stats()));
  await view('restored');
  report.transport={initial,manual,modes,spin,saved,reloaded:await hash()};
  console.log('Verified progress, speed control, stopped counter and save hash',saved);
  // Resume through the first mandatory decision. The real gameplay
  // clock, not the test, must stop playback.
  await $('.time-row .transport').click();
  await page.waitForFunction(()=>window.__OWB_3D__.ui().modal==='crisis',null,{polling:250});
  const stop=await drive();
  const crisis=await page.evaluate(()=>window.__OWB_3D__.state().crisis.id);
  assert.equal(crisis,'orthodoxy');
  assert.equal(stop.state,'paused');assert.equal(stop.indicator,'Paused');assert.equal(stop.speed,0);
  assert.equal(stop.day,7);
  const blocked=await hash();
  await view('crisis-stop',true);
  assert.equal(await hash(),blocked);
  assert.deepEqual(await drive(),stop);
  report.transport.stop={...stop,crisis,hash:blocked};
  console.log('Decision stopped the clock at day',stop.day,crisis,blocked);
}
page.setDefaultTimeout(185000);
try{
  if(mode!=='clock')await cover();
  if(mode!=='cover')await clock();
  assert.deepEqual([...errors,...warnings,...requests],[]);
  assert.equal(sha(await readFile(file)),report.game);
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  console.log(engine,report.game,Object.keys(report.views).length,'screens and',report.controls,'selector checks.');
}catch(e){
  await page.screenshot({path:join(out,'failed.png'),timeout:90000}).catch(()=>{});
  throw e;
}finally{await browser.close();await rm(dir,{recursive:true,force:true})}
