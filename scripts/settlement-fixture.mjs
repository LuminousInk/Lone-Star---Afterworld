// Repeatable model and placement checks in the same browser as the game.
// Build each case independently, including any otherwise unoccupied site.
import {REGIONS,REGION_IDS,FACTIONS,ORIGINS} from '../src/sim/canon_texas.mjs';
import {ground,onLand,berths,townScale} from '../src/render/geo.mjs';
import {place} from '../src/render/places.mjs';
import {worldPoint} from '../src/render/texas_mesh.mjs';
import {Box3,Vector3} from '../vendor/three.module.min.js';

function check(ok,id,problem){
  if(!ok)throw Error(id+' · '+problem);
}
const points=[],clock={value:0};
const result={camps:0,campSpacing:10,maxGrade:0,near:0,distant:0,structures:{},types:{},
  origins:[],moving:[],workers:[],maxHeight:0};
const seen=new Set();
for(const id of REGION_IDS){
  const stop=berths[id];
  check(stop.length===2,id,'missing camp');
  for(const [x,z] of stop){
    check(onLand(x,z),id,'camp center off the map');
    for(const [u,v] of points){
      const d=Math.hypot(x-u,z-v);
      result.campSpacing=Math.min(result.campSpacing,d);
      check(d>.194,id,'overlapping camps '+d);
    }
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      const grade=Math.abs(ground(x+.021*Math.cos(a),z+.021*Math.sin(a))-ground(x,z));
      result.maxGrade=Math.max(result.maxGrade,grade);
      check(grade<.003,id,'excessive ground variation '+grade);
    }
    result.camps++;points.push([x,z]);
  }
}
function test(id,t,status='intact'){
  const focus=worldPoint(id),item=place(id,t,{field:{status}},clock);
  item.scale.setScalar(townScale[id]);
  const {kind,site}=item.userData.place;
  result.structures[kind]=(result.structures[kind]||0)+1;
  if(!t&&site&&status==='intact')result.types[site]=(result.types[site]||0)+1;
  const bounds=new Box3(),vertex=new Vector3();
  function inspect(d,time){
    clock.value=time;item.userData.updatePlace(time,focus,d);item.updateMatrixWorld(true);
    let parts=0,points=0;
    const feet=[];
    item.traverseVisible(o=>{
      if(!o.geometry)return;
      const pos=o.geometry.attributes.position;
      check(pos.count>0&&pos.array.every(Number.isFinite),id,'bad vertex');
      if(o.isInstancedMesh){
        check(o.count>0&&o.count<=o.instanceMatrix.count&&o.instanceMatrix.array.every(Number.isFinite),id,'instance matrices');
        if(o.instanceColor)check(o.instanceColor.array.every(Number.isFinite),id,'bad vertex color');
        o.computeBoundingBox();
        bounds.copy(o.boundingBox);
      }else if(o.isSkinnedMesh){
        // The worker walks inside one stationary skin. Evaluate the deformed
        // boot vertices, independently of lanterns, flags and machine shafts.
        const {skinIndex,skinWeight}=o.geometry.attributes;
        const ankles=new Set();
        bounds.makeEmpty();
        for(let i=0;i<pos.count;i++){
          const p=o.getVertexPosition(i,vertex);
          check(Number.isFinite(p.lengthSq()),id,'nonfinite skin');
          bounds.expandByPoint(p);
          const joint=skinIndex.getX(i),bone=o.skeleton.bones[joint];
          if(!bone?.name.includes('Ankle')||ankles.has(joint)||skinWeight.getX(i)<=0)continue;
          ankles.add(joint);
          feet.push({pos:p.clone().applyMatrix4(o.matrixWorld),angle:bone.quaternion.clone()});
        }
      }else{
        o.geometry.computeBoundingBox();bounds.copy(o.geometry.boundingBox);
      }
      check(o.matrixWorld.elements.every(Number.isFinite),id,'world transform');
      bounds.applyMatrix4(o.matrixWorld);bounds.getSize(vertex);
      check(Number.isFinite(vertex.length())&&vertex.length()<2.5,id,'invalid bounds');
      result.maxHeight=Math.max(result.maxHeight,bounds.max.y-focus.y);
      parts+=o.count??1;points+=pos.count;
    });
    check(points>0&&parts>0,id,'empty model');
    return {parts,feet};
  }
  const broad=inspect(9,0);
  check(!item.userData.place.close,id,'missing distant view');result.distant++;
  const near=inspect(.7,0),move=inspect(.7,1.73);
  check(item.userData.place.close&&near.parts>broad.parts,id,'missing detail layer');result.near++;
  if(!t&&site&&status==='restored'){
    check(near.feet.length===2&&move.feet.length===2,id,'expected both worker feet');
    const distance=Math.max(...move.feet.map((foot,i)=>near.feet[i].pos.distanceTo(foot.pos)));
    const rotation=Math.max(...move.feet.map((foot,i)=>near.feet[i].angle.angleTo(foot.angle)));
    check(distance>.000001,id,'worker has not travelled');
    check(rotation>.0001,id,'worker has not articulated its ankles');
    result.workers.push({id,site,distance,rotation});
    seen.add(site);
  }
  const again=inspect(9,4.1);
  check(again.parts===broad.parts,id,'stale near layer');
  return near.parts;
}
for(const id of REGION_IDS){
  const r=REGIONS[id],stats=test(id,null);
  if(r.site){
    const stripped=test(id,null,'stripped'),restored=test(id,null,'restored');
    check(restored>stripped&&restored>stats,id,'restoration did not add a camp');
  }
}
for(const owner of FACTIONS){
  const id=ORIGINS[owner].home;
  test(id,{owner,buildings:[]});
  test(id,{owner,buildings:['farm','walls','workshop','cistern']});
  result.origins.push(owner);
}
result.moving=[...seen].sort();
check(result.moving.length===10&&result.workers.length===84,'field sites','missing traffic');
window.report=result;
