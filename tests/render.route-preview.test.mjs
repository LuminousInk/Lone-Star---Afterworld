import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import * as T from '../vendor/three.module.min.js';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {newGame} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {firstSurvey} from '../src/ui/first-orders.mjs';
import {previewPath} from '../src/render/preview-path.mjs';
import {clearBoard,orderFrame} from '../src/render/order-frame.mjs';
import {issue} from '../src/sim/commands.mjs';

function setup(id){
  const s=newGame(2077,id),b=bandsOf(s)[0],ui={band:b.id,region:firstSurvey(s,b)};
  return {s,b,ui};
}
test('the preview is a read-only copy of the actual first route at every start',()=>{
  for(const id of FACTIONS){
    const {s,b,ui}=setup(id),hash=stateHash(s);
    const road=previewPath(s,ui);
    assert.equal(road.length,2);
    assert.equal(road.at(-1),ui.region);
    assert.deepEqual(previewPath(s,{...ui,photo:true}),[]);
    assert.deepEqual(previewPath(s,{...ui,region:b.regionId}),[]);
    assert.deepEqual(previewPath(s,{...ui,region:'nowhere'}),[]);
    assert.equal(stateHash(s),hash);
    assert.ok(issue(s,{type:'Move',bandId:b.id,targetRegionId:ui.region}).ok);
    assert.deepEqual(road,[b.regionId,...b.order.route]);
    assert.deepEqual(previewPath(s,ui),[]);
  }
});
test('a route preview cannot give away roads on the other side of Texas',()=>{
  const {s,b,ui}=setup('tex_bos');
  assert.deepEqual(previewPath(s,{...ui,region:'stockton'}),[]);
  assert.deepEqual(previewPath(s,{...ui,band:s.bands.find(z=>z.factionId!==b.factionId).id}),[]);
});
test('the destination stays in the clear window on rotated and upright screens',async()=>{
  const {outputFiles}=await build({entryPoints:['src/render/geo.mjs'],bundle:true,format:'esm',write:false,
    loader:{'.geojson':'json','.bin':'binary'}});
  const {ground,centers}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
  const point=(id,h)=>{
    const [x,z]=centers[id];return new T.Vector3(x,ground(x,z)+h,z);
  };
  const views=[
    [320,568,{left:0,top:269,right:320},62,460],
    [390,844,{left:0,top:530,right:390},62,724],
    [568,320,{left:213,top:0,right:568},56,216],
    [844,390,{left:489,top:0,right:844},56,280],
    [768,1024,{left:125,top:640,right:465},65,904],
    [1024,768,{left:161,top:411,right:501},65,650]
  ];
  for(const id of FACTIONS){
    const {ui,b}=setup(id),from=point(b.regionId,.26),to=point(ui.region,.105);
    for(const [width,height,drawer,top,bottom] of views){
      const box=clearBoard(width,height,drawer,top,bottom);
      for(const yaw of [0,.91,2.7,-1.61]){
        const shot=orderFrame({width,height,box,yaw,fov:36,ground,from,to});
        const label=[id,width,height,yaw].join(' ');
        assert.ok(shot,label);
        const {x,z,distance:d,tilt}=shot,angle=tilt*Math.PI/180;
        const camera=new T.PerspectiveCamera(36,width/height,.035,80);
        const at=new T.Vector3(x,ground(x,z)*Math.min(1,6/d),z);
        camera.position.set(Math.cos(angle)*Math.sin(yaw),Math.sin(angle),Math.cos(angle)*Math.cos(yaw)).multiplyScalar(d).add(at);
        camera.lookAt(at);camera.updateMatrixWorld();
        const ndc=to.clone().project(camera);
        const px=width*.5*(1+ndc.x),py=height*.5*(1-ndc.y);
        assert.ok(px>box.left+49&&px<box.right-49&&py>box.top+23&&py<box.bottom-23,label);
      }
    }
  }
});
