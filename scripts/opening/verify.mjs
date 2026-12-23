// Play through the live nation control in a clean directory. Inspect the
// canvas pixels as well as the rig count so a hidden mesh fails the run.
import assert from 'node:assert/strict';
import {copyFile,mkdtemp,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {PNG} from 'pngjs';
import {openBrowser,nonblank} from '../browser.mjs';
import {inspectViewport,assertViewport} from '../measure.mjs';
import {FACTIONS,ORIGINS} from '../../src/sim/canon_texas.mjs';
import {lineup} from './lineup.mjs';
const [source='dist/owb-texas-3d.html',out='.work/prologue-test',engine='chromium',
  dimensions='1366x768,390x844',scope='all']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'Texas dial '));
const file=join(dir,'Lone Star.html');
await mkdir(out,{recursive:true});
await copyFile(source,file);
const sha=v=>createHash('sha256').update(v).digest('hex');
// Firefox suppresses pointerdown and pointermove for a synthetic mouse
// when hasTouch is enabled. Use a real mouse context for the drag checks
// and a second, touch-enabled page for taps on that engine.
const touch=engine!=='firefox';
const {browser,page,errors,warnings,requests}=await openBrowser(file,{touch,engine});
const activate=button=>touch?button.tap():button.click();
const report={game:sha(await readFile(file)),engine,browser:browser.version(),scope,
  errors,warnings,requests,assets:[],checks:[],photos:{},rigs:{}};
