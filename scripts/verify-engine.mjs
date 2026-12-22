/* global board */
import {REGION_IDS} from '../src/sim/canon_texas.mjs';
import {inline} from './bundle.mjs';
import {openBrowser,nonblank} from './browser.mjs';
import {assertRenderer} from './measure.mjs';
import {mkdir,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';

const temp=await mkdtemp(join(tmpdir(),'texas-engine-'));
const file=join(temp,'engine.html'),dir=process.argv[2]||'artifacts/phases/p4/';
await mkdir(dir,{recursive:true});
try{
  const code=await inline('scripts/engine-fixture.mjs');
  await writeFile(file,'<!doctype html><meta charset="utf-8"><title>Offline 3D test</title><style>body{margin:0;overflow:hidden}section{display:none}canvas{width:100vw;height:100vh}</style><canvas></canvas><section></section><script>'+code+'</script>');
  const {browser,page,errors,warnings,requests}=await openBrowser(file);
  const wait=f=>page.waitForFunction(f,undefined,{timeout:125000});
  const report={engine:browser.version(),transport:new URL(page.url()).protocol,frames:[],errors,warnings,requests};
  async function frame(name,capture=false){
    const stats=assertRenderer(await page.evaluate(()=>board.stats()));
    const record={name,...stats};
    if(capture){
      await page.evaluate(()=>board.ctrl.dim(true));
      const path=dir+name+'.png';
      await page.screenshot({path,timeout:125000});
      record.pixels=await nonblank(path);
      await page.evaluate(()=>board.ctrl.dim(false));
    }
    report.frames.push(record);
    console.log(name,stats.frames,stats.shaders,stats.triangles);
    return stats;
  }
  try{
    assert.equal(report.transport,'file:');
    await wait(()=>window.board?.stats().frames>=2);
    assert.deepEqual(await page.evaluate(()=>board.badAnchors),[]);
    const start=await frame('shrouded');
    assert.equal(start.models.objects,3);
    const target=await page.evaluate(()=>board.ctrl.screen('waco'));
    assert.equal(target.visible,true);
    await page.mouse.click(target.x,target.y);
    assert.deepEqual(await page.evaluate(()=>board.hits.at(-1)),{region:'waco',band:null});
    const startPos=await page.evaluate(()=>board.position('tex_bos-1'));
    await page.mouse.dblclick(startPos.x,startPos.y);
    assert.equal(await page.evaluate(()=>board.hits.at(-1)?.band),'tex_bos-1');
    await wait(()=>board.stats().camera.distance<.097);
    const close=await frame('iron-spur',true);
    assert.ok(close.models.closeups>=2);
    const lead=close.models.details.find(d=>d.id==='tex_bos-1');
    assert.ok(lead.fine&&!lead.stand&&lead.escorts===2);
    assert.ok(lead.scale<.00023&&lead.offset>=0&&lead.offset<.0001);
    assert.ok(close.triangles>start.triangles+70000);
    await page.evaluate(()=>{
      board.ctrl.cam.center('dallas',4.6,true);
      board.command({type:'Move',bandId:'tex_bos-1',targetRegionId:'waco'});
      board.day();
    });
    await wait(()=>board.position('tex_bos-1').y>board.ctrl.screen('dallas').y+64);
    const progress=await frame('march');
    assert.equal(progress.models.moving,1);assert.equal(progress.models.arcs,1);
    const current=await page.evaluate(()=>board.position('tex_bos-1'));
    await page.mouse.click(current.x,current.y);
    assert.equal(await page.evaluate(()=>board.hits.at(-1)?.band),'tex_bos-1');
    assert.deepEqual(await page.evaluate(()=>board.seen()),['dallas']);
    const blend=await page.evaluate(()=>{board.day();return board.stats().shroud});
    assert.equal(blend,0);await wait(()=>board.stats().shroud===1);
    assert.deepEqual(await page.evaluate(()=>board.seen()),['dallas','waco']);
    await page.evaluate(()=>board.command({type:'Convoy',bandId:'tex_bos-2',targetRegionId:'waco',item:'water',amount:10}));
    await wait(()=>board.stats().models.trucks===1);
    const convoy=await frame('convoy');
    assert.equal(convoy.models.arcs,1);
    assert.equal(convoy.models.vehicles[0].load,'water');
    assert.equal(convoy.models.vehicles[0].axles,3);
    const wheel=convoy.models.vehicles[0].rotation;
    await page.evaluate(()=>{board.day();board.ctrl.focusBand('tex_bos-2')});
    await wait(()=>board.stats().camera.distance<.614);
    await wait(()=>board.stats().models.vehicles[0]?.laneOffset<.001);
    const road=await frame('water-tanker',true);
    assert.ok(road.models.vehicles[0].clearance<.00004,'All six tires should touch the terrain');
    assert.ok(road.models.vehicles[0].laneOffset<.001,'The tanker should be centered on the mapped I-35E lane');
    assert.ok(Math.abs(road.models.vehicles[0].rotation-wheel)>1,'The tires must turn as the convoy travels');
    // The return journey has discharged the water and uses the dry bed.
    await page.evaluate(()=>{board.day();board.day()});
    await wait(()=>board.stats().models.vehicles[0]?.load==='supplies');
    await wait(()=>{
      const {x,y}=board.position('tex_bos-2');
      return Math.abs(x-683)<26&&Math.abs(y-384)<100;
    });
    await wait(()=>board.stats().models.vehicles[0]?.laneOffset<.001);
    const back=await frame('supply-return',true);
    assert.ok(back.models.vehicles[0].clearance<.00004);
    await page.evaluate(()=>board.init('eden',2.35));
    await wait(()=>board.stats().eden===0&&board.stats().models.closeups>=2);
    await frame('vault-of-eden',true);
    await page.evaluate(()=>board.stage());
    await wait(()=>board.stats().eden===4&&board.stats().shroud===1);
    await frame('restored-eden-fixture',true);
    report.raycasts=await page.evaluate(()=>board.hits);
    report.anchors=REGION_IDS.length;report.vision=[blend,1];
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert.deepEqual(warnings,[]);
    await writeFile(dir+'report.json',JSON.stringify(report,null,2)+'\n');
  }finally{await browser.close()}
}finally{await rm(temp,{recursive:true,force:true})}
