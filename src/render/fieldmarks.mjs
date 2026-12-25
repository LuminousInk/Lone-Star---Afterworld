// Remote work sites. An exhausted site loses its movable machinery.
// A restored one runs again and gains a lit camp and a visible water tank.
import {rust,iron,brick,slate,tin,tar,cream,wood,ocher,amber,ivory,glass,mint,
  patina,steel,olive,shack,drum,fence,derrick,mast} from './workyard.mjs';
import {grain} from './elevator.mjs';
import {REGIONS} from '../sim/canon_texas.mjs';

const {PI,sin,cos}=Math;
function pump(k,open,picked){
  k.box(iron,0,1,0,151,12,55);
  for(const i of [-1,1]){
    for(const j of [-1,1])k.bar(iron,[j*36,4,i*17],[0,90,i*12],8);
    k.bar(slate,[-22,41,i*16],[20,40,i*16],5);
    k.col(steel,-49,28,i*19,22,5,[PI/2,0,0]);
    k.box(rust,-49,25,i*22,13,27,4,[0,0,-.5]);
    k.bar(iron,[-55,18,i*23],[-55,90,i*13],5);
  }
  k.col(steel,0,91,0,9,46,[PI/2,0,0]);
  if(!picked){
    k.moving(0,90,0,p=>{
      p.box(rust,1,0,0,142,14,20);p.box(iron,1,0,0,142,6,22);
      p.box(rust,69,-9,0,18,49,27,[0,0,-.18]);
      p.box(amber,64,16,0,26,9,27,[0,0,.22]);
      p.box(slate,-57,0,0,16,23,29);
      p.lamp(65,22,1,5,open?mint:amber);
    },(o,t)=>{o.rotation.z=open?.259*sin(t*1.31):-.215});
    k.moving(75,64,0,p=>p.col(iron,0,-32,0,2,79),
      (o,t)=>{o.position.y=.065+(open?.019*sin(t*1.31):-.016)});
  }
  k.col(steel,75,12,0,7,34);
  derrick(k,-43,-64,0,151,19);
  drum(k,16,0,39);drum(k,33,0,45,iron);
}
function yard(k,open,picked){
  for(const z of [-56,12]){
    for(let i=-6;i<=6;i++)k.box(wood,i*20,3,z,9,8,54);
    for(const s of [-1,1])k.box(slate,0,9,z+16*s,259,5,4);
  }
  for(const [x,z,c] of [[-14,-56,patina],[31,12,rust]]){
    for(const i of [-1,1])for(const j of [-1,1]){
      k.col(tar,x+i*41,18,z+14*j,10,8,[PI/2,0,0]);
      k.col(iron,x+i*41,18,z+20*j,6,3,[PI/2,0,0]);
    }
    k.box(iron,x,24,z,128,10,50);
    if(picked&&z>0)continue;
    k.box(c,x,52,z,122,52,48);
    k.box(steel,x,80,z,128,5,49);
    for(let i=-5;i<=5;i++)k.box(brick,x+i*11,51,z+25,2.3,50,3);
    k.box(iron,x,52,z+26,42,47,4);
    k.box(z>0?tar:tin,x,52,z+28,33,42,2);
    k.box(cream,x+42,63,z+27,14,9,2);
  }
  const y=mast(k,-84,47,127);
  k.box(iron,-84,y+2,48,18,44,11);
  for(const h of [-9,6])k.lamp(-84,y+h,54,11,open?mint:0xf64b23);
}
function range(k,open,picked){
  fence(k,[-86,76],[74,76]);fence(k,[-86,76],[-86,-53]);
  shack(k,4,-29,109,67,58,brick);
  k.box(rust,8,30,7,49,51,4);
  for(const i of [-1,1])k.bar(cream,[8+22*i,8,10],[8-22*i,51,10],4);
  k.box(wood,75,27,47,7,61,7);k.box(wood,6,27,47,7,61,7);
  k.box(cream,40,59,47,82,12,6);k.bar(wood,[8,36,47],[30,56,47],5);
  if(!picked)for(let i=0;i<3;i++)k.col(ocher,-57+20*i,12,32,13,19,[0,0,PI/2]);
}
function spring(k,open,picked){
  k.col(steel,-31,21,13,41,44);k.col(iron,-31,43,13,43,7);
  k.col(open?patina:tar,-31,47,13,38,3);
  for(let i=0;i<8;i++)k.box(iron,-31+39*sin(i*PI/4),23,13+39*cos(i*PI/4),5,48,5,[0,i*PI/4,0]);
  derrick(k,39,-23,1,139,23);
  k.box(iron,39,142,-18,14,17,28);
  if(!picked)k.moving(39,142,1,p=>{
    for(let i=0;i<14;i++){
      const t=i*PI/7,s=sin(t),c=cos(t);
      p.bar(iron,[0,0,0],[49*s,49*c,0],2);
      p.box(i%4?tin:rust,34*s,34*c,0,12,28,3,[0,.41,-t]);
    }
    p.col(rust,0,0,6,8,12,[PI/2,0,0]);
  },(o,t)=>{o.rotation.z=-(open?1.11*t:.21)});
  k.bar(steel,[32,67,1],[-35,67,1],6);k.bar(steel,[-33,68,1],[-33,55,1],6);
}
function ford(k,open,picked){
  for(const j of [-1,1]){
    for(const i of [-1,1])k.box(steel,i*101,0,j*35,22,70,18);
    k.box(iron,0,31,j*36,237,10,8);k.box(rust,0,93,j*36,155,8,7);
    for(let i=-3;i<3;i++){
      const a=31*i;
      k.bar(i%2?rust:brick,[a,i%2?35:95,36*j],[a+31,i%2?95:35,36*j],5);
    }
    k.bar(iron,[-110,32,j*36],[-73,93,j*36],8);
    k.bar(iron,[110,32,j*36],[73,93,j*36],8);
  }
  for(let i=-9;i<=9;i++)if(open||i%5!==1)k.box(wood,i*12,32,0,11,6,67);
  if(!picked)for(const x of [-69,69])k.bar(iron,[x,95,-37],[x,95,37],6);
  k.box(iron,0,8,0,68,12,169);
  if(open)for(let j=0;j<6;j++)k.box(patina,0,14,72-30*j,60,2,31);
}
function pass(k,open,picked){
  for(const x of [-1,1])for(const z of [-1,1]){
    k.bar(wood,[x*36,0,z*36],[x*30,122,z*30],6);
    k.bar(wood,[x*36,20,z*36],[-x*30,101,z*30],4);
    k.bar(wood,[x*30,102,z*30],[x*36,13,-z*36],4);
  }
  k.box(iron,0,122,0,102,8,94);k.box(wood,0,143,0,75,43,68);
  k.box(glass,0,156,0,77,19,70);k.point(picked?wood:rust,0,178,0,66,27);
  k.bar(wood,[-38,2,41],[-29,122,40],4);k.bar(wood,[-16,2,41],[-7,122,40],4);
  for(let j=1;j<=11;j++)k.box(wood,-27+j*.75,j*10,41,25,3,3);
  for(const i of [-1,1]){
    k.box(cream,36*i,154,34,5,21,4);
    k.lamp(i*33,171,38,6,open?mint:amber);
  }
}
function mill(k,open,picked){
  shack(k,2,-21,137,65,61,slate);
  k.box(iron,-16,24,25,34,41,19);
  if(!picked){
    k.col(tin,-19,47,24,28,4,[PI/2,0,0]);
    for(let i=0;i<16;i++)k.box(steel,-19+28*sin(i*PI/8),47+28*cos(i*PI/8),24,6,7,4,[0,0,.57-i*PI/8]);
    k.col(rust,-19,47,28,7,9,[PI/2,0,0]);
  }
  for(let i=0;i<3;i++)for(let j=0;j<4-i;j++){
    const z=50+j*14+7*i;
    k.col(wood,12,9+i*13,z,7,106,[0,0,PI/2]);
    k.col(cream,66,9+i*13,z,6,3,[0,0,PI/2]);
  }
  k.col(iron,51,65,-42,9,143);k.col(rust,51,141,-42,11,5);
  if(open)k.exhaust(51,145,-42,1.35);
}
function relay(k,open,picked){
  derrick(k,-21,-17,0,205,35);
  for(let i=0;i<3;i++){
    k.box(rust,-21,151+18*i,-17,73-i*11,4,5);
    for(const s of [-1,1])k.col(cream,-21+(36-i*5)*s,155+18*i,-17,3,21);
  }
  k.col(slate,38,40,36,8,80);
  if(!picked)k.moving(38,73,36,p=>{
    p.point(tin,0,7,0,43,26,[2.18,0,0]);
    p.bar(iron,[0,0,0],[0,37,56],4);p.lamp(0,37,56,8,mint);
  },(o,t)=>{o.rotation.y=open?.93*sin(t*.51):.26});
  k.box(wood,-36,20,39,63,41,36);k.box(rust,-36,42,39,70,5,40);
}
function coast(k,open,picked){
  k.box(steel,0,11,0,82,22,83);k.col(cream,0,74,0,31,119);
  for(let i=0;i<2;i++)k.col(rust,0,49+i*59,0,32,25);
  k.col(iron,0,137,0,38,9);
  k.col(picked?iron:open?ivory:amber,0,158,0,21,36);
  k.point(rust,0,187,0,34,35);
  for(let i=0;i<8;i++)k.col(iron,23*sin(i*PI/4),157,23*cos(i*PI/4),2,41);
  for(const j of [-1,1])k.box(wood,0,18,j*27,191,8,9);
  if(!picked)k.moving(0,157,0,p=>p.lamp(0,0,22,20,ivory),(o,t)=>{o.rotation.y=t*.9});
}

