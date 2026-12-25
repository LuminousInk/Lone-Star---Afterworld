import test from 'node:test';
import assert from 'node:assert/strict';
import {footprints,planRuins,holdsFoundation} from '../src/render/burndown.mjs';
import {REGIONS} from '../src/sim/canon_texas.mjs';
const centers=Object.fromEntries(Object.keys(footprints).map(id=>[id,[(REGIONS[id].lon+100)*.86,31.1-REGIONS[id].lat]]));
const grade=(x,z)=>.5+.08*x+.016*z;
const free=(x,z,r)=>x-r>1;
test('the old streets respect reserved ground and leave the southern gate open',()=>{
  const plan=planRuins(centers,free,grade);
  for(const district of plan.districts){
    const {x,z,blocks}=district;
    for(const b of blocks){
      assert.ok(b.x>1);
      assert.ok(Math.abs(b.z-z)>.2||Math.abs(b.x-x)>.085);
      assert.ok(b.floors>=1&&b.floors<=footprints[district.id][3]);
      assert.ok(plan.occupied(b.x,b.z));
      assert.equal(b.base,grade(b.x,b.z));
    }
  }
  assert.ok(!plan.occupied(-5,-5,.01));
  assert.deepEqual(planRuins(centers,()=>false,grade).stamps,[]);
});
test('city footprints survive reconstruction without any ownership or random state',()=>{
  const a=planRuins(centers,free,grade),b=planRuins(centers,free,grade);
  assert.deepEqual(a.districts,b.districts);
  assert.deepEqual(a.stamps,b.stamps);
  const blocks=a.districts.flatMap(d=>d.blocks);
  assert.equal(a.stamps.length,blocks.length);
  assert.ok(blocks.length>100);
  for(const kind of ['shop','shell','frame','mill','hotel','lot','home'])assert.ok(blocks.some(b=>b.kind===kind));
});

test('the entire foundation fits, including the corners of rotated coastal lots',()=>{
  const plot={width:.064,depth:.084,x:0,z:0,theta:Math.PI*.25};
  assert.ok(holdsFoundation({...plot,theta:0},(x,z)=>x<.05));
  assert.ok(!holdsFoundation(plot,(x,z)=>x<.05));
  assert.ok(!holdsFoundation({...plot,theta:0},(x,z)=>x<.021||Math.abs(z)>.017));
  const dry=(x,z)=>Math.sin(28*x+z)<.42||z<.45;
  const {districts,stamps}=planRuins(centers,free,grade,dry);
  const survivors=districts.flatMap(d=>d.blocks);
  assert.ok(survivors.length>40);
  assert.ok(survivors.length<planRuins(centers,free,grade).stamps.length);
  assert.ok(survivors.every(b=>holdsFoundation(b,dry)));
  assert.equal(stamps.length,survivors.length);
});
