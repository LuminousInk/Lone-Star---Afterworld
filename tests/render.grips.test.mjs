import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {arms} from '../src/render/figures/arms.mjs';
import {carry} from '../src/render/figures/carry.mjs';
import {Sculpt} from '../src/render/figures/sculpt.mjs';
import {Forge} from '../src/render/figures/atelier/forge.mjs';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {equipmentStyle} from '../src/render/figures/kit.mjs';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';

const point=new T.Vector3(),goal=new T.Vector3();
// Exercise every suit that can appear in the opening, plus the two
// lighter silhouettes. Use the same metalwork builder as survivor().
const suits=FACTIONS.flatMap(id=>bandsOf(newGame(2077,id))).filter(b=>equipmentStyle(b).heavy);
assert.equal(suits.length,8);
const light=['eden','austin'].map(id=>bandsOf(newGame(2077,id))[0]);
for(const band of [...suits,...light])for(const armed of [true,false]){
  const id=band.id;
  test(id+(armed?' · both gloves track the weapon throughout each loop':' · hands swing in opposition without a weapon'),()=>{
    const kit=equipmentStyle(band);
    kit.armed=armed;
    const Tool=kit.heavy?Forge:Sculpt;
    const mesh=new Tool(false),ranges=arms(mesh,kit);
    const shell=carry(mesh.bake(new T.MeshBasicMaterial()),ranges,kit,()=>{});
    const {skinIndex,skinWeight}=shell.geometry.attributes;
    const used=new Set();
    for(let i=0;i<skinIndex.count;i++){
      assert.equal(skinWeight.getX(i),1);
      const j=skinIndex.getX(i);
      assert.ok(j>0&&j<shell.skeleton.bones.length);
      used.add(j);
    }
    assert.equal(used.size,armed?7:6);
    const weapon=shell.getObjectByName('Weapon');
    const wrists=['Wrist.R','Wrist.L'].map(name=>shell.getObjectByName(name));
    const grips=ranges.sides.map(({wrist})=>new T.Vector3(...wrist).sub(new T.Vector3(...ranges.origin)));
    const relative=new T.Matrix4();
    for(const [duration,w] of [[4,0],[1.2,1]]){
      const frames=[];
      for(let i=0;i<=96;i++){
        shell.userData.move(duration*i/96,w);shell.updateMatrixWorld(true);
        const sample=[];
        for(const [j,hand] of wrists.entries()){
          hand.getWorldPosition(point);sample.push(...point.toArray());
          if(armed){
            goal.copy(grips[j]).applyMatrix4(weapon.matrixWorld);
            assert.ok(point.distanceTo(goal)<1e-5,'Grip slipped');
            relative.copy(weapon.matrixWorld).invert().multiply(hand.matrixWorld);
            // Verify full grip orientation, not just the position of the pivot.
            assert.ok(relative.elements.every(Number.isFinite));
            assert.ok(Math.abs(3-relative.elements[0]-relative.elements[5]-relative.elements[10])<1e-6);
          }
        }
        frames.push(sample);
      }
      const drift=i=>Math.max(...frames[i].map((x,k)=>Math.abs(x-frames[0][k])));
      assert.ok(drift(96)<1e-5,'Loop seam');
      assert.ok(drift(24)>.55,'Frozen arms');
      if(!armed&&w)assert.ok((frames[24][2]-frames[0][2])*(frames[24][5]-frames[0][5])<0);
    }
    shell.skeleton.dispose();shell.geometry.dispose();shell.material.dispose();
  });
}
