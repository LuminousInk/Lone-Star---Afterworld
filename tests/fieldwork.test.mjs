import test from 'node:test';
import assert from 'node:assert/strict';
import {validView} from '../src/render/views.mjs';
import {resolution} from '../src/render/resolution.mjs';

test('camera memory rejects malformed or unbounded persisted views',()=>{
  const frame={x:0,z:1,tilt:4.2,yaw:-.7,zoom:.11,rise:0,band:'tex_bos-1',sky:'Rad-storm',light:'moon',label:'Iron Spur'};
  assert(validView(frame));
  for(const patch of [{x:Infinity},{tilt:0},{yaw:NaN},{sky:'flood'},{zoom:.001},{light:null},{band:[]},{label:'x'.repeat(80)}])
    assert(!validView({...frame,...patch}));
  assert(!validView(null));
});
test('camera quality ignores isolated stalls, resists oscillation and resets on resize',()=>{
  const choose=resolution(false),base={width:960,height:720,mode:'auto',ratio:1,measure:true};
  const motion=()=>choose({...base,moving:true});
  for(const elapsed of [16,17,200,16,16,232])choose({...base,elapsed});
  assert.equal(motion(),1);
  for(const elapsed of [42,42,41,40,39,45])choose({...base,elapsed});
  assert.equal(motion(),.8);
  for(let i=0;i<18;i++)choose({...base,elapsed:27});
  assert.equal(motion(),.8);
  assert.equal(choose({...base,width:640,moving:true}),1);
});
