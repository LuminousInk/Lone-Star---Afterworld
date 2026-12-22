import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {bakeFigureShadow} from '../src/render/figures/occlusion.mjs';

function sheet(parent,span,y,steps=8){
  const g=new T.PlaneGeometry(span,span,steps,steps).rotateX(-Math.PI/2);
  g.setAttribute('finish',new T.BufferAttribute(new Float32Array(g.attributes.position.count*4),4));
  const m=new T.Mesh(g);m.position.y=y;parent.add(m);
  return g;
}
test('open sky leaves a level piece of plate unshadowed',()=>{
  const body=new T.Group(),plate=sheet(body,33,0);
  bakeFigureShadow(body);
  assert.ok(plate.attributes.cavity.array.every(x=>x===0));
  assert.equal(plate.attributes.cavity.count,plate.attributes.position.count);
});
test('a nearby cover shades the centre without darkening the uncovered edges',()=>{
  const body=new T.Group(),parent=new T.Bone(),plate=sheet(body,60,0);
  parent.position.y=1;body.add(parent);sheet(parent,26,1);
  const triangles=plate.index.array.slice(),before=plate.attributes.position.array.slice();
  bakeFigureShadow(body);
  const first=plate.attributes.cavity;
  assert.ok(first.getX(40)>.92);
  assert.ok(first.getX(0)<.2);
  assert.deepEqual(plate.attributes.position.array,before);assert.deepEqual(plate.index.array,triangles);
  body.position.set(12,22,-80);bakeFigureShadow(body);
  assert.equal(first,plate.attributes.cavity);
});
test('a distant object does not leave a strong contact shadow',()=>{
  const body=new T.Group(),plate=sheet(body,60,0);
  sheet(body,80,88);
  bakeFigureShadow(body);
  assert.ok(plate.attributes.cavity.getX(40)<.21);
});

import {illumination,packedLayout,unpackShadows} from '../src/render/figures/shadow-cache.mjs';
test('compressed shadow pairs keep the final odd vertex, reject truncated or excessive runs',()=>{
  assert.deepEqual([...unpackShadows([0,0x1f,128,0x2a],7)],[17,255,34,170,34,170,34]);
  assert.throws(()=>unpackShadows([0],1),/Invalid shadow run/);
  assert.throws(()=>unpackShadows([1,0x77,0xab],6),/Incomplete/);
  assert.throws(()=>unpackShadows([240,0xab],8),/Invalid/);
});
test('fixed designs bind the stored map only to the corresponding sculpt',()=>{
  const body=new T.Group(),g=sheet(body,15,0,2),[n,key]=packedLayout([g]);
  const raw=new Uint8Array(22),header=new DataView(raw.buffer);
  raw.set([1,65]);header.setUint32(2,n,true);header.setUint32(6,key,true);
  header.setUint32(10,2,true);raw.set([130,0x88],14);
  const fit=illumination(raw.subarray(0,16));
  fit(body,{look:'A'});
  assert.equal(body.userData.visibility,'baked');
  assert.equal(g.attributes.cavity.normalized,true);
  assert.deepEqual([...g.attributes.cavity.array],Array(9).fill(136));
  const changed=new T.Group();sheet(changed,10,0,2);
  fit(changed,{look:'A'});
  assert.equal(changed.userData.visibility,'computed');
});
test('changing field gear uses a bounded cache with independent GPU attributes',()=>{
  const fit=illumination(new Uint8Array());
  function band(key){
    const body=new T.Group(),plate=sheet(body,25,0,4);
    fit(body,{key});
    return [body.userData.visibility,plate.attributes.cavity];
  }
  const [a,first]=band('scout'),[b,again]=band('scout');
  assert.equal(a,'computed');assert.equal(b,'cached');
  assert.notEqual(first,again);assert.equal(first.array,again.array);
  for(let i=1;i<=12;i++)assert.equal(band(i)[0],'computed');
  assert.equal(band('scout')[0],'computed');
});
