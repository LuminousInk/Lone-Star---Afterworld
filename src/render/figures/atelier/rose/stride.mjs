// Closed-form two-link gait. Rest-space axes are those of the drawing,
// including an asymmetrically folded ankle. Poses use joint-relative
// rotations. No shear or mesh deformation is needed to level the sole.
import {T,TAU,cos,sin,v} from './forge.mjs';
import {toeAngle} from './legs.mjs';
import {step} from '../stride.mjs';

const {lerp,clamp}=T.MathUtils;
export const yaw=-.812;
export const right=v([cos(yaw),0,-sin(yaw)]),ahead=v([sin(yaw),0,cos(yaw)]);
export const pitch=t=>new T.Quaternion().setFromAxisAngle(right,t);
const delta=(a,b)=>new T.Quaternion().setFromUnitVectors(a.clone().normalize(),b.clone().normalize());
function sole(ankle,angle){
  const samples=[],n=114,lo=-.252,hi=.546,points=[];
  for(const m of ankle.children)if(m.isMesh){
    const pos=m.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const y=pos.getY(i),z=pos.getX(i)*ahead.x+pos.getZ(i)*ahead.z;
      points.push(y,z);
    }
  }
  for(let i=0;i<=n;i++){
    const t=angle+lerp(lo,hi,i/n),c=cos(t),s=sin(t);
    let h=0;
    for(let j=0;j<points.length;j+=2)h=Math.max(h,s*points[j+1]-c*points[j]);
    samples.push(h);
  }
  return t=>{
    const f=clamp((t-lo)/(hi-lo),0,.999999)*n,b=Math.floor(f);
    return lerp(samples[b],samples[b+1],f-b);
  };
}
export function plant(pelvis,legs,phase,w){
  const rest=v(pelvis.userData.pivot);
  pelvis.position.copy(rest);pelvis.rotation.set(0,0,0);
  if(w===0){
    for(const {upper,lower,ankle} of legs)for(const joint of [upper,lower,ankle])joint.quaternion.identity();
    return;
  }
  // Solve a full-weight step, then blend the drive train back into its
  // folded idle configuration, keeping each link at its real length.
  const centre=rest.clone().addScaledVector(right,-2.19*cos(phase));
  const sway=new T.Quaternion().setFromAxisAngle(v([0,1,0]),-.076*sin(phase));
  sway.multiply(new T.Quaternion().setFromAxisAngle(ahead,.034*sin(phase+.34)));
  let height=101.67-2.76*sin(phase+.37)**4;
  const goals=[];
  for(const leg of legs){
    const {s,upper,lower,ankle}=leg,angle=s<0?-toeAngle:0;
    leg.ground??=sole(ankle,angle);
    const {pitch:tilt,z,lift}=step(phase/TAU+.2875+(s>0?.5:0),.936);
    const target=right.clone().multiplyScalar(s*15.9).addScaledVector(ahead,z+1.88);
    target.y=leg.ground(tilt)+lift+.012;
    const start=upper.position.clone().applyQuaternion(sway);
    start.x+=centre.x;start.z+=centre.z;
    const a=lower.position.length(),b=ankle.position.length();
    const distance2=(start.x-target.x)**2+(start.z-target.z)**2;
    const reach=Math.sqrt(Math.max(0,(a+b-.37)**2-distance2));
    height=Math.min(height,reach+target.y-start.y);
    goals.push({s,upper,lower,ankle,target,start,a,b,angle:angle+tilt});
  }
  centre.y=height;
  pelvis.position.lerp(centre,w);pelvis.quaternion.slerp(sway,w);
  for(const {s,upper,lower,ankle,target,start,a,b,angle} of goals){
    start.y+=height;
    const ray=target.clone().sub(start),d=ray.length();ray.normalize();
    const pole=ahead.clone().addScaledVector(right,.147*s);
    pole.addScaledVector(ray,-pole.dot(ray)).normalize();
    const along=(d*d+a*a-b*b)/(2*d),bend=Math.sqrt(Math.max(0,a*a-along*along));
    const knee=start.clone().addScaledVector(ray,along).addScaledVector(pole,bend);
    const femur=delta(lower.position,knee.clone().sub(start));
    const tibia=delta(ankle.position,target.clone().sub(knee));
    upper.quaternion.identity().slerp(sway.clone().invert().multiply(femur),w);
    lower.quaternion.identity().slerp(femur.clone().invert().multiply(tibia),w);
    ankle.quaternion.identity().slerp(tibia.clone().invert().multiply(pitch(angle)),w);
  }
}
