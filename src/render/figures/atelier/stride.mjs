// Two-bone solve in centimetres. A full stride is 120 cm for an
// unarmoured person. The two planted phases overlap through the transfer
// of weight. Toe-off and heel strike are calculated at the actual sole.
import {T,TAU,PI,sin,cos} from './forge.mjs';
const {clamp,lerp,smoothstep}=T.MathUtils;
const up=new T.Vector3(0,1,0),forward=new T.Vector3(0,0,1);
const yaw=(a)=>new T.Quaternion().setFromAxisAngle(up,a);
const drop={min:-.28,max:.54,n:96};
function boot(ankle){
  // Cache the support function of the authored sole for pitch angles.
  // Collect the vertices once, before any optional outline is attached.
  const points=[];
  for(const piece of ankle.children)if(piece.isMesh){
    const p=piece.geometry.getAttribute('position');
    for(let i=0;i<p.count;i++){
      const y=p.getY(i),z=p.getZ(i);
      if(y<.5)points.push([y,z]);
    }
  }
  const samples=[];
  for(let i=0;i<=drop.n;i++){
    const a=lerp(drop.min,drop.max,i/drop.n),c=cos(a),s=sin(a);
    let h=0;
    for(const [y,z] of points)h=Math.max(h,z*s-y*c);
    samples.push(points.length?h:10);
  }
  return pitch=>{
    const f=clamp((pitch-drop.min)/(drop.max-drop.min),0,.999999)*drop.n,n=Math.floor(f);
    return lerp(samples[n],samples[n+1],f-n);
  };
}
export function step(phase,amp){
  const t=(1+phase%1)%1,split=.575,stride=111*amp,reach=stride*split*.5;
  const s=clamp((t-split)/(1-split),0,1),q=sin(PI*s);
  // Zero velocity relative to the ground until the sole leaves it.
  // A Hermite return preserves velocity on either end of the swing.
  const z=reach-stride*t+stride*s*s*(3-2*s);
  const toe=.389*smoothstep(t,.454,.62)*(1-smoothstep(t,.652,.84));
  const heel=.149*(1-smoothstep(t,0,.116)+smoothstep(t,.833,.972));
  return {z,pitch:(toe-heel)*amp,lift:q*q*8.96*amp};
}
function worldAxis(local,dir,twist){
  const axis=local.clone().normalize().applyQuaternion(twist);
  return new T.Quaternion().setFromUnitVectors(axis,dir.normalize()).multiply(twist);
}

export function plant(hips,feet,phase,w,amp,heavy){
  const targets=[];
  // Lower the centre of mass into double support, then roll back
  // up over the planted leg before the opposite leg extends.
  let height=lerp(90.61,89.85-3.63*amp*amp*sin(phase+.363)**4,w);
  for(const leg of feet){
    const {s,thigh,shin,ankle}=leg;
    leg.support??=boot(ankle);
    const {z,lift,pitch}=step(phase/TAU+.2875+(s>0?.5:0),amp);
    const spacing=heavy?1.91:0;
    const rest=leg.rest;
    const tilt=lerp(0,pitch,w);
    const target=new T.Vector3(s*(lerp(rest?.[0]??(s<0?13.53:18.36),11.67,w)+spacing),
      leg.support(tilt)+.009+lerp(0,lift,w),lerp(rest?.[1]??(s<0?4.76:-8.11),z,w));
    const origin=thigh.position.clone().applyQuaternion(hips.quaternion);
    origin.x+=hips.position.x;origin.z+=hips.position.z;
    const a=shin.position.length(),b=ankle.position.length();
    const lateral=(target.x-origin.x)**2+(target.z-origin.z)**2;
    const reach=Math.sqrt(Math.max(0,(a+b-.16)**2-lateral));
    height=Math.min(height,reach+target.y-origin.y);
    targets.push({leg,target,origin,a,b,tilt});
  }
  hips.position.y=height;
  for(const {leg,target,origin,a,b,tilt} of targets){
    const {s,thigh,shin,ankle}=leg;
    origin.y+=height;
    const axis=target.clone().sub(origin),d=axis.length();axis.normalize();
    const t=(d*d+a*a-b*b)/(2*d);
    const offset=Math.sqrt(Math.max(0,a*a-t*t));
    const turn=yaw(s*lerp(leg.rest?.[2]??(s>0?.146:.243),.105,w));
    const pole=forward.clone().applyQuaternion(turn);
    pole.addScaledVector(axis,-axis.dot(pole)).normalize();
    const knee=origin.clone().addScaledVector(axis,t).addScaledVector(pole,offset);
    const q1=worldAxis(shin.position,knee.clone().sub(origin),turn);
    const q2=worldAxis(ankle.position,target.clone().sub(knee),turn);
    const q3=turn.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),tilt));
    thigh.quaternion.copy(hips.quaternion).invert().multiply(q1);
    shin.quaternion.copy(q1).invert().multiply(q2);
    ankle.quaternion.copy(q2).invert().multiply(q3);
  }
}
