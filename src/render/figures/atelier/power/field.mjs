// The field rig poses the rifle with both hands. Fit the sculpted power
// shells to its joints without replacing the weapon, band or uniform data.
import {sole,thigh,greave} from './boots.mjs';
import {t51Belt} from './t51-limbs.mjs';
import {profiles,zinc,nut} from './castings.mjs';
import {t51Cap,t51Torso} from './t51-body.mjs';
import {shoulder} from './arms.mjs';
import {helmet} from './helmets.mjs';
import {torso,belt} from './breastplate.mjs';
import {metal,paint,chrome,rubber} from '../forge.mjs';

export function issuePlate(s){
  if(s.faction==='tex_bos')return profiles.t51;
  const p=profiles[s.armor||'patrol'];
  return {...p,main:s.paintwork};
}

// Record rigid groups as the shells are cast. Blending by height, as for
// fabric, bends toe plates, rivets and knee rings during the walking cycle.
export function fieldLegs(k,s){
  const p=issuePlate(s);
  if(p.t51)t51Belt(k);else belt(k,p);
  k.legGroups=[];
  for(const j of [-1,1]){
    const count=()=>k.p.length/3;
    const first=count();
    thigh(k,j,p);
    const shinStart=count();
    greave(k,j,p);
    const ankleStart=count();
    sole(k,j,p);
    k.legGroups.push({s:j,first,shinStart,ankleStart,last:count()});
  }
}

export function fieldHead(k,s){
  // The moving neck is already at (0,166.88,2.44) relative to the feet.
  const profile=issuePlate(s);
  k.at([0,-166.41,-2.44],[0,0,0],()=>helmet(k,profile));
}

export function fieldTorso(k,s){
  const p=issuePlate(s);
  if(p.t51)t51Torso(k);else torso(k,p);
  const tone=s.powered?0xffb656:0x563f2a;
  k.at([0,110.81,-28.24],[0,Math.PI,0],()=>{
    k.plate(0x32322c,metal,[0,0,0],7.51,3.1,2.77,.68);
    for(const x of [-1.81,0,1.81])k.stud(tone,s.powered?[.21,.13,.08,.68]:rubber,[x,0,1.52],.66,.33);
  });
}

export function fieldMantle(k,s,j){
  const p=issuePlate(s);
  // The rifleman braces the stock with elbows forward and in. The pivot
  // is closer to the spine than on the unarmed presentation rig.
  k.at([-j*1.21,5.38,1.11],[0,0,0],()=>{
    if(p.t51)t51Cap(k,j);
    else shoulder(k,p,j);
  },[.953,.971,.961]);
}

// Use the same scale for the high and low field rigs. The vambrace tapers
// early so that the trigger hand can bend at either of the rifle grips.
export function fieldSleeve(k,s,j,d,upper){
  const p=issuePlate(s);
  const base=upper?10.68:9.49,last=upper?8.74:6.34;
  const shell=p.t51?0x68866d:p.main;
  k.form(0x3c3b35,metal,[[.02*d,base-.83,base-.83],[.11*d,base,base],[.91*d,last,last],[.97*d,last*.92,last*.92]],.81);
  k.form(upper?p.trim:shell,paint,[[.151*d,base,base],[.19*d,base+.73,base+.73],
    [.38*d,base+.64,base+.64],[.76*d,last+1.13,last+1.13],[.819*d,last+.52,last+.52]],.764);
  for(const a of [.184,.787]){
    const r=base+(last-base)*a+1.32;
    k.tube(upper?0x8d836a:p.trim,metal,[0,a*d-1.13,0],[0,a*d+1.13,0],r,r,18);
    if(k.fine)k.tube(zinc,metal,[0,a*d-.55,0],[0,a*d-.09,0],r+.11,r+.11,20);
  }
  if(p.t51&&!upper)for(const [i,c] of [0x83382e,0xede1c4,0x243c5a].entries()){
    const y=d*.653+i*1.21;
    k.tube(c,paint,[0,y,0],[0,y+1.24,0],last+2.16-i*.083,last+2.14-i*.083,22);
  }
  if(!k.fine)return;
  for(const n of [-1,1]){
    const point=v=>[n*4.48,d*v,j*(base-1.57+(last-base)*v)];
    k.tube(0x433e35,metal,point(.12),point(.86),1.28);
    k.tube(zinc,chrome,point(.32),point(.68),1.39);
    k.tube(shell,paint,point(.17),point(.41),1.71);
    k.tube(0x625243,metal,point(.38),point(.42),1.89);
  }
  for(const n of [-1,1])k.at([n*(base+.35),d*.402,0],[0,n*Math.PI*.5,0],()=>{
    k.plate(shell,paint,[0,0,0],4.12,d*.381,2.81,.88);
    for(const y of [-1,1])nut(k,[0,y*d*.112,1.42],.74);
  });
}
