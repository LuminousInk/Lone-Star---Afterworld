import * as T from '../../vendor/three.module.min.js';
import {iron,slate,tar,cream,ocher,brick,mint,rust,steel,patina,wood,tin,ivory,amber,drum,fence} from './workyard.mjs';
import {sign,lantern} from './streets.mjs';
const {sin,cos,PI}=Math;
const rim=new T.TorusGeometry(1,.052,6,40);
const plate=new T.CylinderGeometry(1,1,1,40);
const steelBlue=0x37555a;
function ring(k,c,x,y,z,r){
  k.k.add(rim,c,x*.001,y*.001,z*.001,r*.001,r*.001,r*.001);
}
function disc(k,c,x,y,z,r,t){
  k.k.add(plate,c,x*.001,y*.001,z*.001,r*.001,t*.001,r*.001,[PI/2,0,0]);
}
// A rail-mounted round hatch. The striped locking dogs rotate around
// the hub, and the door rolls along a separate pair of runners.
function door(k,x,y,z){
  disc(k,iron,x,y,z,37,12);
  disc(k,steelBlue,x,y,z+6,34,3);ring(k,tin,x,y,z+7,32);
  for(let i=0;i<16;i++){
    const a=i*PI/8,j=sin(a),l=cos(a);
    k.box(i%2?ocher:iron,x+37*j,y+37*l,z,7,9,12,[0,0,-a]);
    k.col(steel,x+28*j,y+28*l,z+9,1.9,3,[PI/2,0,0]);
    if(i%2)k.box(slate,x+19*j,y+19*l,z+10,5,15,3,[0,0,-a]);
  }
  ring(k,tar,x,y,z+10,20);ring(k,ocher,x,y,z+12,16);
  disc(k,brick,x,y,z+10,12,4);disc(k,cream,x,y,z+13,9,4);
  k.box(iron,x,y,z+16,11,3,2);
}
function motor(k,powered){
  const x=77,z=79;
  k.box(iron,x,6,z,56,11,37);
  k.box(patina,x,21,z,50,25,25);k.box(ocher,x,34,z,53,4,28);
  for(let j=-4;j<=4;j++)k.box(tar,x+j*3.9,24,z+13,1.7,11,2);
  k.col(slate,x+17,50,z-5,4,33);k.col(tar,x+17,66,z-5,6,2);
  k.moving(x-17,22,z+18,h=>{
    ring(h,rust,0,0,0,15);
    for(let i=0;i<4;i++)h.box(iron,0,0,0,2.5,31,3,[0,0,PI/4*i]);
    disc(h,steel,0,0,0,5,6);
  },(o,time)=>{if(powered)o.rotation.z=time*3});
  if(powered){k.exhaust(x+17,69,z-5,.4);k.lamp(x+15,24,z+16,5,mint)}
  k.span(iron,[x-25,22,z],[30,27,19],4,11);
  k.span(brick,[x+25,11,z],[117,25,1],5,11);
}
export function stormEntrance(k,status,far){
  const refuge=status==='refuge',lost=status==='emptied';
  if(far){
    k.box(slate,0,38,-20,176,81,81);
    k.col(iron,0,48,23,59,25,[PI/2,0,0]);
    k.col(refuge?mint:lost?brick:ocher,0,48,37,35,12,[PI/2,0,0]);
    return;
  }
  // Cut into a pile of layered rock. The rear has vents, retaining
  // walls and a supply stack so that the silhouette holds up in orbit.
  k.box(slate,0,40,-49,182,100,101);
  k.box(steel,0,92,-44,180,9,93);
  for(let j=0;j<63;j++){
    const a=k.rand()*PI,d=80+k.rand()*46;
    k.rock([0x86583e,0xb7875a,0x71493b,0xc09b6f][j%4],cos(a)*d,4+k.rand()*16,-sin(a)*d,
      20+k.rand()*16,24+k.rand()*48,19+k.rand()*16,[k.rand(),k.rand(),k.rand()]);
  }
  for(const i of [-1,1]){
    k.box(steelBlue,79*i,47,3,49,101,21);
    for(let j=0;j<6;j++)k.box(iron,76*i,66+j*4,14,26,2.6,4);
    for(const z of [-66,-30,9])k.box(steel,100*i,42,z,14,100,19,[0,0,.22*i]);
    for(const z of [-62,-22]){
      k.col(iron,54*i,106,z,12,26);k.col(tar,54*i,119,z,14,3);
      k.col(steel,54*i,123,z,16,5);
    }
    k.box(iron,55*i,49,12,8,110,14);
    k.col(rust,97*i,51,20,4,89);
    for(const h of [21,73,93])k.col(iron,97*i,h,20,5,5);
  }
  k.box(tar,0,47,5,100,102,12);
  disc(k,0x171917,0,51,13,47,5);
  for(let i=0;i<32;i++){
    const a=i*PI/16,j=sin(a),m=cos(a);
    k.box(i%2?steel:slate,50*j,51+50*m,12,10,14,19,[0,0,-a]);
    k.box(i%4<2?ocher:tar,45*j,51+45*m,22,8,4,2,[0,0,-a]);
    if(!(i%2))k.col(iron,52*j,51+52*m,23,2,4,[PI/2,0,0]);
  }
  // Concrete stairs and railings follow the ground at the front of the diorama.
  for(let j=0;j<11;j++){
    const z=24+j*10,top=11-j+k.h(0,z)*j*.1;
    k.box(j%3?steel:slate,0,top-6,z,67,12,10);
    for(const i of [-1,1])if(!(j%2))k.col(rust,i*32,top+8,z,1.6,19);
  }
  for(const i of [-1,1]){
    k.bar(iron,[i*32,29,24],[i*32,18+k.h(0,124),124],2);
    k.box(iron,-33,51+i*42,27,158,4,5);
    for(let j=0;j<5;j++)k.box(slate,-100+j*31,51+i*42,29,3,7,2);
  }
  for(const i of [-1,1])k.box(iron,43*i,105,12,5,39,6);
  sign(k,lost?'DANGER':'INFIRMARY',0,118,21,118,25,lost?brick:0x225856,ivory,lost?-.19:-.012);
  k.box(steel,0,105,13,135,6,40);
  k.box(tar,0,100,32,61,5,6);
  k.lamp(-5,98,34,7,refuge?mint:lost?rust:amber);
  if(!lost){
    door(k,refuge?-72:0,51,32);
    motor(k,refuge);
    k.box(patina,73,51,19,20,22,14);k.box(tar,73,53,27,16,10,3);
    k.lamp(69,54,29,5,refuge?mint:amber);
    if(refuge){
      // Warm stairwell lights lead down to the medical station.
      for(let i=0;i<5;i++){
        k.box(0x75371b,0,19+i*4,18-i*.4,49-i*3,3,1);
        for(const j of [-1,1])k.box(amber,j*(23-i),19+i*4,19-i*.4,4,1.7,1,undefined,true);
      }
      ring(k,patina,0,51,17,29);
      k.box(mint,0,54,17,28,6,2,undefined,true);
      k.box(mint,0,54,17,6,28,2,undefined,true);
      lantern(k,-58,99,70);
      k.traffic.push([-2,117,4,46,2]);
    }else{
      k.box(0x386265,0,6,67,59,2,62);
      for(let j=0;j<3;j++)drum(k,-78+j*14,1,70+j*4,j%2?patina:rust,7);
      fence(k,[-118,39],[-70,111],5);
    }
  }else{
    k.bar(iron,[-80,9,67],[28,69,23],7);
    for(let j=0;j<38;j++){
      const x=k.rand()*147-76,z=k.rand()*48+29;
      k.rock(j%3?slate:brick,x,39*(1-Math.abs(x)/74)*k.rand(),z,10+k.rand()*25,
        10+k.rand()*18,12+k.rand()*11,[j,j*.4,k.rand()]);
    }
    k.box(steelBlue,76,7,91,54,11,23,[.13,.54,0]);
    k.box(wood,-64,9,99,33,19,24);
    k.span(iron,[96,66,15],[111,1,80],2,15);
  }
  for(let i=0;i<4;i++){
    const z=-56+i*30;
    k.box(iron,0,99,z,21,4,17);
    k.box(cream,0,102,z,16,3,2);
  }
}
