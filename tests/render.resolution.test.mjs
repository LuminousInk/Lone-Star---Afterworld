import {test} from 'node:test';
import assert from 'node:assert/strict';
import {graphicsDevice,displayRatio,resolution,surfaceSamples} from '../src/render/resolution.mjs';
const defaults={width:1366,height:768,ratio:2,elapsed:50,mode:'auto',moving:false,measure:true};
test('use the standard renderer, and probe the optional extension only for the WebKit generic name',()=>{
  const gl={RENDERER:0,getParameter:key=>key===0?'llvmpipe (LLVM)':'ANGLE SwiftShader',
    getExtension:()=>assert.fail('unnecessary extension')};
  assert.deepEqual(graphicsDevice(gl),{adapter:'llvmpipe (LLVM)',software:true});
  const angle={...gl,getParameter:key=>key===0?'WebKit WebGL':gl.getParameter(key),
    getExtension:key=>key==='WEBGL_debug_renderer_info'?{UNMASKED_RENDERER_WEBGL:1}:null};
  assert.deepEqual(graphicsDevice(angle),{adapter:'ANGLE SwiftShader',software:true});
  assert.deepEqual(graphicsDevice({...angle,getExtension:()=>null}),{adapter:'WebKit WebGL',software:false});
  assert.deepEqual(graphicsDevice({...gl,getParameter:()=>null}),{adapter:'unknown',software:false});
});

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
test('the presentation resolution stays fixed throughout the camera move',()=>{
  for(const software of [false,true])for(const mode of ['auto','full','battery']){
    const scale=resolution(software),view={...defaults,mode};
    const display=displayRatio(view,software);
    for(let i=0;i<14;i++)assert.equal(scale(view),display);
    const motion={...view,moving:true};
    assert.equal(displayRatio(motion,software),display);
    if(mode==='full')assert.equal(scale(motion),display);
    else assert.ok(scale(motion)<display);
    assert.equal(scale(view),display);
  }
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

test('sample count follows the hardware limit, screen budget and player preference',()=>{
  const a={width:1366,height:768,native:1,mode:'auto',limit:4,software:true};
  assert.equal(surfaceSamples(a),0);
  assert.equal(surfaceSamples({...a,mode:'full'}),4);
  assert.equal(surfaceSamples({...a,software:false}),4);
  assert.equal(surfaceSamples({...a,mode:'full',limit:2}),2);
  assert.equal(surfaceSamples({...a,mode:'full',limit:0}),0);
  assert.equal(surfaceSamples({...a,mode:'full',native:1.6}),0);
  assert.equal(surfaceSamples({...a,mode:'full',width:1920,height:1080}),4);
  assert.equal(surfaceSamples({...a,mode:'battery',software:false}),0);
});
