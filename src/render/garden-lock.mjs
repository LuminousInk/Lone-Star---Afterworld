import * as T from '../../vendor/three.module.min.js';
import {Foundry} from './forgework.mjs';
import {EDEN_DOOR,turn,vaultWheel} from './vault-wheel.mjs';
import {PI,TAU,sin,cos,scaleColor,metal,rubber,copper,paint,cloth,lamp} from './figures/sculpt.mjs';

const ore=0x44332b,soot=0x292825,dust=0x897865,clay=0x755141,moss=0x505633,
  rock=0x847963,iron=0x434543,tin=0xb5b2a2,brass=0xc99b52,amber=0xf3891e,
  rust=0xa94422,black=0x141917,cream=0xdccc9f,green=0x355349;
const cast=[.87,.026,.62,0],bark=[.846,0,.37,0],shade=[.38,.37,.12,0],arc=[.2,.028,0,2.8];
const sides=[-1,1],Z=[0,0,0],rockShape=new T.DodecahedronGeometry(1,1);
{
  const p=rockShape.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const dx=1+.19*sin(x*6+z*8.3+y*5.1)+.106*cos(7.3*x+3.6*y-5.6*z);
    p.setXYZ(i,x*dx-.22*y,y*dx+.091*z,z*dx);
  }
  rockShape.computeVertexNormals();
}
function mount(m){
  // Reinforced tunnel lining and the plate the rolling wheel bears against.
  m.tube(soot,cast,[0,0,-152],[0,0,-27],118,116,64);
  turn(m,rock,cast,[[90,-48],[129,-48],[129,-31],[122,-22],[99,-22],[90,-48]]);
  turn(m,iron,metal,[[82,-28],[114,-28],[114,-13],[111,-11],[96,-11],[95,-6],[82,-6],[82,-28]]);
  turn(m,black,rubber,[[68,-11],[100,-11],[100,-3],[85,-3],[85,-7],[68,-7],[68,-11]]);
  turn(m,brass,paint,[[104,-12],[106,-12],[106,-7],[105,-5],[104,-6],[104,-12]]);
  for(let i=0;i<36;i++){
    const r=i*TAU/36;
    m.at(Z,[0,0,-r],()=>{
      m.box(i%4===1?clay:rock,cast,[0,120,-65],[20.6,14.43,97+(i%4)*2.77],Z,2.11);
      m.box(i%3===0?ore:iron,metal,[0,110,-5],[17.198,9.63,14.666],Z,1.593);
      m.box(i%4?rock:dust,metal,[0,110,2],[6.248,5.2,3.35],Z,.71);
      m.tube(i%3?tin:rust,metal,[0,110,3.41],[0,110,5.64],1.856,1.856,6);
      if(i%4===2){
        m.box(soot,metal,[0,120,2.35],[22.5,11.162,11.1],Z,1.32);
        m.box(iron,metal,[0,119.36,7.402],[21.13,8.733,5.04],Z,1.16);
        for(let s of sides){
          m.box(i===6?rust:amber,i%3===0?metal:lamp,[s*4.594,119.12,10.22],[7.34,2.206,1.51]);
          m.box(soot,rubber,[s*4.498,119,11.512],[1.034,3.429,1.102]);
        }
      }
    });
  }
  m.box(soot,cast,[0,-113,3],[257,21,84],Z,3.09);
  for(let j=-4;j<=4;j++)m.box(j%3?iron:ore,metal,[j*22.18,-100,4],[21,8,53],Z,1.186);
  for(let j of sides){
    m.box(tin,metal,[0,-95,22*j],[233,4,3.771],Z,1.174);
    m.box(black,metal,[j*113,-87,-22],[26,24,64],Z,3.37);
    m.tube(iron,metal,[j*113,-74,-22],[j*113,-13,-22],9.23);
    m.tube(tin,metal,[j*113,-14,-22],[j*113,7,-22],4.4);
    for(let y of [-67,-55,-21,-12,8])
      m.tube(y%3?brass:ore,metal,[j*113,y,-22],[j*113,y+4,-22],10.643);
  }
}
function relay(m,side){
  m.at([side*131,5,-13],[0,side*.22,.093*side],()=>{
    m.box(ore,metal,Z,[20.776,41.37,16.967],Z,3.1);
    m.box(iron,metal,[0,3,7.342],[17.27,29.441,5.944],Z,2.148);
    m.tube(black,rubber,[0,7,7.5],[0,7,11.68],7.552,7.332,22);
    m.oval(side>0?0xff4815:0x39271e,side>0?arc:shade,[0,7.02,10.867],[5.97,5.97,4.541]);
    for(let i=-1;i<=1;i++)m.curve(iron,metal,[[i*3.34,-2.31,10],[i*3.34,-1,16],[i*3.34,14,16],[i*3.34,17,11]],.642,7,5);
    for(let i=0;i<4;i++)m.box(black,rubber,[0,-6-i*2.3,10],[12,1.266,1.420]);
    m.curve(soot,rubber,[[0,-18,0],[4*side,-24,6],[.6,-43,10],[5.5*side,-74,3],[2*side,-113,21]],2.67);
    m.curve(tin,metal,[[.172,-18,3.6],[3.085*side,-26,9],[2.378*side,-64,17],[4*side,-83,13]],1.251,11,7);
  });
}
function terminal(m){
  m.at([85,-85,58],[-.059,-.56,.04],()=>{
    m.box(soot,metal,[0,-14,-3],[17.56,32,15.519],Z,1.98);
    m.box(green,paint,[0,1,0],[25.12,23.389,22.13],Z,3.087);
    m.box(green,paint,[0,-6.8,10.541],[27,9.428,17.23],[.367,0,0],1.82);
    m.box(black,rubber,[0,3.02,11.18],[17.761,12.23,2.694],Z,1.28);
    m.oval(0x2d8465,shade,[0,3,12.32],[8.36,5.471,1.173]);
    for(let j=0;j<6;j++)m.box(0x92ed9e,lamp,[-2.09+(j%2),.203+j,13.415],[4.84+j%3,.442,.52]);
    for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)m.box(i===3?rust:cream,paint,[i*2.85,-2.17-.854*j,11.974+2.4*j],
      [2.516,.932,1.974],[.34,0,0]);
    m.curve(soot,rubber,[[0,-3,-5],[18,-6,5],[12,-29,6],[8,-30,-14],[5,-22,-18],[13,-24,-39]],1.56,20,8);
  });
}
function flutes(m,r){
  // Spalled concrete in long formwork courses. Rock is laid back from
  // the face, with a broken gap for the side control panels.
  for(let i=-3;i<=3;i++){
    for(let j=0;j<4;j++){
      const y=62+26*j-6*Math.abs(i)-r()*9;
      m.put(rockShape,scaleColor(i%2?rock:dust,.67+r()*.553),cast,
        [32.565*i+13*r(),y-8,-85-r()*52],[.11*r(),r()*2.458,i*.073],[32+r()*17,23+r()*12,45+r()*21]);
    }
  }
  for(let j of sides){
    const x=127.23*j;
    m.box(dust,cast,[x,-32,-74],[40,172,123],Z,4.14);
    for(let i=0;i<20;i++){
      const y=142-r()*274,z=-156+r()*108;
      const k=143-Math.max(0,y*.16)+r()*15;
      m.put(rockShape,scaleColor(i%2?rock:moss,.61+r()*.661),cast,
        [k*j,y-13,z],[.23*r(),r()*4.423,-j*.273],[28+r()*20,23+r()*20,21+r()*20]);
    }
    for(let i=0;i<67;i++){
      const y=i<29?-113+10*r():-123+r()*57;
      const x=j*(i<29?75*r()+43:140+r()*35);
      const z=i<29?r()*41+41:-59+r()*112;
      const size=2+Math.pow(r(),3)*10;
      m.put(rockShape,scaleColor(i%3?clay:rock,.49+r()*1.06),cast,
        [x,y,z],[r()*.3,r()*PI,r()*.4],[size*1.324,size*.87,size*1.041]);
    }
  }
}
const lines=[
  [[-93,156,-68],[-102,106,-37],[-76,90,1],[-81,53,16],[-89,28,18],[-104,-3,12],[-86,-47,13],[-94,-86,26],[-138,-117,63]],
  [[-39,137,-11],[-23,116,13],[-46,95,20],[-48,65,24],[-53,46,20],[-68,18,13],[-66,-7,20]],
  [[92,141,-99],[68,124,-13],[79,99,2],[101,79,13],[127,40,4],[118,-7,9],[135,-62,25],[115,-90,22],[122,-117,84]],
  [[84,104,-1],[68,87,18],[67,64,19],[81,39,24],[74,23,22],[79,9,22]],
  [[-144,59,-57],[-132,27,2],[-115,-5,31],[-133,-63,51],[-116,-91,62],[-67,-113,84],[-24,-117,64]],
  [[111,-113,122],[77,-104,107],[63,-109,86],[42,-92,56],[40,-79,35],[56,-57,20],[47,-27,23]]
];
function knot(m,r,points,radius){
  const n=Math.max(12,points.length*5);
  const vine=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  const {normals,binormals}=vine.computeFrenetFrames(n,false);
  const path=vine.getPoints(n);
  const twig=(t,phi,d)=>{
    const i=Math.round(t*n),p=path[i].clone(),f=phi+t*12;
    return p.addScaledVector(normals[i],sin(f)*d).addScaledVector(binormals[i],cos(f)*d).toArray();
  };
  m.patch(ore,bark,10,n,(u,t)=>twig(t,-TAU*u,radius*(1.01-t*.92)*(.9+.086*cos(u*TAU*3)+.053*r())));
  for(let j=0;j<5;j++){
    const a=r()*TAU;
    const wire=path.map((p,i)=>twig(i/n,a,radius*(.9-.833*i/n)));
    m.curve(j===1?0x761d11:j%2?0x472718:0x66452d,bark,wire,(.06+.11*r())*radius,n,5);
  }
}
export function distantGarden(k){
  const m=new Foundry(false);
  m.at([-1.08,115.2,56.77],[.009,-.017,-.056],()=>vaultWheel(m));
  const wheel=m.assemble('Eden • rolling seal '+EDEN_DOOR,false);
  wheel.userData.vaultNumber=EDEN_DOOR;
  wheel.castShadow=false;
  k.extra.push(wheel);
  k.col(rock,0,110,-56,125,179,[PI/2,0,0]);
  for(const s of sides)k.rock(moss,s*96,111,-64,66,132,79,[0,.17,s*.1]);
}
export function ironGarden(k){
  let seed=29107;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const m=new Foundry();
  m.at([0,115,46],Z,()=>{
    mount(m);
    m.at([-1.08,.2,10.77],[.009,-.017,-.056],()=>vaultWheel(m));
    relay(m,1);relay(m,-1);terminal(m);
    flutes(m,rand);
    lines.forEach((p,i)=>knot(m,rand,p,i%2?3.72:6.51));
  });
  const door=m.assemble('Eden • rolling seal '+EDEN_DOOR);
  door.userData.vaultNumber=EDEN_DOOR;
  k.extra.push(door);
  k.lamps.push([133,126,47]);
}
