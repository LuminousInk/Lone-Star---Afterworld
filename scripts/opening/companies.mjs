// Exercise every pair in the real WebGL viewer. Hide only the artwork
// behind the canvas for the transparent PNGs used to measure silhouettes.
import {copyFile,mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {PNG} from 'pngjs';
import {openBrowser} from '../browser.mjs';
import {liveRig} from './audit.mjs';
import {FACTIONS,ORIGINS} from '../../src/sim/canon_texas.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {bandsOf} from '../../src/sim/world.mjs';
import {equipmentStyle} from '../../src/render/figures/kit.mjs';

const [source='dist/owb-texas-3d.html',out='.work/live-pairs',count='39']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'Texas company ')),file=join(dir,'Dawn.html');
const hash=b=>createHash('sha256').update(b).digest('hex');
await mkdir(out,{recursive:true});await copyFile(source,file);
const {browser,page,errors,warnings,requests}=await openBrowser(file,{look:'nations'});
const result={game:hash(await readFile(file)),engine:'chromium',browser:browser.version(),
  errors,warnings,requests,positions:[]};
const ui=()=>page.evaluate(()=>__OWB_3D__.ui());
const locate=s=>page.locator(s);
const canvas=locate('.muster-studio canvas');
const profile=`html,body{background:transparent!important}
  body *{visibility:hidden!important}
  .muster-studio .figure-stage canvas{visibility:visible!important;opacity:1!important}`;
function detail(bytes){
  const {data,width,height}=PNG.sync.read(bytes);
  const half=Math.floor(width/2);
  const views=[0,1].map(i=>{
    let pixels=0,north=height,south=0,west=width,east=0;
    const tones=new Set();
    // Exclude both pedestals and their shadows from the silhouette check.
    for(let y=0;y<height*.76;y++)for(let x=i*half;x<(i+1)*half;x++){
      const k=4*(x+y*width);
      if(data[k+3]<175)continue;
      pixels++;
      north=Math.min(north,y);south=Math.max(south,y);
      west=Math.min(west,x);east=Math.max(east,x);
      tones.add(((data[k]>>3)<<10)|((data[k+1]>>3)<<5)|(data[k+2]>>3));
    }
    return {pixels,tones:tones.size,north,south,west,east};
  });
  for(const v of views){
    assert.ok(v.pixels>width*height*.012&&v.tones>150,JSON.stringify(v));
    assert.ok(v.south-v.north>height*.33&&v.north>1,JSON.stringify(v));
    assert.ok(v.west>1&&v.east<width-2,JSON.stringify(v));
  }
  return {width,height,views};
}
try{
  page.setDefaultTimeout(110000);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>document.fonts.ready);
  await locate('[data-do="muster:open"]').click();
  await locate('#dial').focus();
  const active=await canvas.elementHandle();
  for(const [i,id] of FACTIONS.slice(0,Number(count)).entries()){
    if(i)await page.keyboard.press('ArrowRight');
    const labels=bandsOf(newGame(2077,id));
    const expected=labels.map(b=>equipmentStyle(b).key);
    await page.waitForFunction(([main,other,n])=>{
      const f=__OWB_3D__.figure();
      return f?.displayed===2&&f.zoom===0&&f.frames>n&&f.model===main&&f.companion===other;
    },[...expected,result.positions.at(-1)?.frame||0]);
    await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
    const state=await ui();
    assert.equal(state.preview,id);assert.ok(state.muster);
    assert.equal(await locate('.muster-title h3').textContent(),ORIGINS[id].name);
    assert.deepEqual(await locate('.muster-tabs button').allTextContents(),labels.map(b=>b.name));
    assert.equal(await locate('#dial').getAttribute('aria-valuenow'),String(i+1));
    assert.equal(await active.evaluate(c=>c===document.querySelector('.muster-studio canvas')),true);
    const pixels=await canvas.screenshot({animations:'disabled',scale:'css',omitBackground:true,style:profile});
    await writeFile(join(out,id+'.png'),pixels);
    const shot=detail(pixels);
    const f=await page.evaluate(()=>__OWB_3D__.figure());
    assert.deepEqual({bones:f.motion.bones,skins:f.motion.skins},liveRig(labels));
    assert.ok(f.programsOK&&f.webgl2&&f.triangles>10000&&!f.motion.running,JSON.stringify(f));
    assert.equal(f.glError,0);
    assert.equal(f.displayed,2);
    result.positions.push({id,keys:expected,frame:f.frames,triangles:f.triangles,bones:f.motion.bones,skins:f.motion.skins,
      sha256:hash(pixels),...shot});
    console.log(i+1,id,f.triangles,'triangles',shot.views.map(v=>v.pixels));
    assert.equal(await page.evaluate(()=>__OWB_3D__.state()),null);
  }
  assert.equal(result.positions.length,Number(count));
  assert.equal(new Set(result.positions.map(p=>p.sha256)).size,result.positions.length);
  if(result.positions.length===FACTIONS.length){
    await page.keyboard.press('ArrowRight');
    assert.equal((await ui()).preview,'tex_bos');
    await page.waitForFunction(()=>__OWB_3D__.figure().model.startsWith('tex_bos/'));
  }
  assert.deepEqual([...errors,...warnings,...requests],[]);
  await writeFile(join(out,'pairs.json'),JSON.stringify(result,null,2)+'\n');
}finally{
  await browser.close();await rm(dir,{force:true,recursive:true});
}
