// The wheel in the red jungle and its close-up use exactly the same tool
// drawings. +Z faces the visitor. The radius to the top of a tooth is 100.
// 25 is the scenario's art direction for Eden, not a state ID or a wiki fact.
import * as T from '../../vendor/three.module.min.js';
import {PI,TAU,sin,cos,metal,rubber,copper,paint,scaleColor} from './figures/sculpt.mjs';

export const EDEN_DOOR='25';
export const wheelRadius=100;
const back=0x201f1c,oil=0x312821,rust=0x844028,steel=0x746d5e,brass=0xb58b49,
  sun=0xe8a52d,blue=0x243e47,face=0xffdc73,tin=0xb0a992,ink=0x191714;
const worn=[.48,.52,.767,0],milled=[.32,.72,.38,0],ceramic=[.552,.18,.268,.024];
const Z=[0,0,0];
function disc(m,c,f,r,z,d,n=80,x=0,y=0){
  const count=m.fine?n:Math.max(6,Math.round(n*.5));
  m.put(new T.CylinderGeometry(r,r,d,count).rotateX(PI/2),c,f,[x,y,z]);
}
// Traverse from the rear inner bore, around the back, then along the
// outside and back to the front lip. Corners have a separate catch-light.
export function turn(m,c,f,section,n=96){
  const r=new T.LatheGeometry(section.map(([r,z])=>new T.Vector2(r,z)),m.fine?n:n>>1);
  m.put(r.rotateX(PI/2),c,f);
}
function land(m,c,f,lo,hi,z,h,bevel=.53,n=96){
  const b=Math.min(bevel,(hi-lo)*.4,h*.4);
  turn(m,c,f,[[lo,z],[hi,z],[hi,z+h-b],[hi-.12*b,z+h-.55*b],
    [hi-b,z+h],[lo+b,z+h],[lo,z+h-b],[lo,z]],n);
}
function head(m,x,y,z,r,wear=false){
  disc(m,back,rubber,r*1.452,z,.45*r,12,x,y);
  disc(m,wear?rust:tin,worn,r,z+r*.396,r*.93,6,x,y);
  if(m.fine)disc(m,wear?oil:steel,metal,r*.696,z+r*.809,r*.18,6,x,y);
}
function pressed(m,path,d,round,c,f,pos,size,angle=0){
  const g=new T.ExtrudeGeometry(path,{depth:d,steps:1,curveSegments:m.fine?8:3,bevelEnabled:!!round,
    bevelThickness:round,bevelSize:round,bevelSegments:m.fine?2:1});
  // Three's extrusion uses world-space UVs. Reproject the stamp so its
  // face retains a smooth edge instead of being polished in its entirety.
  const a=g.attributes.position,t=g.attributes.uv;
  g.computeBoundingBox();const B=g.boundingBox,ext=B.getSize(new T.Vector3());
  for(let i=0;i<t.count;i++)t.setXY(i,(a.getX(i)-B.min.x)/ext.x,(a.getY(i)-B.min.y)/ext.y);
  m.put(g,c,f,pos,[0,0,angle],[size,size,1]);
}
// Cast road numerals. These are outlines, so a machine without system
// typefaces and a grazing view of the chamfer give the same result.
function numberPath(digit){
  const s=new T.Shape();
  if(digit==='2'){
    s.moveTo(-12,7);s.lineTo(-12,11);
    s.bezierCurveTo(-12,23,12,23,12,11);
    s.bezierCurveTo(12,3,7,0,3,-4);
    s.lineTo(-4,-11.6);s.lineTo(12,-11.6);s.lineTo(12,-18.5);s.lineTo(-12,-18.5);
    s.lineTo(-12,-11);s.lineTo(-.8,1.5);
    s.bezierCurveTo(2.9,5.7,4,6.8,4,10.4);
    s.bezierCurveTo(4,14.7,-4.1,14.6,-4.1,10.4);s.lineTo(-4.1,7);s.closePath();
  }else if(digit==='5'){
    s.moveTo(-10.9,19);s.lineTo(11.1,19);s.lineTo(11.1,12.2);s.lineTo(-4,12.2);
    s.lineTo(-4.5,5.3);s.bezierCurveTo(2.3,9.4,12.2,7.6,12.2,-3.6);
    s.lineTo(12.2,-9.1);s.bezierCurveTo(12.2,-23.6,-12.3,-23.6,-12.3,-10);
    s.lineTo(-12.3,-7);s.lineTo(-4.5,-7);s.lineTo(-4.5,-9.1);
    s.bezierCurveTo(-4.5,-14.7,4.3,-14.2,4.3,-9.1);s.lineTo(4.3,-3.1);
    s.bezierCurveTo(4.3,2,-3.6,2.2,-4.6,-2.1);s.lineTo(-11.9,-1.3);s.closePath();
  }else throw new Error('No pattern for '+digit);
  return s;
}
export function insignia(m,digits=EDEN_DOOR,z=26){
  // The digits rise about 14% of the wheel diameter. Preserve a band of
  // worn enamel around the casting instead of filling the whole hub.
  const step=29.4,scale=.72;
  for(let j=0;j<digits.length;j++){
    const x=(j-(digits.length-1)/2)*step*scale,path=numberPath(digits[j]);
    if(m.fine)pressed(m,path,1.062,.637,ink,metal,[x,-.825,z-.11],scale*1.022);
    pressed(m,path,1.036,.42,face,ceramic,[x,0,z+.5],scale);
  }
}
export function vaultWheel(m){
  const tooth=new T.Shape();
  tooth.moveTo(-19.34,79.3);tooth.lineTo(-13.9,98.22);tooth.lineTo(-11.7,99.3);
  tooth.lineTo(11.5,99.3);tooth.lineTo(13.95,98.2);tooth.lineTo(19.27,79.3);tooth.closePath();
  disc(m,oil,metal,84.6,-4.8,19.2);
  land(m,steel,metal,76.7,86.9,-9,15.3,1.4);
  for(let i=0;i<9;i++)m.at(Z,[0,0,i*TAU/9],()=>{
    pressed(m,tooth,20,1.1,scaleColor(steel,.881+.12*cos(i*7.361)),metal,[0,0,-11.14],1);
    if(m.fine){
      m.box(back,metal,[0,93.3,10],[18.85,5.9,.9],Z,.53);
      m.box(i===2?rust:brass,worn,[0,93.3,10.651],[16.42,3.63,1.066],Z,.51);
      for(let d of [-1,1])head(m,12*d,86,10.07,1.68,i%3===0);
    }
  });
  disc(m,back,metal,84.951,5.165,9);
  turn(m,0xa16e34,worn,[[73,6],[86.26,5.8],[86.26,8.9],[82.7,12.62],[79.8,12.62],[78.56,12.29],
    [76.8,10.77],[74.61,10.77],[74,9.3],[73,6]]);
  land(m,back,rubber,71.5,77.4,9.2,2);
  land(m,steel,metal,69,73.5,9.5,3.1,.78);
  disc(m,0x4a463b,metal,69.2,10.23,1.9);
  for(let i=0;i<9;i++)m.at(Z,[0,0,TAU*(i+.5)/9],()=>{
    m.box(oil,rubber,[0,63.458,11.9],[18.34,26.87,1.48],Z,.571);
    m.box(i%3?steel:0x95784d,metal,[0,64.19,14.38],[15.08,27.65,6.24],Z,1.57);
    m.box(back,worn,[0,64.26,17.2],[8.4,18.181,1.338],Z,.46);
    m.box(i===1?rust:sun,worn,[0,65.1,18.13],[5.68,13.1,.741],Z,.42);
    if(!m.fine)return;
    for(let j of [-1,1]){
      m.box(tin,milled,[j*6.21,65.6,17.344],[1.16,19.162,.87],Z,.27);
      head(m,j*12.882,79.46,12.42,1.722,i%4===0);
      head(m,j*4.291,74.8,17.591,1.115);
      for(let a=0;a<3;a++)m.box(a%2?rust:0x7d7661,metal,[j*(10.8+a*2.74),62.118,12.82],
        [1.73,19.2,1.85],[0,0,-j*(.151+.045*a)],.425);
    }
    head(m,0,80.5,12.7,2.89,i===1||i===5);
  });
  disc(m,back,metal,56.44,14.7,7.13);
  turn(m,steel,metal,[[43,14.3],[57.8,14.3],[57.8,17.57],[55.2,21.65],[53.4,22.2],[49.6,22.2],
    [49.4,21.36],[44,20.4],[43,14.3]]);
  land(m,ink,rubber,45.7,50.1,19.9,3.11,.72);
  land(m,sun,worn,43.5,48.56,22.1,4.345,.941);
  land(m,back,rubber,41.8,44.39,22.5,3.46,.7);
  disc(m,blue,[.571,.33,.45,0],42.916,23.195,4.016,112);
  if(m.fine){
    land(m,brass,copper,40.62,41.323,24.9,.54);
    for(let i=0;i<27;i++){
      const a=(i+.5)*TAU/27;
      head(m,52.6*sin(a),52.6*cos(a),22.31,1.435,i%5===0);
    }
    for(let j of [-1,1]){
      m.box(0x9b8c5d,milled,[0,j*27.16,25.47],[13.65,1.2,.49],Z,.24);
      for(let i of [-1,1])m.box(0x9b8c5d,milled,[9.47*i,j*27.16,25.47],[2.36,1.2,.49]);
    }
  }
  insignia(m,EDEN_DOOR,25.3);
}
