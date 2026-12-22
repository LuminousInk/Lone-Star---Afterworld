// Near-field ground occlusion follows the animated joints. These kernels
// use the terrain shader so their projections conform even at a grade change.
// They cannot obscure silhouettes or catch pointer events.
import {Vector2,Vector3,Vector4,MathUtils} from '../../vendor/three.module.min.js';

const feet=new WeakMap(),point=new Vector3();
const {smoothstep}=MathUtils;

export function contactField(){
  return {
    tread:{value:Array.from({length:6},()=>new Vector4())},
    weight:{value:Array.from({length:6},()=>new Vector2())},
    underbody:{value:new Vector4()}
  };
}

// The local X coordinate includes the half-track. The axle spins about X
// while the outer frame supplies the longitudinal direction.
export function castContact(u,unit,distance,ground){
  const {tread,weight,underbody}=u;
  const cab=underbody.value;
  cab.set(0,0,0,0);
  for(const m of weight.value)m.set(0,0);
  if(!unit||distance>1.54)return;
  let index=0;
  const add=(x,z,dx,dz,r,aspect,power)=>{
    const f=1/(r*Math.max(1e-10,Math.hypot(dx,dz)));
    tread.value[index].set(x,z,dx*f,dz*f);
    weight.value[index++].set(aspect,power);
  };
  const d=unit.userData;
  if(d.axles){
    const dx=Math.sin(unit.rotation.y),dz=Math.cos(unit.rotation.y),size=unit.scale.x;
    cab.set(unit.position.x,unit.position.z,dx/size,dz/size);
    for(const axle of d.axles){
      axle.updateWorldMatrix(true,false);
      for(const sign of [-1,1]){
        point.set(sign*.045,0,0).applyMatrix4(axle.matrixWorld);
        add(point.x,point.z,dx,dz,.026*size,1.36,.67);
      }
    }
    return;
  }
  if(!d.detail?.visible||distance>=.56)return;
  function boots(actor){
    let joints=feet.get(actor);
    if(!joints){
      joints=[];
      actor.traverse(j=>{if((j.isGroup||j.isBone)&&/^(Ankle\.|Foot)/.test(j.name))joints.push(j)});
      feet.set(actor,joints);
    }
    const scale=actor.scale.x,fade=1-smoothstep(distance,.4,.56);
    for(const j of joints){
      if(index===6)break;
      j.updateWorldMatrix(true,false);
      const e=j.matrixWorld.elements;
      const k=actor.userData.style?.look==='rose'?0:5;
      const x=e[12]+e[8]*k,z=e[14]+e[10]*k;
      const gap=(e[13]-ground(x,z))/scale;
      const strength=1-smoothstep(gap,12,34);
      add(x,z,e[8],e[10],(24+.38*Math.max(0,gap-10))*scale,1.68,.61*strength*fade);
    }
  }
  boots(d.detail);
  if(d.team?.visible)for(const actor of d.team.children)if(actor.visible)boots(actor);
}

export const contactShader=/* glsl */`
uniform vec4 tread[6], underbody;
uniform vec2 weight[6];
float contact(vec2 p){
  float cover=0.;
  if(dot(underbody.zw,underbody.zw)>.01){
    vec2 c=p-underbody.xy;
    vec2 unit=underbody.zw;
    vec2 footprint=vec2(dot(c,unit),dot(c,vec2(-unit.y,unit.x)));
    footprint/=vec2(.144,.068);
    cover=.396*(1.-smoothstep(.10,1.41,dot(footprint,footprint)));
  }
  for(int i=0;i<6;i++){
    vec2 offset=p-tread[i].xy;
    vec2 axis=tread[i].zw;
    vec2 q=vec2(dot(offset,axis),dot(offset,vec2(-axis.y,axis.x))*weight[i].x);
    float filterWidth=max(.0,1.-dot(q,q));
    cover+=filterWidth*filterWidth*weight[i].y;
  }
  return 1.-min(.79,cover)*(1.-smoothstep(.78,1.54,range));
}
`;
