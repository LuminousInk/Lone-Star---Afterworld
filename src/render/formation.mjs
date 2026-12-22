import * as T from '../../vendor/three.module.min.js';
import {survivor} from './figures/survivor.mjs';
import {equipmentStyle} from './figures/kit.mjs';
import {fieldScale} from './approach.mjs';
import {ground,onLand} from './geo.mjs';
const {cos,sin}=Math;

// Show two members from the same band in the close field camera. Their
// weapon types, power armor and medical supplies come from the band ledger.
function party(member,index){
  const band={...member,look:'',id:member.factionId+'-'+(index+1),gear:{...member.gear},customs:[]};
  const g=band.gear,primary=equipmentStyle(member);
  const issue={scrapRifles:0,laserRifles:0,powerArmor:0};
  if(!member.look&&primary.armed)issue[primary.laser?'laserRifles':'scrapRifles']++;
  if(!member.look&&primary.heavy)issue.powerArmor++;
  const left=k=>Math.max(0,g[k]-issue[k]);
  for(let i=0;i<=index;i++){
    const want=i?'laserRifles':'scrapRifles',other=i?'scrapRifles':'laserRifles';
    const rifle=left(want)?want:left(other)?other:'';
    if(i===index){
      g.scrapRifles=+(rifle==='scrapRifles');g.laserRifles=+(rifle==='laserRifles');g.powerArmor=+!!left('powerArmor');
    }else{
      if(rifle)issue[rifle]++;
      if(left('powerArmor'))issue.powerArmor++;
    }
  }
  const kit=equipmentStyle(band);
  if(kit.bird)return kit;
  if(![0,4].includes(kit.id)&&!kit.mutant)kit.cover=kit.cover||['welding','guard'][index];
  kit.escort=true;
  if(!index)kit.paintwork=0x74715b;
  else kit.scarf=0x6d3923;
  kit.medic=!!member.gear.medStims&&index===1;
  return kit;
}
export function supportTeam(member,material){
  const root=new T.Group(),count=member.pop>=16?2:member.pop>=5?1:0;
  const actors=[];
  for(let i=0;i<count;i++){
    const style=party(member,i);
    const actor=survivor(member,material,false,true,style);
    root.add(actor);actors.push(actor);
  }
  root.name='Band escort';
  root.userData.pose=(g,distance,t)=>{
    const d=g.userData;
    const s=fieldScale(distance);
    for(const [i,o] of actors.entries()){
      const heading=d.moving?g.rotation.y:d.angle;
      const a=heading-g.rotation.y;
      // A staggered column opens into a shallow wedge on the road.
      const x=d.moving?(i?.022:-.055):(i?.045:-.043);
      const z=d.moving?(i?-.057:-.008):(i?-.042:-.031);
      const px=x*cos(heading)+z*sin(heading),pz=z*cos(heading)-x*sin(heading);
      const wx=g.position.x+px,wz=g.position.z+pz;
      o.visible=onLand(wx,wz);
      if(!o.visible)continue;
      const y=ground(wx,wz)-g.position.y+.00008;
      o.position.set(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a));
      o.scale.setScalar((i?.000893:.000961)*s);
      o.rotation.y=a+(d.moving?0:(i?.53:-.78));
      o.userData.pose(t+(i?.623:.151),+d.moving);
    }
  };
  return root;
}
