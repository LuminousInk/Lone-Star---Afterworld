// All shapes are authored at time zero. Preserving that bind pose makes
// it possible to compare the assembled 3D model to the supplied drawing.
import {T,Forge,V,v,PI,TAU,sin,cos} from './forge.mjs';
import {chassis,midriff,saddle} from './core.mjs';
import {reach,grip,jaws,digits} from './claws.mjs';
import {farArm,farElbow,nearArm,nearElbow} from './arms.mjs';
import {folded,farThigh,farShin,farFoot,nearThigh,nearShin,nearFoot} from './legs.mjs';
import {helmet} from './head.mjs';
import {headBack,jacket,actuators,pelvisBack,elbowBack,kneeBack} from './reverse.mjs';
import {plant,pitch,yaw} from './stride.mjs';
export function makeRose(mat,fine=true,style={}){
  const group=new T.Group(),arms=[],legs=[],claws=[];
  group.name=style.name||'Rose Assaultron';
  function joint(parent,name,axis,...draw){
    const part=new T.Group(),pos=V(axis);
    part.name=name;part.userData.pivot=pos.toArray();
    part.position.copy(pos);
    if(parent)part.position.sub(v(parent.userData.pivot));
    (parent||group).add(part);
    const k=new Forge(fine);k.frame.makeTranslation(-pos.x,-pos.y,-pos.z);
    for(const drawPart of draw)drawPart(k);
    part.add(k.bake(mat,name+' • casting'));
    return part;
  }
  const pelvis=joint(null,'Pelvis',[610,700,0],saddle,pelvisBack);
  const trunk=joint(pelvis,'Spine',[619,574,0],midriff,actuators);
  const chest=joint(trunk,'Thorax',[628,499,0],chassis,jacket);
  const head=joint(chest,'Head',[660,298,0],helmet,headBack);
  for(const near of [false,true]){
    const side=near?'.L':'.R',s=near?1:-1;
    const arm=joint(chest,'Arm'+side,near?[794,360,137]:[535,360,-160],near?nearArm:farArm);
    const elbow=joint(arm,'Forearm'+side,near?[925,531,105]:[421,536,-30],near?nearElbow:farElbow,k=>elbowBack(k,near));
    const hand=joint(elbow,'Hand'+side,near?[814,611,254]:[220,514,28],near?grip:reach);
    arms.push({s,arm,elbow,hand});
    for(const {axis,key,motion,draw} of near?digits:jaws){
      const part=joint(hand,key,axis,draw);
      claws.push({s,part,motion});
    }
    const upper=joint(pelvis,'Thigh'+side,near?[684,714,87]:[510,709,-110],near?nearThigh:farThigh);
    const lower=joint(upper,'Shin'+side,near?[568,1034,255]:[346,880,168],near?nearShin:farShin,k=>kneeBack(k,near));
    const ankle=joint(lower,'Foot'+side,near?[541,1434,139]:folded,near?nearFoot:farFoot);
    legs.push({s,upper,lower,ankle});
  }
  function pose(t=0,walking=0){
    const w=T.MathUtils.clamp(walking,0,1);
    const step=t*TAU/1.2,phase=t*PI/2*(1-w)+w*step,u=sin(phase),d=1-cos(phase);
    plant(pelvis,legs,step,w);
    trunk.rotation.set(.011*u,.017*u,.006*u);
    chest.rotation.set(.007*d+w*.069,.016*d+.115*w*u,-.01*u-.028*w);
    head.rotation.set(.015*d+.024*w*sin(step*2),.104*u-.067*w*u,-.02*d);
    for(const {s,arm,elbow,hand} of arms){
      arm.quaternion.copy(pitch(.012*s*u+w*(s*.214*sin(step-.48)+(s<0?.36:.037))));
      arm.rotateY(.018*s*d+w*s*.081);
      elbow.quaternion.copy(pitch(-.023*u+s*w*.112*cos(step)));
      elbow.rotateZ(s*.018*d);
      hand.rotation.set(.02*u,.013*d,.027*s*u);
    }
    for(const {s,part,motion} of claws){
      const close=(1-cos(phase*(s>0?1:2)))*.72;
      part.rotation.set(0,-.15*motion*close,motion*close);
    }
    group.updateMatrixWorld();
  }
  group.userData={pose,style,forwardYaw:yaw};
  pose();
  return group;
}
