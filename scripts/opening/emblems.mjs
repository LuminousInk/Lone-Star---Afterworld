// Keep shoulder marks synchronized with the same canvas embroidery, pose
// and armature matrices that the runtime uses for the starting armies.
import * as T from '../../vendor/three.module.min.js';
import {survivor} from '../../src/render/figures/survivor.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {bandsOf} from '../../src/sim/world.mjs';

// Each stance specifies a weapon translation (cm), pitch, turn and roll
// (radians). Hold the receiver close while keeping the stock off the chest.
const poses={
  ready:{shift:[1.5,1.8,1.6],euler:[.04,-.097,.17]},
  high:{shift:[4.4,4.7,2.2],euler:[.13,-.072,.402]},
  idle:{shift:[-1.1,-.48,2.6],euler:[.06,.078,-.164]},
  watch:{shift:[-1.2,6.1,4.6],euler:[.09,.12,-.318]},
  low:{shift:[.9,3.3,3.1],euler:[.038,-.17,-.502]},
  sweep:{shift:[-1.3,2.3,2.7],euler:[.006,-.20,.088]},
  steel:{shift:[.65,-2.9,.44],euler:[.004,-.14,-.22]}
};
window.badges=({id,time,direction})=>{
  const frame=newGame(2077,id);
  const mat=new T.MeshStandardMaterial();
  return bandsOf(frame).map(b=>{
    const figure=survivor(b,mat,true);
    figure.userData.pose(time,0);
    figure.updateMatrixWorld(true);
    const seal=figure.getObjectByName('Faction emblem');
    if(!seal)return null;
    const r=seal.geometry.parameters.radius;
    // The crest sits on an iron or leather disc. Preserve the exact
    // local axes even where sleeves and torsos are scaled independently.
    const [stance,yaw,pitch,roll]=direction[b.id]??['ready',.24,.0,.0];
    const weapon=figure.getObjectByName('Weapon');
    const grips=['Wrist.L','Wrist.R'].map(s=>figure.getObjectByName(s));
    const measure=()=>grips.map(w=>weapon.worldToLocal(w.getWorldPosition(new T.Vector3())));
    const before=weapon?measure():[];
    figure.getObjectByName('Armament').userData.move(time,0,poses[stance]);
    figure.getObjectByName('Neck').rotation.set(pitch,yaw,roll);
    figure.updateMatrixWorld(true);
    const gripError=weapon?Math.max(...measure().map((p,i)=>p.distanceTo(before[i]))):0;
    const joints={};
    figure.traverse(node=>{
      if(node!==figure&&!node.isBone&&!node.isSkinnedMesh)return;
      joints[node.name]={translation:node.position.toArray().map(p=>p*.01),rotation:node.quaternion.toArray()};
    });
    const points=[[0,0],[r,0],[0,r]].map(([x,y])=>seal.localToWorld(new T.Vector3(x,y,.05))
      .multiplyScalar(.01).toArray());
    const out={id:b.id,joints,gripError,points,image:seal.material.map.image.toDataURL()};
    figure.traverse(o=>{o.skeleton?.dispose();o.geometry?.dispose()});
    return out;
  }).filter(Boolean);
};
