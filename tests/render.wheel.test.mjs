import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {Sculpt} from '../src/render/figures/sculpt.mjs';
import {EDEN_DOOR,vaultWheel,insignia} from '../src/render/vault-wheel.mjs';

test('Junction has two separate solid number castings, readable from the south',()=>{
  assert.equal(EDEN_DOOR,'25');
  const model=new Sculpt();
  insignia(model);
  const g=model.bake().geometry;
  const p=g.attributes.position,axis=g.attributes.normal;
  const wheel=new T.Mesh(g,new T.MeshBasicMaterial());
  const ray=new T.Raycaster();const mask=[];
  // Independently sample the raised face using vertical slices of a
  // front orthographic projection. Verify individual glyphs and their gap.
  for(let y=10;y>=-11;y-=5){
    let row='';
    for(let j of [-1,1]){
      for(let dx of [-6.72,0,6.72]){
        ray.set(new T.Vector3(j*10.584+dx,y,80),new T.Vector3(0,0,-1));
        row+=ray.intersectObject(wheel).length?'#':'.';
      }
      row+=' ';
    }
    mask.push(row.trim());
  }
  assert.ok(mask[0].includes('###'),mask.join('\n'));
  assert.equal(mask[1].at(-3),'#');
  assert.equal(mask.at(-1).slice(0,3),'###');
  for(let i=0;i<p.count;i++){
    assert.ok(Math.abs(p.getX(i))>1,'gap between digits');
    assert.ok(Math.hypot(p.getX(i),p.getY(i))<40,'keeps clear of the trim');
    assert.ok(Number.isFinite(axis.getZ(i)));
  }
  assert.ok(g.boundingBox.max.z-g.boundingBox.min.z>2);
  const ratio=(g.boundingBox.max.y-g.boundingBox.min.y)/200;
  assert.ok(ratio<.16&&ratio>.129,'numeral height compared with full wheel');
});

test('Wheel is a closed-looking gear with concentric lands and nine distinct teeth',()=>{
  for(let fine of [false,true]){
    const model=new Sculpt(fine);
    vaultWheel(model);
    const g=model.bake().geometry;
    assert.ok(g.index.count>(fine?105000:12000));
    for(const key of ['position','normal','finish','color'])
      assert.ok(g.attributes[key].array.every(Number.isFinite));
    const p=g.attributes.position,teeth=new Set();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i);
      if(Math.hypot(x,y)>96)teeth.add(Math.round(9*Math.atan2(x,y)/(Math.PI*2)));
    }
    assert.equal(teeth.size,9);
    assert.ok(g.boundingBox.max.z<28&&g.boundingBox.max.z>26);
  }
});

test('The red jungle changes pigment in place and preserves the gate at every stage',async()=>{
  const {build}=await import('esbuild');
  const {outputFiles}=await build({entryPoints:['src/render/foliage.mjs'],format:'esm',platform:'node',bundle:true,
    write:false,loader:{'.bin':'binary','.webp':'dataurl','.geojson':'json'}});
  const {edenCanopy}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
  let original=[],lastGreen=-1;
  for(let stage=0;stage<=4;stage++){
    const garden=edenCanopy(stage,{value:0});
    const [wood,near,far]=garden.children;
    assert.ok(garden.userData.trees>5);
    assert.ok(wood.geometry.attributes.position.array.every(Number.isFinite));
    garden.userData.updatePlace(0,new T.Vector3(),.6);
    assert.ok(near.visible&&!far.visible);
    let green=0;
    for(const [index,pile] of near.children.entries()){
      assert.ok(pile.instanceMatrix.array.every(Number.isFinite));
      if(!stage)original.push(pile.instanceMatrix.array);
      else assert.deepEqual(pile.instanceMatrix.array,original[index]);
      for(let i=0;i<pile.count;i++)if(pile.instanceColor.getY(i)>pile.instanceColor.getX(i))green++;
      pile.computeBoundingBox();
      assert.ok(!pile.boundingBox.isEmpty());
    }
    assert.ok(green>lastGreen);lastGreen=green;
    garden.userData.updatePlace(0,new T.Vector3(),11);
    assert.ok(!near.visible&&far.visible);
    assert.equal(near.children.length,far.children.length);
    assert.ok(far.children.every((spray,i)=>spray.count<near.children[i].count));
  }
});
