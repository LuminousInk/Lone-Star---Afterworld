import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {heightSampler,suspend} from '../src/render/suspension.mjs';

function haul(scale=1){
  const body=new T.Group();
  body.scale.setScalar(scale);
  body.userData.axles=[-.081,-.028,.075].map(z=>{
    const wheels=new T.Group();wheels.position.set(0,.024,z);body.add(wheels);return wheels;
  });
  return body;
}
function measuredGap(g,ground){
  g.updateMatrixWorld();
  let worst=0;
  for(const axle of g.userData.axles)for(const x of [-.045,.045]){
    const p=new T.Vector3(x,0,0).applyMatrix4(axle.matrixWorld);
    worst=Math.max(worst,Math.abs(p.y-.024*g.scale.x-ground(p.x,p.z)));
  }
  return worst;
}

test('Ground interpolation matches both triangles at the diagonal and edges',()=>{
  const mesh=heightSampler(2,1,(x,z)=>x+z>1?1:0);
  assert.equal(mesh(0,0),0);
  assert.equal(mesh(-.5,.5),0);
  assert.equal(mesh(.5,.5),.5);
  assert.ok(mesh(1,1)>.9999);
  assert.equal(mesh(0,-10),0);
});

test('All six tire contact points follow a triangulated hill at different scales and headings',()=>{
  const ground=heightSampler(11.4,176,(x,z)=>.5+.043*Math.sin(x*3+z)*Math.cos(z*4-x));
  const trucks=[haul(),haul(.76)];
  for(let i=0;i<240;i++){
    const g=trucks[i%2];
    g.position.set(Math.sin(i)*4,0,Math.cos(i)*3);g.rotation.y=i*.042;
    const clearance=suspend(g,ground,.08,.04);
    const gap=measuredGap(g,ground);
    assert.ok(Math.abs(gap-clearance)<1e-7);
    assert.ok(gap<.000011);
  }
});

test('Stationary rigs do not drift or spin, and resetting a journey reverses its wheel turns',()=>{
  const surface=(x,z)=>.12+z*.05-x*.11,g=haul();
  const pose=()=>JSON.stringify([g.position,g.rotation,...g.userData.axles.flatMap(w=>[w.position,w.rotation])]);
  suspend(g,surface,0,0);
  const original=pose();
  for(let j=0;j<24;j++)suspend(g,surface,0,0);
  assert.equal(pose(),original);
  suspend(g,surface,0,.12);
  for(const axle of g.userData.axles)assert.equal(axle.rotation.x,5);
  suspend(g,surface,0,-.12);
  assert.equal(pose(),original);
});