const el=s=>page.locator(s);
const act=key=>el('[data-do="'+key+'"]:visible').first().click();
const input=k=>page.keyboard.press(k);
const ui=()=>page.evaluate(()=>window.__OWB_3D__.ui());
const rig=()=>page.evaluate(()=>window.__OWB_3D__.figure());
const where=()=>page.viewportSize().width+'x'+page.viewportSize().height;
const label=tag=>where()+'-'+tag;
async function check(name,photo=true){
  const {width,height}=page.viewportSize();
  const layout=assertViewport(await page.evaluate(inspectViewport),label(name),width,height);
  assert.equal(await page.evaluate(()=>window.__OWB_3D__.state()),null);
  if(photo){
    await page.mouse.move(0,0);
    const path=join(out,label(name)+'.png');
    await page.screenshot({path,scale:'css',animations:'disabled'});
    report.photos[label(name)]=await nonblank(path);
  }
  report.checks.push({name:label(name),controls:layout.controlCount,scroll:[layout.scrollWidth,layout.scrollHeight]});
  console.log('Checked',label(name));
}
async function verifyRig(tag,expected,zoom,photo=true){
  await page.waitForFunction(([count,z])=>{
    const f=__OWB_3D__.figure();
    return !!f?.visible&&f.frames>0&&f.displayed===count&&f.zoom===z;
  },[expected,zoom],{timeout:120000});
  const state=await rig();
  assert.equal(state.glError,0);
  assert.ok(state.webgl2&&state.programsOK&&state.triangles>1000&&state.draws>0);
  const canvas=el('.muster-studio canvas');
  assert.equal(await canvas.count(),1);
  if(photo)await check(tag);
  // A transparent canvas can contain a perfectly fine pedestal but no
  // soldier. Count textured foreground in each half above the base.
  const bytes=await canvas.screenshot({animations:'disabled',scale:'css',
    style:'.figure-stage canvas{background:#03ff09!important}.raster,.vignette,.dossier-glass:after{display:none!important}'});
  const {width,height,data}=PNG.sync.read(bytes);
  const counts=[0,0],tones=[new Set(),new Set()];
  for(let y=Math.floor(height*.12);y<height*.76;y+=2)for(let x=0;x<width;x+=2){
    const i=(y*width+x)*4,half=x<width*.5?0:1;
    if(data[i+1]>205&&data[i]<44&&data[i+2]<49)continue;
    counts[half]++;tones[half].add((data[i]>>3)*1024+(data[i+1]>>3)*32+(data[i+2]>>3));
  }
  const part={visible:state.displayed,model:state.model,partner:state.companion,triangles:state.triangles,zoom,
    counts,tones:tones.map(v=>v.size),still:sha(bytes)};
  console.log(tag,'meshes',state.displayed,'pixels',counts,'tones',part.tones);
  if(expected===2)assert.ok(Math.min(...counts)>75&&Math.min(...part.tones)>24,tag+': a podium is empty');
  assert.ok(counts[0]+counts[1]>275&&Math.max(...part.tones)>64,tag+': no figure');
  report.rigs[label(tag)]=part;
  return part;
}
async function viewBands(){
  await act('muster:open');
  await verifyRig('both',2,0);
  const canvas=await el('.muster-studio canvas').elementHandle();
  await act('turn:kit');const a=await verifyRig('uniform',1,1);
  await act('muster:1');const b=await verifyRig('second',1,1);
  assert.notEqual(a.model,b.model);
  assert.notEqual(a.still,b.still);
  assert.equal(b.model,a.partner);
  assert.equal(b.partner,a.model);
  assert.equal(await canvas.evaluate(root=>root===document.querySelector('.muster-studio canvas')),true);
  await act('turn:whole');await verifyRig('paired-again',2,0,false);
  await act('muster:0');await verifyRig('first-again',1,1,false);
  if(scope!=='short'){
    await act('turn:head');await verifyRig('detail',1,2);
    const angle=(await rig()).rotation;
    await act('turn:left');assert.notEqual((await rig()).rotation,angle);
    await act('turn:right');
    await act('turn:march');
    assert.equal((await rig()).motion.walking,true);
    const t=(await rig()).motion.elapsed;
    await act('turn:step');assert.ok((await rig()).motion.elapsed>t);
    await act('turn:watch');
    await act('turn:motion');
    await page.waitForFunction(()=>__OWB_3D__.figure().motion.elapsed>0);
    await act('turn:motion');assert.equal((await rig()).motion.running,false);
  }
  await act('tune:next');
  assert.equal((await ui()).preview,'lon_star');
  await verifyRig('lawmen',2,0);
  await input('Escape');
  assert.equal((await ui()).muster,false);
  await act('tune:prev');
}
async function origin(id){
  const index=FACTIONS.indexOf(id),o=ORIGINS[id],state=await ui();
  assert.equal(state.preview,id);
  assert.equal(await el('.nation-info h3').textContent(),o.name);
  assert.equal(await el('#dial').getAttribute('aria-valuenow'),String(index+1));
  assert.equal(await el('.radio-mark').getAttribute('data-ensign'),id);
  assert.equal(await el('.radio-mark canvas').count(),1);
  assert.deepEqual(await el('.catalog .company [data-portrait]').evaluateAll(els=>els.map(e=>e.dataset.portrait)),['far-'+id,id]);
  assert.equal(await el('.choose-here').getAttribute('data-do'),'select:'+id);
  const gl=await el('.radio-mark canvas').evaluate(c=>c.getContext('webgl2')?.getError());
  assert.equal(gl,0);
}
async function visitAll(){
  const seen=new Set();
  for(const [i,id] of FACTIONS.entries()){
    if(i)await input('ArrowRight');
    await origin(id);
    const summary=await page.evaluate(async()=>{
      const casts=[...document.querySelectorAll('.catalog .company [data-portrait]')];
      return Promise.all(casts.map(async e=>{
        const asset=getComputedStyle(e).backgroundImage.slice(5,-2);
        const pic=new Image();pic.src=asset;await pic.decode();
        return {id:e.dataset.portrait,width:pic.width,height:pic.height};
      }));
    });
    assert.ok(summary.every(v=>v.width>400&&v.height>360));
    const pixels=await el('.radio-mark canvas').screenshot({scale:'css',animations:'disabled'});
    seen.add(sha(pixels));
    report.assets.push({id,flag:sha(pixels),images:summary,front:lineup[id][0]});
    const photo=['lon_star','eden','shale','coalition','feast','enclave','alamo','austin'].includes(id);
    await check(id,photo);
  }
  assert.equal(seen.size,39);
  await act('tune:next');await origin('tex_bos');
}
// Playwright does not expose mouse.wheel on iOS-like WebKit contexts.
async function wheel(surface,deltaY){
  if(engine==='webkit'){
    await el(surface).dispatchEvent('wheel',{deltaY,bubbles:true,cancelable:true});
    report.wheel='DOM event on touch WebKit';
  }else{
    await page.mouse.wheel(0,deltaY);report.wheel='mouse';
  }
}
async function verifyFirefoxTouch(){
  const handset=await openBrowser(file,{touch:true,engine});
  const p=handset.page;
  const tap=sel=>p.locator(sel).first().tap();
  const current=()=>p.evaluate(()=>__OWB_3D__.ui());
  const travel=[];
  try{
    await p.emulateMedia({reducedMotion:'reduce'});
    for(const size of dimensions.split(',')){
      const [width,height]=size.split('x').map(Number);
      await p.setViewportSize({width,height});
      const start=(await current()).origin;
      await tap('.screen-control');
      assert.equal((await current()).modal,'nations');
      await tap('[data-do="tune:next"]');
      const next=(await current()).preview;
      assert.equal(next,FACTIONS[(FACTIONS.indexOf(start)+1)%FACTIONS.length]);
      await tap('[data-do="nationList"]');
      await p.locator('#nation-search').fill('eden');
      await tap('[data-preview="eden"]');
      assert.equal((await current()).preview,'eden');
      await tap('[data-do="select:eden"]');
      assert.equal((await current()).origin,'eden');
      assert.equal(await p.evaluate(()=>__OWB_3D__.state()),null);
      travel.push({size,start,next,selected:'eden'});
    }
    assert.deepEqual([...handset.errors,...handset.warnings,...handset.requests],[]);
    return travel;
  }finally{await handset.browser.close()}
}
async function coverInput(){
  // The illustrated glass is also a label for the green nation key.
  // Pulling it must cycle nations without triggering the click release.
  const stage=el('.screen-control');
  const r=await stage.boundingBox(),x=r.x+r.width*.69,y=r.y+r.height*.5;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x-82,y,{steps:3});await page.mouse.up();
  const moved=await ui();
  assert.equal(moved.origin,'lon_star');
  assert.ok(!moved.modal,'Dragging the title should leave the game on the title');
  assert.equal(await el('.tube-glass .company').getAttribute('data-company'),'lon_star');
  await wheel('.screen-control',-120);
  await page.waitForFunction(()=>__OWB_3D__.ui().origin==='tex_bos');
  await input('ArrowDown');assert.equal((await ui()).origin,'lon_star');
  await activate(stage);
  await origin('lon_star');
  await el('#dial').focus();
  await input('ArrowLeft');await origin('tex_bos');
  await input('Enter');
  assert.equal((await ui()).origin,'tex_bos');
  assert.ok(!(await ui()).modal);
}
async function physical(){
  const r=await el('#dial').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+34,y);await page.mouse.up();
  await origin('alamo');
  const rad=r.width*.38;
  await page.mouse.move(x,y-rad);await page.mouse.down();
  for(let i=1;i<=3;i++){
    const theta=i*2*Math.PI/FACTIONS.length;
    await page.mouse.move(x+Math.sin(theta)*rad,y-Math.cos(theta)*rad);
  }
  await page.mouse.up();await origin('eden');
  await wheel('#dial',120);
  await page.waitForFunction(()=>__OWB_3D__.ui().preview==='houston');
  await input('Home');await origin('tex_bos');
  await input('ArrowLeft');await origin('feast');
  await input('ArrowRight');await origin('tex_bos');
  await input('End');await origin('feast');
  await input('Home');await origin('tex_bos');
  const stage=await el('.broadcast').boundingBox();
  const left=stage.x+stage.width*.69,lane=stage.y+stage.height*.5;
  await page.mouse.move(left,lane);await page.mouse.down();
  await page.mouse.move(left-Math.min(122,stage.width*.23),lane,{steps:3});await page.mouse.up();
  await origin('lon_star');await input('Home');await origin('tex_bos');
}
async function filter(){
  await act('nationList');
  await check('list');
  await el('#nation-search').fill('zzz unmapped');
  assert.equal(await el('[data-preview]').count(),0);
  await input('Escape');assert.equal(await el('#nation-search').inputValue(),'');
  await el('#nation-search').fill('torni');
  await input('Enter');await origin('alamo');
  await input('/');await el('#nation-search').fill('eden');
  await activate(el('[data-preview="eden"]'));await origin('eden');
  await check('garden');
  await act('tune:next');await origin('houston');
  await act('tune:prev');await origin('eden');
  await act('select:eden');
  assert.equal((await ui()).origin,'eden');
  await check('selected');
  await act('nations');await origin('eden');
  await input('Home');await act('select:tex_bos');
}
try{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>document.fonts.ready);
  for(const size of dimensions.split(',')){
    const [width,height]=size.split('x').map(Number);
    await page.setViewportSize({width,height});
    await check('cover');
    if(scope!=='short')await coverInput();
    await act('nations');await origin('tex_bos');
    await check('receiver');
    if(scope==='all'&&!report.assets.length)await visitAll();
    if(scope!=='short')await physical();
    await viewBands();
    await filter();
  }
  if(scope!=='short'){
    const route=async key=>page.evaluate(k=>new Promise(resolve=>{
      addEventListener('hashchange',()=>resolve(),{once:true});
      location.hash=k;
    }),key);
    await route('nations-eden');await origin('eden');
    await input('Escape');await route('nation-tex_bos');
    assert.equal((await ui()).origin,'tex_bos');
    await route('nations');await origin('tex_bos');
    await input('Escape');await route('nations-unknown');
    assert.ok(!(await ui()).modal);
    assert.equal(await page.evaluate(()=>window.__OWB_3D__.state()),null);
    report.shortcut=true;
    if(!touch)report.touch=await verifyFirefoxTouch();
  }
  assert.deepEqual([...errors,...warnings,...requests],[]);
  await writeFile(join(out,'receiver.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Passed',engine,report.checks.length,'views,',Object.keys(report.rigs).length,'rig checks');
}catch(e){
  await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});
  console.error(JSON.stringify({errors,warnings,requests}).slice(0,600));
  throw e;
}finally{await browser.close();await rm(dir,{recursive:true,force:true})}
