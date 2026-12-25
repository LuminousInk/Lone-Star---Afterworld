import test from 'node:test';
import assert from 'node:assert/strict';
import {damagedRoutes,routeKey,spalling,weatherField} from '../src/render/fractures.mjs';

test('spalling is deterministic and leaves all three ground noise channels intact',()=>{
  const n=512;
  const src=Uint8Array.from({length:4*n*n},(_,i)=>(i*517+i%107)%256);
  const result=spalling(src.slice(),n);
  assert.deepEqual(result,spalling(src.slice(),n));
  let deep=0,raised=0;
  for(let i=3;i<result.length;i+=4){
    for(let j=1;j<=3;j++)if(result[i-j]!==src[i-j])assert.fail('old terrain channel changed');
    if(result[i]<91)deep++;if(result[i]>160)raised++;
  }
  assert.ok(deep>2800&&deep<.39*n*n&&raised>2300,[deep,raised]);
});
test('the same pothole plan is shared by both directions without any settlement overlap',()=>{
  const a=[2.787,-1.697],b=[2.451,-.45],free=(x,y)=>y<-.97;
  const cuts=damagedRoutes([[a,b],[b,a],[[0,0],[.2,.12]]],free);
  assert.deepEqual(cuts,damagedRoutes([[b,a]],free));
  assert.equal(cuts.size,1);
  const holes=cuts.get(routeKey(a,b));
  assert.ok(holes.length>=2);
  for(const {x,z,r} of holes){
    assert.ok(free(x,z)&&r>.011&&r<.042);
    assert.ok(Math.abs((x-a[0])*(b[1]-a[1])-(z-a[1])*(b[0]-a[0]))/Math.hypot(a[0]-b[0],a[1]-b[1])<.05);
  }
});
test('scorch stamps are order-independent and do not touch IDs or either political border channel',()=>{
  const n=112;
  const raw=Uint8Array.from({length:n*n*4},(_,i)=>i%4===3?0:i%255);
  const stamps=[{x:.01,z:.04,r:.16},{x:0,z:.06,r:.08,depth:.2},{x:-.5,z:-.5,r:.1},{x:1.6,z:1.3,r:.1}];
  const mark=a=>{const f=raw.slice();weatherField(f,n,1,a);return f};
  const result=mark(stamps);
  assert.deepEqual(result,mark(stamps.reverse()));
  assert.equal(result[3],255);
  assert.equal(result[4*(n*56+56)+3],255);
  assert.equal(result.at(-1),0);
  for(let i=0;i<result.length;i++)if(i%4!==3&&result[i]!==raw[i])assert.fail('political channel changed');
});
