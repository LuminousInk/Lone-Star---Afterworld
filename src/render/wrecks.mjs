// Abandoned road traffic. All bodies, running gear and bent fixtures are
// part of the scenery. No wreck can receive orders or supply a free item.
import * as T from '../../vendor/three.module.min.js';
import {panel,bead} from './stamping.mjs';
import {Kit} from './miniatures.mjs';
const paint=[0x78442c,0x80543c,0x947342,0x456464,0x92836d,0x703f30,0x635343,0x675044];
const rust=0x824029,steel=0x65716b,iron=0x454844,ash=0x544b3d,tar=0x221f1d,glass=0x233333;
const {PI,sin,cos}=Math;

// One batch per stretch of highway. The vehicle is built in its own local
// coordinates, then rotated into the common buffer with the ground fittings.
export function scrapLot(batch,x,y,z,angle,rand,style){
  const k=new Kit(),turned=rand()<.159,truck=style===2;
  const color=paint[Math.floor(rand()*paint.length)],buried=rand()*.004;
  const roll=turned?PI*.493:(rand()-.5)*.18;
  const lean=(rand()-.5)*.14;
  const {box,tube,strut,skin}=tools(k);
  const axle=[0,0,PI/2],facing=[.5*PI,0,0];
  skin(iron,0,7.5,0,33,6.2,85);
  skin(color,0,12,-2,36,7.7,91);
  box(tar,0,16.1,-1,32,1.22,74);
  // The frame, a bare bench and steering column are visible through the openings.
  for(const j of [-1,1]){
    box(iron,j*11,4,1,2.3,3.1,72);
    strut(steel,[j*14,15,16],[j*12.2,31.6,5],1.65);
    strut(color,[j*16,15,-21],[j*12.2,31.6,-15],1.74);
    if(!truck)strut(color,[j*15.4,15,-31],[j*12.2,31.6,-16],2);
    box(rust,j*17.2,16,-17,2.6,7,17);
    if(j>0||rand()>.47){
      const swing=j<0&&rand()>.23?.86:0;
      const u=j*(17.31+9*sin(swing)),v=12-9*cos(swing);
      box(color,u,16.3,v,2.16,8.5,19,[0,-j*swing,0]);
      box(steel,u,21.1,v,1.8,.81,19,[0,-j*swing,0]);
      box(tar,u+j*1.2,18.3,v-5,1.08,1.7,3.86,[0,-j*swing,0]);
      if(rand()>.48)box(glass,u,22.5,v,1.01,2.47,15,[0,-j*swing,.08]);
    }
    for(const b of [-1,1]){
      if(rand()>.22){
        tube(tar,j*16,7,29*b,7.32,6.9,axle);
        tube(rust,j*19,7,29*b,4.15,1.73,axle);
        tube(iron,j*19.8,7,29*b,2.07,1.23,axle);
      }else tube(steel,j*15,6,29*b,3.27,3,axle);
      skin(color,j*15.5,14,29*b,7,4.4,21);
    }
    tube(iron,j*12.7,14,43.5,3.26,2.86,facing);
    tube(rand()<.59?tar:steel,j*12.7,14,45.13,2.41,1.28,facing);
    box(0x5b2519,j*12.4,13.5,-47.1,4.63,2.91,1.23);
  }
  skin(ash,0,18,-5,28,4,10);skin(ash,0,21.6,-8,28,8.1,3.4,[.16,0,0]);
  strut(iron,[-7,16,14],[-7,23.6,6],1.3);
  k.add(bead,tar,-.007,.0236,.006,.0036,.0036,.0036,[.52,0,0]);
  if(rand()>.14||truck)skin(color,0,31.3,-5,27,2.35,23,[lean*.85,0,roll*.022]);
  if(truck){
    box(color,0,18.8,-45,32,7.44,2.86);
    box(steel,0,24.5,-15,30,14.37,3.87);
    for(const i of [-1,1])box(color,16*i,19,-32,3.31,8.4,28);
  }else{
    skin(color,0,16.2,-35,29,3.65,23,[rand()*.27,0,0]);
    for(let i=0;i<3;i++)strut(iron,[i*7-8,31.4,-16],[i*7-8,21.5,-26],.68);
  }
  skin(tar,0,13,44,17.62,6.32,2.42);
  for(let i=-3;i<=3;i++)box(steel,i*2.23,13,45.58,.65,5.34,.87,[0,0,.07]);
  box(tar,0,16.3,31,23,4.9,19);
  skin(iron,0,20.2,31,11.6,4.86,13);
  const raised=style===1||rand()<.247;
  skin(color,0,raised?29.55:18.26,raised?23.87:29.46,29.9,2.65,26.34,[raised?-.97:.069,0,lean]);
  box(steel,0,7.5,45,36,3.3,3.2,[0,.067,.061]);box(rust,0,6,-47.5,36,3.2,4);
  const placement=new T.Object3D(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();
  placement.position.set(x,y-buried+(turned?.015:-.001),z);
  placement.rotation.set(lean,angle,roll,'YXZ');placement.updateMatrix();
  for(const {geo,parts} of k.parts.values())for(const [m,c] of parts){
    m.premultiply(placement.matrix).decompose(p,q,s);
    batch.add(geo,c,p.x,p.y,p.z,s.x,s.y,s.z,q);
  }
}
function tools(k){
  return {
    box:(c,x,y,z,w,h,d,rot)=>k.block(c,x*.001,y*.001,z*.001,w*.001,h*.001,d*.001,rot),
    skin:(c,x,y,z,w,h,d,rot)=>k.add(panel,c,x*.001,y*.001,z*.001,w*.001,h*.001,d*.001,rot),
    tube:(c,x,y,z,r,h,rot)=>k.cylinder(c,x*.001,y*.001,z*.001,r*.001,h*.001,rot),
    strut:(c,a,b,w)=>k.beam(c,a.map(v=>v*.001),b.map(v=>v*.001),w*.001)
  };
}