export const designs={grain,pump,yard,range,spring,ford,pass,mill,relay,coast};
function hearth(k,x,z){
  const y=k.h(x,z);
  k.col(tar,x,y+.161,z,14.17,.95);
  for(let j=0;j<13;j++){
    const angle=j*Math.PI*2/13;
    k.rock(j%4?slate:iron,x+Math.sin(angle)*13,y+1,z+Math.cos(angle)*13,
      3.53+j%2,3.38+(j%3)*.42,3.67,[j*.17,angle,.33*j]);
  }
  for(let j=0;j<7;j++){
    const t=j*Math.PI*2/7,c=Math.sin(t),d=Math.cos(t);
    const a=[x+9*c,y+1.763,z+9*d];
    k.col(j%2?wood:tar,x+c*5,y+4+j%2,z+d*5,1.71,12.7,[-.77*d,.07,.77*c]);
    k.bar(j%2?brick:tar,a,[x-3*d,y+5,z+3*c],2.32);
    k.box(j%2?0xcd441a:amber,x+c*5,y+2.461,z+d*5,2.28,1.691,2.05,[.24,t,.17],true);
  }
  k.fire(x,y+3.5,z,.824);
}
export function fieldMark(k,state){
  const picked=state==='stripped',open=state==='restored';
  designs[REGIONS[k.id].site](k,open,picked);
  if(open){
    shack(k,92,-63,65,52,38,patina);
    drum(k,91,k.h(91,48),48,patina,15);drum(k,69,k.h(69,63),63,patina,10);
    hearth(k,-75,64);
  }else if(picked){
    for(let i=0;i<10;i++){
      const x=160*k.rand()-80,z=68+30*k.rand();
      k.rock(i%2?brick:iron,x,k.h(x,z),z,13,11,9,[0,k.rand()*3,0]);
    }
  }else drum(k,-82,k.h(-82,53),53,olive);
}
