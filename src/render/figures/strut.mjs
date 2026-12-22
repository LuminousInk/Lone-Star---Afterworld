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
  const suffix=side>0?'.L':'.R';
  const joint=(name,parent,mesh,pivot,offset)=>{
    const node=new T.Bone();
    node.name=name+suffix;node.position.copy(offset);
    mesh.geometry.translate(-pivot.x,-pivot.y,-pivot.z);
    node.add(mesh);parent.add(node);return node;
  };
  const knee=joint('Knee',root,thigh,A,A);
  const hock=joint('Hock',knee,shank,B,ab);
  const ankle=joint('Ankle',hock,foot,C,bc);
  const target=new T.Vector3(),pole=new T.Vector3(),dir=new T.Vector3(),mid=new T.Vector3();
  const shankQ=new T.Quaternion();
  ab.normalize();bc.normalize();
  return (phase,sway,w)=>{
    knee.position.copy(A).add(sway);
    if(!w){
      knee.quaternion.identity();hock.quaternion.identity();ankle.quaternion.identity();return;
    }
    const {z,lift}=step(phase/TAU+.2+(side>0?.5:0),.372);
    target.set(C.x,floor+lift,z+2).lerp(C,1-w);
    dir.subVectors(target,knee.position);
    const distance=dir.length();dir.normalize();
    const along=(distance*distance+a*a-b*b)/(2*distance);
    const bend=Math.sqrt(Math.max(0,a*a-along*along));
    pole.set(side*.102,0,-1);pole.addScaledVector(dir,-dir.dot(pole)).normalize();
    mid.copy(dir).multiplyScalar(along).addScaledVector(pole,bend);
    shankQ.setFromUnitVectors(bc,dir.multiplyScalar(distance).sub(mid).normalize());
    knee.quaternion.setFromUnitVectors(ab,mid.normalize());
    hock.quaternion.copy(knee.quaternion).invert().multiply(shankQ);
    ankle.quaternion.copy(shankQ).invert();
  };
}
