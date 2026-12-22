import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Group} from '../vendor/three.module.min.js';
import {cameraRange,escortVisibility,orient} from '../src/render/approach.mjs';

test('a foreground escort clears the sight line smoothly and only in front',()=>{
  for(let i=0;i<16;i++){
    const theta=i*Math.PI/8,sight=new Vector3(Math.sin(theta),0,Math.cos(theta));
    const line=(along,side)=>escortVisibility(sight,
      along*sight.x+side*sight.z,0,along*sight.z-side*sight.x);
    assert.equal(line(-.05,0),1);
    assert.equal(line(.05,0),0);
    assert.equal(line(.05,.04),1);
    let previous=0;
    for(let k=0;k<=64;k++){
      const opacity=line(.05,k/1600);
      assert.ok(opacity>=previous&&opacity-previous<.05);
      previous=opacity;
    }
  }
});
test('the close camera sees a smooth turn at the end of a leg',()=>{
  const root=new Group(),model=new Group();
  model.userData.style={};root.rotation.y=-.62;root.add(model);
  orient(model,.1,2.962,1);
  let last=model.quaternion.clone(),total=0;
  for(let f=1;f<=48;f++){
    orient(model,.1,2.962,1-f/48);
    const angle=last.angleTo(model.quaternion);
    assert.ok(angle<.066);total+=angle;last.copy(model.quaternion);
  }
  assert.ok(total>.2&&total<=Math.PI);
  orient(model,2,2.962,0);
  assert.ok(Math.abs(model.rotation.y)<1e-8);
});
test('scale adjusts to the carrier and a narrow screen',()=>{
  const escort={userData:{survivor:{look:'rose'}}},cargo={userData:{axles:[1,2,3]}};
  assert.ok(cameraRange(escort,.46)>cameraRange(escort,1.7));
  assert.ok(cameraRange(cargo,.46)>cameraRange(cargo,1.7));
  assert.ok(cameraRange(cargo,1.7)>cameraRange(escort,1.7));
});
