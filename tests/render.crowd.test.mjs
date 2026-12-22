import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {people} from '../src/render/figures/crowd.mjs';
import {equipmentStyle} from '../src/render/figures/kit.mjs';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';
const styles=FACTIONS.flatMap(id=>bandsOf(newGame(2077,id)).map(equipmentStyle));
const dispose=m=>{m.skeleton.dispose();m.geometry.dispose()};

test('Each distant biped uses one bounded skin, every triangle follows a joint',()=>{
  assert.equal(styles.filter(s=>s.bird).length,1); // Flock keeps its dedicated rig.
  for(const kit of styles.filter(s=>!s.bird)){
    const mesh=people([kit]),g=mesh.geometry,n=mesh.skeleton.bones.length;
    assert.ok(mesh.isSkinnedMesh&&n===(kit.armed?17:16));
    assert.ok(g.index.count/3<1800);
    const {position,skinWeight,skinIndex}=g.attributes,used=new Set();
    for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
    assert.equal(position.count,skinIndex.count);
    for(let i=0;i<position.count;i++){
      assert.equal(skinWeight.getX(i),1);
      const j=skinIndex.getX(i);
      assert.ok(j>0&&j<n);used.add(j);
    }
    assert.equal(used.size,n-1);
    dispose(mesh);
  }
});

for(const id of ['tex_bos','eden','austin'])for(const armed of [true,false]){
  test(id+' marker '+(armed?'with both hands on the rifle':'walking unarmed')+' stays planted and loops',()=>{
    const kit={...styles.find(x=>x.faction===id),armed};
    const mesh=people([kit]),weapon=mesh.getObjectByName('Weapon');
    const p=new T.Vector3(),q=new T.Vector3(),floor=[];
    const {position}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++)if(position.getY(i)<=.1)floor.push(i);
    assert.ok(floor.length>0);
    for(const [duration,w] of [[4,0],[1.2,1]]){
      let start,peak=0;
      for(let i=0;i<=48;i++){
        mesh.userData.pose(duration*i/48,w);
        mesh.updateMatrixWorld(true);
        let low=Infinity;
        for(const j of floor){
          p.fromBufferAttribute(position,j);
          mesh.applyBoneTransform(j,p);
          low=Math.min(low,p.y);
        }
        assert.ok(low>-.001&&low<.011,'Sole at '+low);
        if(armed)for(const [bone,x,y,z] of [['Wrist.R',-1,-7,-4],['Wrist.L',33,5,-4]]){
          mesh.getObjectByName(bone).getWorldPosition(p);
          q.set(x,y,z).applyMatrix4(weapon.matrixWorld);
          assert.ok(p.distanceTo(q)<.0001,'Grip at '+p.distanceTo(q));
        }
        const pose=mesh.skeleton.bones.flatMap(b=>b.matrixWorld.elements);
        start??=pose;
        const drift=Math.max(...pose.map((v,k)=>Math.abs(v-start[k])));
        peak=Math.max(peak,drift);
        if(i===48)assert.ok(drift<.00001,'Seam at '+drift);
      }
      assert.ok(peak>1,'Stationary rig');
    }
    dispose(mesh);
  });
}
test('A group of workers steers and moves independently inside one skin',()=>{
  const mesh=people(styles.slice(0,3).map(s=>({...s,worker:true,armed:false})));
  const [one,two,three]=mesh.userData.actors;
  one.root.position.set(12,0,220);two.root.position.set(-42,0,-210);three.root.position.set(20,1,0);
  two.root.rotation.y=1.7;two.pose(.1,1);
  mesh.updateMatrixWorld(true);
  const sample=()=>mesh.skeleton.bones.map(b=>b.matrixWorld.clone());
  const before=sample();
  one.pose(.7,1);mesh.updateMatrixWorld(true);
  const changed=sample().map((m,i)=>!m.equals(before[i]));
  assert.ok(changed.some(Boolean));
  for(const [i,b] of mesh.skeleton.bones.entries())if(!b.name.startsWith('0/'))assert.ok(!changed[i]);
  assert.equal(new Set(mesh.skeleton.bones.map(b=>b.name)).size,48);
  dispose(mesh);
});
