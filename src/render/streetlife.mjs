import * as T from '../../vendor/three.module.min.js';
import {cream,slate,olive,tin,rust,tar,ocher,brick} from './workyard.mjs';
import {people} from './figures/crowd.mjs';
import {smoke} from './smoke.mjs';
const {sin,cos,abs,PI}=Math;
const scale=.18;
function walkers(yard,root){
  if(!yard.traffic.length)return;
  const mesh=people(yard.traffic.map(([,,,,id])=>{
    const linen=[cream,slate,brick,olive][id],scarf=id%2?rust:tin;
    return {worker:true,linen,scarf,paintwork:id%2?tar:ocher,skinTone:[0xb98150,0x9a6645,0xdd9b69,0xa46847][id],
      color:scarf,cover:[null,'cap','hardhat','wrap'][id],cowboy:id===0,female:id===3};
  }));
  // The shared skeleton binds in centimetres and maps the paths into
  // thousandths of a board unit. No changes to the static road mesh.
  mesh.scale.setScalar(.001*scale);mesh.frustumCulled=false;root.add(mesh);
  const routes=yard.traffic.map(([x,z,u,v,id],i)=>{
    const actor=mesh.userData.actors[i];
    const length=Math.hypot(u-x,v-z),bearing=Math.atan2(u-x,v-z);
    return time=>{
      const phase=time*.32+id*1.81,k=.5+.48*sin(phase),speed=cos(phase);
      const xx=x+(u-x)*k,zz=z+(v-z)*k;
      const lap=Math.floor((phase+PI/2)/PI);
      const travel=length*(.96*lap+(lap%2?.98-k:k-.02));
      actor.root.position.set(xx,yard.h(xx,zz),zz).divideScalar(scale);
      actor.root.rotation.y=bearing+PI*.5*(1-Math.tanh(8*speed));
      // Integrate distance around each end of the path, so neither
      // foot reverses as the walker turns around at the market.
      const seconds=1.2*travel/(111*actor.amplitude*scale);
      actor.pose(seconds,T.MathUtils.smoothstep(abs(speed),.04,.34));
    };
  });
  return (time,d)=>{
    mesh.visible=d<4.2;
    if(mesh.visible)for(const pose of routes)pose(time);
  };
}
export function life(yard,root,clock,atmosphere){
  const mist=smoke(yard,root,clock,atmosphere),walk=walkers(yard,root);
  const flags=[],beacons=[],rotors=[];
  root.traverse(o=>{
    if(o.userData.flagTime)flags.push(o.userData.flagTime);
    if(o.userData.rotor)rotors.push(o);
    if(o.userData.beacon)beacons.push(o);
  });
  return (time,d)=>{
    for(const u of flags)u.value=time;
    for(const o of rotors)o.rotation.z=-time*.87;
    for(const o of beacons)o.scale.setScalar(.0031+Math.max(0,sin(time*4))*.0024);
    if(mist)mist.visible=d<4.86;
    walk?.(time,d);
    for(const fn of yard.moves)fn(time);
  };
}
