import {sole,greave,thigh} from './boots.mjs';
import {t51Belt,t51Limb,t51Hand} from './t51-limbs.mjs';
import {t51Cap,t51Torso} from './t51-body.mjs';
import {rig} from '../rig.mjs';
import {plant} from '../stride.mjs';
import {both,PI,TAU,cos,sin,v} from '../forge.mjs';
import {profiles,ram} from './castings.mjs';
import {helmet} from './helmets.mjs';
import {torso,belt} from './breastplate.mjs';
import {shoulder,segment,glove} from './arms.mjs';
export function powerArmor(id,mat,fine=true,style={}){
  const p=profiles[id];
  if(!p)throw Error('Unknown suit '+id);
  const r=rig(mat,fine,{look:id,key:id,name:id,...style}),{model,bones,sculpt}=r;
  const get=key=>bones.get(key).o,actuators=[],arms=[],feet=[];
  const hips=get('Pelvis'),chest=get('Spine'),head=get('Head');
  sculpt('Pelvis',k=>p.t51?t51Belt(k):belt(k,p),'Waist harness');
  sculpt('Spine',k=>p.t51?t51Torso(k):torso(k,p),'Breastplate and power pack');
  sculpt('Head',k=>helmet(k,p),'Respirator');
  for(const s of both){
    const side=s<0?'R':'L';
    function fit(name,parent,pos,draw){
      const key=name+'.'+side,o=get(key);
      o.userData.pivot=pos;bones.get(key).origin.set(...pos);
      o.position.set(...pos).sub(bones.get(parent).origin);
      sculpt(key,k=>draw(k,s,p));return o;
    }
    feet.push({s,
      thigh:fit('Thigh','Pelvis',[s*11.91,91,0],thigh),
      shin:fit('Shin','Thigh.'+side,[s*13.76,49,2.62],greave),
      ankle:fit('Foot','Shin.'+side,[s*14.13,10,0],sole)});
    if(fine)actuators.push(
      ram(r,'Knee.'+side,'Thigh.'+side,'Shin.'+side,[s*25.11,66,5.43],[s*25.84,32.43,6.47],1.43,p.trim,true),
      ram(r,'Heel.'+side,'Shin.'+side,'Foot.'+side,[s*14.16,29,-10.23],[s*14.16,8.83,-11.37],1.61,p.trim,true));
    const a=[s*31.17,139.33,0],b=[s*38.19,109.43,-1.83],c=[s*39.74,80.36,9.34];
    const cap=r.joint('Mantle.'+side,'Spine',[s*31.33,140,0],k=>p.t51?t51Cap(k,s):shoulder(k,p,s));
    if(p.t51)r.arm(s,a,b,c,k=>t51Limb(k,s,a,b,false),k=>t51Limb(k,s,b,c,true),k=>t51Hand(k,s,c));
    else r.arm(s,a,b,c,k=>segment(k,p,s,a,b,false),k=>segment(k,p,s,b,c,true),k=>glove(k,p,s,c));
    const arm=get('Arm.'+side),elbow=get('Forearm.'+side),hand=get('Hand.'+side);
    arms.push({s,arm,elbow,hand,cap});
    if(fine)actuators.push(ram(r,'Elbow.'+side,'Arm.'+side,'Forearm.'+side,
      [s*41.16,120,-7.43],[s*43.58,99,-6.91],1.14,p.trim,fine));
  }
  function pose(time=0,walking=0){
    const w=Math.min(1,Math.max(0,walking)),phase=TAU*time/1.2,cycle=w*phase+(1-w)*time*PI*.5;
    const u=sin(phase),idle=1-w,breath=sin(cycle);
    hips.position.set(idle*1.21-1.67*w*cos(phase),92,.11*w*u);
    hips.rotation.set(.007+.018*w,-idle*.069-.086*w*u,.019*idle-w*.029*u);
    chest.rotation.set(.016+.011*breath+.022*w,.044*idle-.031*cos(cycle)+.152*w*u,-.022*idle+.013*w*u);
    head.rotation.set(-.014+.021*breath+w*.017*sin(2*phase),.095+.131*sin(cycle)+.059*w*u,.012+.01*breath);
    plant(hips,feet,phase,w,.748,true);
    for(const {s,arm,elbow,hand,cap} of arms){
      const swing=w*u*s*.213+idle*.018*sin(cycle+s);
      arm.rotation.set(swing,0,s*.036);
      cap.rotation.set(swing*.28,.17*swing,s*(.01+.03*breath));
      elbow.rotation.set(-.061+.054*idle*s+swing*.18,0,-s*.053);
      hand.rotation.set(-.106-.034*breath,.062*s,0);
    }
    model.updateMatrixWorld(true);
    for(const solve of actuators)solve();
    if(actuators.length)model.updateMatrixWorld(true);
  }
  model.userData.pose=pose;model.userData.cycle={watch:4,march:1.2};pose();
  return model;
}
