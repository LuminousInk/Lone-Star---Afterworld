import * as T from '../../../vendor/three.module.min.js';
import {Sculpt,v,TAU} from './sculpt.mjs';
import {step} from './atelier/stride.mjs';

// Turkeyclaws have a backwards hock. The long toes remain level while
// the body sways independently of the two contacts on the ground.
export function drumstick(root,fine,material,side,build){
  const upper=new Sculpt(fine),lower=new Sculpt(fine),toes=new Sculpt(fine);
  const joints=build(upper,side,lower,toes);
  const A=v(joints.knee),B=v(joints.hock),C=v(joints.ankle);
  const thigh=upper.bake(material,'Drumstick'),shank=lower.bake(material,'Spur');
  const foot=toes.bake(material,'Talons');
  const floor=C.y-foot.geometry.boundingBox.min.y+.009;
  const ab=B.clone().sub(A),bc=C.clone().sub(B);
  const a=ab.length(),b=bc.length();
  for(const [piece,at] of [[thigh,A],[shank,B],[foot,C]]){
    piece.geometry.translate(-at.x,-at.y,-at.z);root.add(piece);
  }
  const front=new T.Vector3(),pole=new T.Vector3(),dir=new T.Vector3(),relative=new T.Vector3();
  return (phase,sway,w)=>{
    if(!w){
      thigh.position.copy(A);shank.position.copy(B);foot.position.copy(C);
      thigh.quaternion.identity();shank.quaternion.identity();return;
    }
    const {z,lift}=step(phase/TAU+.2+(side>0?.5:0),.372);
    thigh.position.copy(A).add(sway);
    foot.position.copy(C).lerp(front.set(C.x,floor+lift,z+2),w);
    dir.subVectors(foot.position,thigh.position);
    const distance=dir.length();dir.normalize();
    const along=(distance*distance+a*a-b*b)/(2*distance);
    const bend=Math.sqrt(Math.max(0,a*a-along*along));
    pole.set(side*.102,0,-1);pole.addScaledVector(dir,-dir.dot(pole)).normalize();
    shank.position.copy(thigh.position).addScaledVector(dir,along).addScaledVector(pole,bend);
    thigh.quaternion.setFromUnitVectors(ab.clone().normalize(),relative.subVectors(shank.position,thigh.position).normalize());
    shank.quaternion.setFromUnitVectors(bc.clone().normalize(),relative.subVectors(foot.position,shank.position).normalize());
  };
}
