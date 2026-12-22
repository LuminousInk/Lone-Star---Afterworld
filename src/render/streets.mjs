import * as T from '../../vendor/three.module.min.js';
import {rust,iron,brick,slate,tar,cream,wood,ocher,amber,ivory,glass,patina,steel,drum,mast,salt} from './workyard.mjs';
import {wreckedFrontage} from './rubble.mjs';
import {REGIONS} from '../sim/canon_texas.mjs';
const {PI}=Math;
const signCache=new Map(),sheet=new T.PlaneGeometry();
function enamel(text,color,letters,aspect){
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=160;
  const g=canvas.getContext('2d'),hex=c=>'#'+new T.Color(c).getHexString();
  let seed=salt(text);
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  g.fillStyle=hex(color);g.fillRect(0,0,640,160);
  g.strokeStyle=hex(letters);g.lineWidth=4;g.strokeRect(10,10,620,140);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=g.strokeStyle;
  g.font='900 108px "Barlow Condensed",sans-serif';
  g.save();g.translate(320,84);
  g.scale(Math.min(560/g.measureText(text).width,4/aspect*1.25),1.22);
  g.fillText(text,0,2);g.restore();
  for(let i=0;i<3400;i++){
    const x=r()*640,y=r()*160,edge=Math.min(x,y,640-x,160-y);
    g.fillStyle=r()>.46?'#492410':'#252120';
    g.globalAlpha=(r()*.5+.38)*(edge>18?.5:1);
    g.fillRect(x,y,1+4*r()**2,(edge>17?1:3)+7*r()**4);
  }
  for(const x of [21,619])for(const y of [22,138]){
    g.globalAlpha=.83;g.fillStyle='#221d19';g.beginPath();g.arc(x,y,7,0,7);g.fill();
    g.fillStyle='#b9a478';g.beginPath();g.arc(x-1,y-2,4,0,7);g.fill();
  }
  const tex=new T.CanvasTexture(canvas);tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshLambertMaterial({map:tex,emissiveMap:tex,emissive:0x828282});
  mat.userData.keep=true;
  return mat;
}
export function sign(k,text,x,y,z,w,h,c=patina,font=ivory,roll=0){
  const key=[text,c,font,w/h].join('/');
  if(!signCache.has(key))signCache.set(key,enamel(text,c,font,w/h));
  const mesh=new T.Mesh(sheet,signCache.get(key));
  mesh.scale.set(w*.001,h*.001,1);
  mesh.position.set(x*.001,y*.001,(z+3)*.001);mesh.rotation.z=roll;
  k.extra.push(mesh);
  k.box(iron,x,y,z,w+3,h+3,5,[0,0,roll]);
}
export function utility(k,x,z,x1,z1,h=108){
  if(!k.land(x,z)||!k.land(x1,z1))return;
  const a=mast(k,x,z,h),b=mast(k,x1,z1,h*1.06);
  for(let i=0;i<3;i++){
    const dx=i===0?-19:19,up=i===2?-14:0;
    k.span(tar,[x+dx,a+up,z],[x1+dx,b+up,z1],1.38,14+2*i,9);
  }
}
export function cart(k,x,z,c=ocher,broken=true){
  const y=k.h(x,z);
  for(const i of [-1,1])for(const j of [-1,1]){
    const xx=x+27*i,zz=z+17*j;
    k.col(tar,xx,y+8,zz,10,7,[PI*.5,0,0]);
    k.col(iron,xx,y+8,zz+3.8*j,6.3,2,[PI*.5,0,0]);
    k.col(steel,xx,y+8,zz+4.7*j,3.3,2,[PI*.5,0,0]);
  }
  k.box(iron,x,y+13,z,84,10,33);
  k.box(c,x,y+21,z,84,11,38);
  k.box(tar,x-19,y+27,z,39,3,31);
  k.box(glass,x+9,y+34,z,31,18,32);
  for(const i of [-1,1]){
    k.box(c,x+9,y+34,z+i*16,3,19,3);
    k.box(iron,x+42,y+17,z+i*12,2,12,7);
    k.box(broken?steel:ivory,x+43,y+21,z+12*i,3,7,6,undefined,!broken);
    k.box(c,x+9+17*i,y+35,z,4,19,35,[0,0,-i*.29]);
    k.box(steel,x+42*i,y+11,z,6,5,40);
  }
  k.box(c,x+9,y+45,z,34,4,36);
  if(broken){
    k.box(rust,x+36,y+39,z,30,3,31,[0,0,.81]);
    k.box(iron,x+35,y+28,z,14,6,20);
  }
}
export function stall(k,x,z,canopy){
  const y=k.h(x,z);
  k.box(wood,x,y+13,z,65,26,34);
  k.box(steel,x,y+26,z,72,4,38);
  for(const i of [-1,1])for(const j of [-1,1])k.col(iron,x+30*i,y+29,z+j*16,1.6,61);
  for(let i=-3;i<=3;i++){
    const c=i%2?canopy:cream;
    k.box(c,x+i*11,y+61,z,11,3,52,[.21,0,0]);
    k.box(c,x+i*11,y+52,z+25,11,10,2,[.14,0,0]);
    k.box(wood,x+i*9,y+32,z+3,9,7,18);
    for(let j=0;j<2;j++)k.rock(j?0x899232:0xa95320,x+9*i,y+36,z+j*6,4,4,4);
  }
  k.lamp(x-27,y+43,z+17,5);
}
export function lantern(k,x,z,h=95,c=amber){
  const y=k.h(x,z);
  k.col(tar,x,y+h*.47,z,2.5,h);
  k.col(iron,x,y+11,z,4.4,25);
  k.bar(iron,[x,y+h*.78,z],[x+14,y+h*1.02,z],4);
  k.bar(iron,[x+12,y+h*1.02,z],[x+38,y+h*1.02,z],3.7);
  k.box(iron,x+32,y+h,z,20,6,8);
  k.box(c,x+32,y+h-4,z,16,4,7,undefined,true);
}
export function gate(k,r,walls,owner,dye=rust){
  const z=r*.87,h=walls?116:81;
  const title=({stockton:'FT. STOCKTON',junction:'EDEN',san_antonio:'THE ALAMO',abilene:'LONE STAR'})[k.id]||REGIONS[k.id].name.toUpperCase();
  for(const i of [-1,1]){
    const x=54*i;
    k.box(iron,x,h*.46,z,18,h+15,22);
    k.box(dye,x,h*.52,z+10,14,h*.92,6);
    for(let j=0;j<4;j++)k.box(tar,x,15+j*16,z+14,13,6,2,[0,0,-.45]);
    k.box(steel,x,h+4,z,25,6,29);
    k.lamp(x,h+9,z+2,8,amber);
    k.bar(iron,[x,h-21,z-9],[x*.55,h-2,z-9],5);
    k.bar(iron,[x,h*.68,z],[x+.064*i*r,0,z-23],6);
  }
  k.box(iron,0,h-1,z,121,8,13);
  sign(k,title,0,h+5,z+10,117,25,k.id==='stockton'?iron:0x26554b,k.id==='stockton'?0xc8ff5b:ivory,-.019);
  k.box(tar,0,h-12,z,72,3,7);
  for(const i of [-1,1])k.box(amber,i*21,h-14,z,23,3,4,undefined,true);
  k.col(iron,58,h+47,z-2,2.6,103);
  k.k.flags.push([.058,(h+96)*.001,(z-2)*.001,.073,owner]);
  if(walls)for(let i=-4;i<=4;i++)k.point(steel,i*11,h+24,z,3,23);
  k.fire(-72,k.h(-72,z+24)+19,z+24,.72);
  drum(k,-72,k.h(-72,z+24),z+24,rust,7);
  const y=k.h(79,z+18);
  for(const i of [0,1,2])k.box(wood,75+i*7,y+7+i*9,z+21,24,15,17,[0,.41*i,0]);
}
export function fortify(k,r,walls,owner,dye){
  const n=24,h=walls?78:43;
  wreckedFrontage(k,r,h,walls);
  for(let i=1;i<n;i++){
    if(i===12)continue;
    const a=i*Math.PI/12,x=r*Math.sin(a),z=r*.87*Math.cos(a);
    if(i===1||i===23||i===11||i===13)continue;
    const y=k.h(x,z);
    const rot=[0,a,0],Ht=h*(1+.24*(k.rand()-.5));
    const w=r*.27;
    k.box(i%3?iron:brick,x,y+Ht*.5-6,z,w,Ht+16,9,rot);
    k.box(i%5?rust:steel,x,y+Ht,z,w+1,6,14,rot);
    for(let j=-1;j<=1;j++){
      const b=a+j*.078;
      const u=(r+5)*Math.sin(b),v=(r*.87+5)*Math.cos(b);
      k.box(i%4?slate:steel,u,y+Ht*.46,v,r*.023,Ht+5,4.2,[0,b,0]);
    }
    if(walls||i%4===2){
      k.box(steel,x,y+Ht+8,z,9,19,15,rot);
      k.box(tar,x,y+Ht+8,z+7,6,4,5,rot);
      for(const j of [-1,1])k.col(iron,x+j*7,y+Ht+9,z,1.6,21);
      if(walls)k.box(dye,x,y+Ht-16,z,w*.7,11,12,rot);
    }
  }
  for(const i of [-1,1]){
    k.bar(iron,[i*58,h*.38,r*.87],[i*r*.51,h*.38,r*.75],h*.72);
    k.bar(steel,[i*58,h*.75,r*.87],[i*r*.51,h*.75,r*.75],6);
  }
  gate(k,r,walls,owner,dye);
}
