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
  origins:[],moving:[],maxHeight:0};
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
    let parts=0,points=0,motion=0;
    item.traverseVisible(o=>{
      if(!o.geometry)return;
      const pos=o.geometry.attributes.position;
      check(pos.count>0&&pos.array.every(Number.isFinite),id,'bad vertex');
      if(o.isInstancedMesh){
        check(o.count>0&&o.count<=o.instanceMatrix.count&&o.instanceMatrix.array.every(Number.isFinite),id,'instance matrices');
        if(o.instanceColor)check(o.instanceColor.array.every(Number.isFinite),id,'bad vertex color');
        o.computeBoundingBox();
        bounds.copy(o.boundingBox);
        const m=o.instanceMatrix.array;
        for(let i=0;i<m.length;i+=16)motion+=m[i]*.17+m[i+12]*2+m[i+13]+m[i+14];
      }else{
        o.geometry.computeBoundingBox();bounds.copy(o.geometry.boundingBox);
      }
      check(o.matrixWorld.elements.every(Number.isFinite),id,'world transform');
      motion+=o.matrixWorld.elements[0]+o.matrixWorld.elements[10];
      bounds.applyMatrix4(o.matrixWorld);bounds.getSize(vertex);
      check(Number.isFinite(vertex.length())&&vertex.length()<2.5,id,'invalid bounds');
      result.maxHeight=Math.max(result.maxHeight,bounds.max.y-focus.y);
      parts+=o.count??1;points+=pos.count;
    });
    check(points>0&&parts>0,id,'empty model');
    return {parts,motion};
  }
  const broad=inspect(9,0);
  check(!item.userData.place.close,id,'missing distant view');result.distant++;
  const near=inspect(.7,0),move=inspect(.7,1.73);
  check(item.userData.place.close&&near.parts>broad.parts,id,'missing detail layer');result.near++;
  if(!t&&site&&status==='restored'&&Math.abs(near.motion-move.motion)>.000001)seen.add(site);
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
check(result.moving.length===10,'field sites','missing traffic');
window.report=result;
