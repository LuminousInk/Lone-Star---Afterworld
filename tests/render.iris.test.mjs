import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import * as T from '../vendor/three.module.min.js';
import {cloth,hair,suede} from '../src/render/figures/atelier/forge.mjs';

const {outputFiles}=await build({entryPoints:['src/render/figures/atelier/index.mjs'],
  format:'esm',platform:'node',bundle:true,write:false,loader:{'.bin':'binary'}});
const {makeLook}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
const matches=(attr,i,finish)=>finish.every((x,j)=>Math.abs(attr.array[4*i+j]-x)<.0001);

// Inspect the actual front surface. A second layer of cloth inside the
// skull would pass a simple vertex count while leaving the eyes exposed.
function checkFace(mesh){
  const {color,finish,position}=mesh.geometry.attributes;
  const local=new T.Vector3(),ray=new T.Raycaster();
  const forward=new T.Vector3(0,0,-1).transformDirection(mesh.matrixWorld);
  for(const x of [-4,-2,0,2,4]){
    for(const y of [10,12,15,17,19,21,23]){
      ray.set(mesh.localToWorld(local.set(x,y,38)),forward);
      const [hit]=ray.intersectObject(mesh,false);
      assert.ok(hit,'opening in fabric at '+[x,y]);
      const i=hit.face.a,r=color.getX(i);
      assert.ok((matches(finish,i,cloth)||matches(finish,i,suede))&&r>.05&&r>color.getY(i)*3&&r>color.getZ(i)*3,
        'expected red fabric at '+[x,y]);
    }
  }
  for(let i=0;i<finish.count;i++){
    // Brows, lashes and the two eyes use the ordinary facial materials.
    // Only the relay uses the much brighter lamp finish.
    assert.ok(finish.getW(i)<1,'signal lamp bound to head');
    if(matches(finish,i,hair)){
      assert.ok(Math.abs(position.getX(i))<9&&Math.abs(position.getY(i)-12)<4&&
        position.getZ(i)>6&&color.getX(i)<.2,'hair outside the brow and lash region');
    }
  }
}

for(const fine of [false,true])test('Iris wears woven red cloth and carries the relay on her back at '+(fine?'studio':'map')+' detail',()=>{
  const model=makeLook('oracle',new T.MeshBasicMaterial({side:T.DoubleSide}),fine);
  const joint=name=>model.getObjectByName(name);
  const hood=joint('Scarlet hood and veil • shell'),relay=joint('Relay sphere and antenna • shell');
  const pack=joint('Signal pack'),head=joint('Head');
  assert.equal(hood.parent,head);
  assert.equal(relay.parent,pack);
  assert.equal(joint('Twin pressure tanks • shell').parent,pack);
  assert.equal(pack.parent,joint('Spine'));
  checkFace(hood);

  // Measure all sides of the ball in rest space, then compare the
  // nearest point of the moving head with its swept volume.
  const centre=new T.Vector3(0,192.34,-26.8).sub(new T.Vector3(...pack.userData.pivot));
  const {position,finish}=relay.geometry.attributes;
  const v=new T.Vector3(),box=new T.Box3();
  let lamps=0;
  for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).sub(centre);
    if(Math.abs(v.length()-10.68)<.02)box.expandByPoint(v);
    if(finish.getW(i)>1)lamps++;
  }
  assert.ok(lamps>100);
  assert.ok(box.getSize(v).toArray().every(n=>n>20),'relay must have a full lower as well as upper shell');
  const rest=pack.matrix.clone(),range=new T.Box3();
  const p=hood.geometry.attributes.position;
  let distance=Infinity;
  for(const [walk,seconds] of [[0,4],[1,1.2]])for(let i=0;i<=48;i++){
    model.userData.pose(seconds*i/48,walk);
    assert.ok(pack.matrix.equals(rest),'relay moved relative to the tanks or spine');
    const local=head.worldToLocal(pack.localToWorld(centre.clone()));
    range.expandByPoint(local);
    for(let j=0;j<p.count;j++)distance=Math.min(distance,v.fromBufferAttribute(p,j).distanceToSquared(local));
  }
  assert.ok(range.getSize(v).x>5,'turning the head must visibly change its angle to the relay');
  assert.ok(Math.sqrt(distance)>15,'insufficient space between hood and sphere');
});
