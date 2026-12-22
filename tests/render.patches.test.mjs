import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {clipGrid} from '../src/render/patches.mjs';

const n=60;
function surface(holes=false){
  const geometry=new T.PlaneGeometry(12,12,n,n).rotateX(-Math.PI/2);
  const p=geometry.getAttribute('position');
  for(let i=0;i<p.count;i++)p.setY(i,.3*Math.cos(p.getX(i)*1.5)*Math.sin(p.getZ(i)));
  if(holes)geometry.setIndex([...geometry.index.array].filter((_,i)=>Math.floor(i/3)%7));
  geometry.computeVertexNormals();
  return geometry;
}

function camera(x,y,z,look){
  const c=new T.PerspectiveCamera(36,16/9,.003,80);
  c.position.set(x,y,z);
  c.lookAt(...look);
  c.updateMatrixWorld();
  return c;
}
test('Draw range always keeps every triangle touching the frustum, in exact source order',()=>{
  const g=surface(true),clip=clipGrid(g,n,.13,5),p=g.getAttribute('position');
  const all=[...g.index.array];
  const at=(i,y)=>new T.Vector3().fromBufferAttribute(p,i).add(new T.Vector3(0,y,0));
  const keys=[];
  for(let i=0;i<all.length;i+=3)keys.push(all.slice(i,i+3).join(','));
  for(const [c,y] of [
    [camera(0,2,3,[1,0,-3]),0],
    [camera(3,.02,-1,[2,.08,-1]),0],
    [camera(2,.4,0,[0,-1.8,0]),-2.04],
    [camera(-5,.01,3,[-5,.02,4]),0],
    [camera(-5,2,-4,[-4,0,-5]),-.629]
  ]){
    clip(c,y);
    const {count}=g.drawRange;
    assert.ok(count<all.length*.82);
    const current=new Set();
    for(let i=0;i<count;i+=3)current.add(g.index.array.slice(i,i+3).join(','));
    assert.deepEqual(keys.filter(k=>current.has(k)),[...current]);
    const view=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
    for(let i=0;i<all.length;i+=3){
      if(current.has(keys[i/3]))continue;
      const corners=[];
      for(let j=i;j<i+3;j++)corners.push(at(all[j],y),at(all[j],y+.13));
      assert.ok(!view.intersectsBox(new T.Box3().setFromPoints(corners)));
    }
  }
  clip(camera(0,28,.01,[0,0,0]));
  assert.equal(g.drawRange.count,all.length);
  assert.deepEqual([...g.index.array],all);
});
test('Raycasting the visible board remains exact and still cameras avoid GPU uploads',()=>{
  const g=surface(),mesh=new T.Mesh(g),clip=clipGrid(g,n,0,6);
  const whole=new T.Mesh(g.clone());
  const rc=new T.Raycaster(),p=new T.Vector2();
  const c=camera(.65,2,1,[.3,0,-.1]);
  clip(c);
  assert.ok(g.drawRange.count<.16*g.index.array.length);
  const v=g.index.version;
  clip(c);clip(c);
  assert.equal(g.index.version,v);
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
    rc.setFromCamera(p.set(i/5,j/5),c);
    const a=rc.intersectObject(mesh)[0],b=rc.intersectObject(whole)[0];
    assert.ok(a&&b);
    assert.equal(a.distance,b.distance);
    assert.deepEqual(a.point,b.point);
  }
  clip(camera(0,2,0,[0,8,0]));
  assert.equal(g.drawRange.count,0);
  clip(c);
  assert.ok(g.drawRange.count>0);
  assert.ok(g.index.version>v);
});
