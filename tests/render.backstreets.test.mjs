import test from 'node:test';
import assert from 'node:assert/strict';
import {survey,curb} from '../src/render/backstreets.mjs';
import {footprints} from '../src/render/burndown.mjs';
const heading=footprints.dallas[1],cs=Math.cos(heading),sn=Math.sin(heading);
const district=()=>({id:'dallas',blocks:[[0,0],[.142,0],[0,.132],[.142,.132]].map(([x,z],i)=>({
  seed:123+i,theta:heading,x:x*cs+z*sn,z:z*cs-x*sn,kind:'shell',width:.086,depth:.067
}))});
const level=()=>0;
const yes=()=>true;
test('backstreets share parcel edges, stay outside buildings and stop at the surf',()=>{
  const d=district();
  const dry=(x,z)=>x<.11&&z<.12;
  const streets=survey([d],dry,level);
  assert.ok(streets.length>=4);
  assert.equal(new Set(streets.map(([a,b])=>a.map((k,i)=>((k+b[i])/2).toFixed(5)).join())).size,streets.length);
  for(const [[x,z],[u,v]] of streets)for(let i=0;i<=19;i++){
    const a=x+(u-x)*i/19,b=z+(v-z)*i/19;
    assert.ok(dry(a,b));
    for(const t of d.blocks){
      const dx=a-t.x,dz=b-t.z;
      assert.ok(Math.abs(dx*cs-dz*sn)>=t.width/2||Math.abs(dx*sn+dz*cs)>=t.depth/2);
    }
  }
  assert.deepEqual(survey([d],()=>false,level),[]);
  assert.deepEqual(d.walks,[]);
  assert.deepEqual(survey([d],yes,(x,z)=>x*5+z*5),[]);
});
test('pavement and debris are deterministic without campaign random streams',()=>{
  const d=district();const streets=survey([d],yes,level);
  const walks=d.walks;
  assert.ok(walks.length>0);
  assert.deepEqual(survey([d],yes,level),streets);
  assert.deepEqual(d.walks,walks);
  function run(){
    const pieces=[],emit=(...args)=>pieces.push(args);
    let seed=32;
    for(const w of walks)curb({bed:(x,z)=>x/5+z/4,rand:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),
      box:emit,post:emit,stone:emit,bar:emit},w.length);
    return pieces;
  }
  const pieces=run();
  assert.ok(pieces.length>=walks.length);
  assert.ok(pieces.flat(3).every(Number.isFinite));
  assert.deepEqual(run(),pieces);
});
