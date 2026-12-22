import * as T from '../../vendor/three.module.min.js';
import {Yard,rust,iron,slate,brick,cream,wood,mint} from './workyard.mjs';
import {REGIONS} from '../sim/canon_texas.mjs';
import {district} from './districts.mjs';
import {stormEntrance} from './storm-vault.mjs';
import {camp,remains} from './relics.mjs';
import {fieldMark} from './fieldmarks.mjs';
import {life} from './streetlife.mjs';
import {burnedRoad} from './burnout.mjs';
import {sign} from './streets.mjs';
const codes={grain:'ELEVATOR',pump:'OIL FIELD',mill:'SAWMILL',yard:'FREIGHT',coast:'LANDING',range:'RANCH',ford:'BRIDGE',spring:'WATER',relay:'RADIO',pass:'LOOKOUT'};
function small(k,site,condition){
  const ruined=condition==='stripped',height=ruined?29:site==='relay'?154:site==='pass'||site==='coast'?122:59;
  k.box(iron,-17,height*.45,0,32,height,32);
  k.box(ruined?brick:condition==='restored'?mint:cream,-17,height,0,54,16,52);
  k.box(ruined?slate:rust,24,23,13,51,47,53);
  if(!ruined&&site==='pump')k.box(rust,14,72,0,119,18,21,[0,0,-.16]);
}
function field(k,site,status){
  fieldMark(k,status);
  const stripped=status==='stripped',restored=status==='restored';
  const b=k.h(43,99);
  k.box(wood,43,b+27,99,4,62,4);
  k.box(wood,97,b+27,99,4,62,4);
  sign(k,codes[site],70,b+51,99,77,17,restored?0x1c5046:stripped?0x5a4840:0x77401e,restored?mint:cream,stripped?.31:-.055);
  if(restored)k.traffic.push([-67,84,26,92,1]);
}
export function place(id,t,a,clock,vault=null,atmosphere=null,scars=''){
  const site=REGIONS[id].site,ruin=REGIONS[id].ruin||a.wreck,condition=a.field?.status;
  const g=new T.Group(),y=new Yard(id);
  const build=(k,far)=>{
    if(t)district(k,t,far);
    else if(vault)stormEntrance(k,vault,far);
    else if(site){if(far)small(k,site,condition);else field(k,site,condition)}
    else if(ruin)remains(k,far);
    else camp(k,far);
    if(!far&&scars)burnedRoad(k,scars,site);
  };
  build(y,true);
  const proxy=y.k.finish(false);g.add(proxy);
  let near,move;
  const street=()=>{const yard=new Yard(id);build(yard,false);const mesh=yard.finish();mesh.position.set(0,0,0);
    const lamp=yard.fires[0]||yard.lamps[0];
    if(lamp){
      const [x,y,z]=lamp;
      g.userData.lantern=new T.Vector3(x,y+28,z).multiplyScalar(yard.size*.001).add(g.position);
    }
    move=life(yard,mesh,clock,atmosphere);g.add(mesh);return mesh};
  g.userData.place={id,aftermath:scars,site:site||null,condition:vault||condition||'intact',kind:t?'settlement':vault?'vault':site?'field':ruin?'ruin':'camp'};
  g.userData.updatePlace=(time,focus,d)=>{
    const range=g.position.distanceTo(focus);
    const close=d<(t?6.84:5.14)&&range<Math.max(1.58,Math.min(2.5,d*.74))&&g.position.distanceToSquared(focus)<7.2;
    if(close&&!near)near=street();
    proxy.visible=!close;
    g.userData.place.close=close;
    if(near)near.visible=close;
    if(close)move(time,d+range*.44);
  };
  g.position.set(y.x,y.y,y.z);
  return g;
}
