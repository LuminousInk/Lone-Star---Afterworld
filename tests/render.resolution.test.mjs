import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolution} from '../src/render/resolution.mjs';
const defaults={width:1366,height:768,ratio:2,elapsed:50,mode:'auto',moving:false,measure:true};
test('Slow hardware scales during movement and immediately restores the native view',()=>{
  const scale=resolution(false);
  for(let i=0;i<16;i++)assert.equal(scale(defaults),1.6);
  const moving=scale({...defaults,moving:true,measure:false});
  assert.ok(moving>0&&moving<1.6);
  assert.equal(scale(defaults),1.6);
  assert.equal(scale({...defaults,moving:true,mode:'full'}),1.6);
  for(let i=0;i<32;i++)scale({...defaults,elapsed:16.7});
  assert.equal(scale({...defaults,moving:true,measure:false}),1.6);
});
test('Menus and hidden tabs never trigger scaling just by waiting',()=>{
  const scale=resolution(false);
  for(let i=0;i<45;i++){
    scale({...defaults,elapsed:700,measure:false});
    scale({...defaults,elapsed:5000,measure:true});
  }
  assert.equal(scale({...defaults,moving:true,measure:false}),1.6);
});
test('Battery saver limits fill and software adapters retain full size at rest',()=>{
  for(const software of [true,false]){
    const scale=resolution(software);
    const saved=scale({...defaults,width:3400,height:1800,mode:'battery'});
    assert.ok(3400*1800*saved**2<=1048576.0001);
    assert.ok(scale({...defaults,mode:'battery',moving:true})<1);
  }
  const scale=resolution(true);
  assert.equal(scale(defaults),1);
  assert.equal(scale({...defaults,moving:true}),.5);
  assert.equal(scale({...defaults,moving:true,mode:'full'}),1);
  assert.equal(scale({...defaults,width:390,height:844,moving:true}),.7);
});
