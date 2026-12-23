import {test} from 'node:test';
import assert from 'node:assert/strict';
import {perimeter,detour,forward,stopOutside} from '../src/render/footpath.mjs';

const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
test('The last leg from Dallas clears both sides of the Waco rail yard',()=>{
  const start={x:2.6022,z:-1.01115},end={x:2.27834976,z:-.24764414};
  const yard={x:2.451,z:-.45,r:perimeter('ruin',1)};
  const route=detour(start,end,[yard]);
  assert.ok(route&&route.total<1.05&&route.total>gap(start,end));
  assert.ok(route.path.length>4);
  for(const fps of [6,24,60,144]){
    const p={...start},walk={...route};
    for(let i=0;i<fps*4;i++){
      forward(p,walk,Math.exp(-3.15/fps));
      assert.ok(gap(p,yard)>=yard.r-1e-6);
    }
    assert.ok(gap(p,end)<.00001);
  }
});
test('Roadside stopping points clear adjacent work yards without disturbing open stretches',()=>{
  const a={x:0,z:0,r:perimeter('settlement',.89)};
  const b={x:.34,z:0,r:perimeter('field',1)};
  const walls=[a,b];
  const p=stopOutside({x:.23,z:0},walls);
  for(const block of walls)assert.ok(gap(p,block)>block.r);
  const left={x:-.5,z:.5},right={x:.5,z:.5};
  assert.equal(stopOutside(left,walls),left);
  assert.equal(detour(left,right,walls),null);
  const cross=detour({x:-.44,z:0},{x:.61,z:.02},walls);
  assert.ok(cross);assert.ok(cross.total<1.55);
  const p2={};
  for(let j=0;j<210;j++){
    forward(p2,cross,.99);
    for(const block of walls)assert.ok(gap(p2,block)>=block.r-1e-6);
  }
});
