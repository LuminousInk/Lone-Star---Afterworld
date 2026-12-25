// Salvaged roadblocks. Clusters are arranged on one shoulder, leaving
// the approach open to a cart, a line of sight and the banner's swing.
import {iron,rust,slate,tar,tin,cream,wood,steel,brick,amber,olive,ocher,patina,
  salt,drum} from './workyard.mjs';
import {stream} from './understory.mjs';
const {sin,cos,PI}=Math;
const barrel=0x79412e,zinc=0xb3a588,wire=0x292c2a,faded=0xb19c68;
const sides=[-1,1],point=[PI*.5,0,0],right=[0,0,PI*.5];
function pulley(k,x,y,z){
  k.col(tar,x,y,z,7.4,5.4,point);
  k.col(slate,x,y,z+2,6.6,4.22,point);
  k.col(iron,x,y,z+4.21,4.15,2.4,point);
  k.col(zinc,x,y,z+6,2.35,3.1,point);
  k.bar(wire,[x-8,y,z],[x-8,9,z],1);
  k.bar(tin,[x+8,y,z],[x+8,y-30,z],.94);
  k.loop(iron,x+8,y-34,z,3.3);
}
function flare(k,x,y,z,shade,broken){
  k.box(iron,x,y-1,z,18,13,13);
  k.col(wire,x,y,z+7,7,5.55,point);
  k.col(zinc,x,y,z+10,6.4,1.57,point);
  k.k.block(broken?0x302729:shade,x*.001,y*.001,(z+11.34)*.001,.0094,.0094,.0013,undefined,!broken);
  k.box(slate,x,y+6.234,z+7.3,18,2,15,[.21,0,0]);
  for(let j=-1;j<=1;j++)k.box(iron,x+j*3.43,y,z+12.77,.94,11,1);
  for(let s of sides)k.col(iron,x+s*6,y-3.2,z,1.17,15);
  if(!broken)k.lamps.push([x,y,z+13]);
}
function freight(k,x,y,z,c=wood,w=26,h=16,d=21){
  k.box(c,x,y+h/2,z,w,h,d);
  for(let j of sides){
    for(let s of sides){
      k.box(iron,x+j*w*.39,y+h*.51,z+s*d*.51,2.28,h+1.5,1.83);
      k.box(s===1?steel:iron,x+j*w*.39,y+h,z,2.28,1.941,d);
      k.box(slate,x+j*w*.39,y+h*(.5+.29*s),z+d*.543,1.454,1.53,1.53);
    }
    k.box(iron,x,y+h*(.5+.41*j),z+d*.5,w+1.43,2,1.24);
  }
  for(let j=-1;j<=1;j++)k.box(0x654426,x,y+h*(.5+.224*j),z+d*.516,w*.67,.482,1.12);
  k.box(wire,x,y+h*.79,z+d*.544,w*.175,h*.236,1.9);
  k.box(zinc,x,y+h*.74,z+d*.57,w*.125,h*.246,1.62);
}
function roadblock(k,x,y,z,side,top,dye,raider){
  // A lowered trailer leg, track slide and two exposed joints.
  k.box(iron,x,y+top*.454,z,15,top*1.06,18);
  for(let j of sides){
    k.box(j===1?steel:brick,x+j*6.46,y+top*.45,z+9.024,3.3,top*1.061,5.3);
    k.bar(steel,[x+j*8,y+1,z+3],[x+j*8,y+6,z+19],3.2);
    k.col(tar,x+j*5.6,y+3,z+21,1.29,9.54);
    k.box(slate,x+j*5,y+7,z+8,7,17,9);
  }
  k.box(dye,x,y+top*.46,z+10.46,8.4,top*.88,3.89);
  k.box(steel,x,y+1,z+7,23,7,33);
  k.box(tar,x,y+top*.35,z+12.34,10,top*.56,1.44);
  for(let row=0;row<5;row++)k.box(raider?rust:faded,x,y+top*(.134+row*.104),z+13.4,10,top*.052,1.421,[0,0,-side*.394]);
  k.box(iron,x,y+top-2,z-1,20,9,25);
  k.box(rust,x,y+top+1,z-1,22,4,22);
  k.box(tin,x,y+top+3.5,z-1,21,2,21);
  k.bar(iron,[x,y+top*.8,z-7],[x+side*21,y+1,z-17],5.77);
  k.bar(steel,[x,y+4,z-22],[x+side*13,y+top*.6,z-13],3.484);
  for(let h of [.1,.67,.91])for(let s of sides)k.col(tin,x+s*6.6,y+top*h,z+12.15,1.433,2.221,point);
  if(raider){
    for(let i=0;i<3;i++)k.point(i%2?rust:steel,x+side*(8+i*5),y+top+i*6,z-7,2.748,27,[.14,0,-side*.23]);
  }
}
function cab(k,x,y,z,c,high){
  const a=high?62:43;
  for(let i of sides)for(let j of sides){
    k.box(iron,x+i*15,y+a*.42,z+j*11,4,a+23,5.1);
    k.bar(steel,[x+i*14,y+5,z+j*12],[x-i*14,y+a-2,z+j*12],2.41);
  }
  k.box(iron,x,y+a-1,z,46,5,37);
  k.box(tar,x,y+a+12,z,29,24,21);
  k.box(c,x,y+a+7,z,39,15,31);
  for(let j=-3;j<=3;j++)k.box(j%3?slate:rust,x+j*5.21,y+a+7,z+15.7,1.63,13,1.76);
  for(let j of sides){
    k.box(iron,x+17*j,y+a+17,z+14,3,28,4);
    k.box(steel,x+17*j,y+a+17,z-14,2.41,28,3.12);
    k.box(j>0?0x263b40:0xffb449,x+j*7.7,y+a+17,z+11,12.41,j>0?5:2.544,1.9,undefined,j<0);
  }
  k.box(slate,x,y+a+16,z+19,41,1.951,7);
  k.box(steel,x,y+a+29,z,43,5.5,39,[.17,0,-.039]);
  for(let j=-3;j<=3;j++)k.box(c,x+6*j,y+a+31.91-j*.198,z,2.53,2.9,41,[.17,0,-.039]);
  k.box(wire,x-8,y+a+32,z-7,11,4,9);
  k.col(rust,x-8,y+a+46,z-7,1.472,29);
  k.bar(iron,[x-21,y+a+56,z-7],[x+7,y+a+56,z-7],1.41);
  for(let i of sides)k.bar(iron,[x-21,y+a+50,z-7+i*3],[x+7,y+a+55,z-7+i*3],.86);
}
function defenses(k,x,z,y,h,r,style){
  const f=style===1?steel:wood;
  const n=style===3?14:9;
  for(let i=0;i<=n;i++){
    const a=i/n,d=.2*r();
    const u=x+36*a,v=z+6*a;
    const height=h*(1-d)+3*sin(a*13);
    k.box(style===3?i%4?f:tin:i%3?olive:iron,u,y+height*.5,v,3.5,height+3,5,[0,.24,-.08+d]);
    if(i%3===0)k.point(iron,u,y+height+2,v,2.6,8);
  }
  for(let i of [.19,.75])k.bar(iron,[x,y+h*i,z+4],[x+36,y+h*(i+.081),z+10],2.56);
}
export function gate(k,r,walls,owner,dye=rust){
  const id=k.id,garden=id==='junction',rand=stream(salt(id+'-gate'));
  const militant=['dallas','san_antonio','hood','abilene','worth','dyess'].includes(id);
  const raider=['hand','shale','ironmongers','pecos','lanius','maws','painted'].includes(owner);
  const frontier=!raider&&!militant&&!garden;
  const z=r*.87,h=(garden?47:raider?76:militant?65:54)+(walls?25:0);
  const channel=garden?81:raider?64:57;
  for(let s of sides){
    const x=channel*s,y=k.h(x,z);
    roadblock(k,x,y,z,s,h,dye,raider);
    if(!raider||s===1)flare(k,x,y+h+11,z,amber,!militant&&s===1);
    k.bar(steel,[x,y+h*.59,z-5],[x+s*19,y+h*.34,z-14],4);
    for(let j=0;j<2;j++)k.col(brick,x+s*(6+5*j),y+h*.42,z-11,2.117,h*.81);
  }
  // Low loops leave the mission facade and the numbered seal unobstructed.
  if(!garden&&id!=='san_antonio'){
    k.span(wire,[-channel,h-6,z],[channel,h-3,z],1.416,12,12);
    k.span(tar,[-channel,h-4,z-7],[channel,h-1,z-8],.764,7,10);
    if(frontier||militant)for(let j=-3;j<=3;j++){
      const u=j*.242,Y=h-4.56-12*(1-u*u);
      k.box(tar,u*channel,Y-1.1,z,1.78,4.6,1.78);
      if(j!==2)k.box(amber,u*channel,Y-3.4,z,2.47,3.25,2.7,undefined,true);
    }
    pulley(k,-channel-15,h-5,z+2);
    k.bar(iron,[-channel,h,z],[-channel-23,h-6,z],4);
  }
  if(!garden){
    const px=channel+29;
    if(militant)cab(k,-px,k.h(-px,z-18),z-18,dye,walls);
    else defenses(k,-px-9,z-9,k.h(-px,z-9),h*.91,rand,raider?3:1);
    if(raider)for(let i=0;i<4;i++){
      const x=channel+13+i*6,t=h*(.66+.42*rand());
      k.bar(wood,[x,0,z-13],[x+11,t,z+3],3.92);
      k.point(i%2===1?rust:steel,x+11,t+3.5,z+3,3.34,19,[.18,0,-.13]);
    }
  }
  const pole=garden?135:channel+31,pz=z-(garden?55:25),peak=h+(garden?116:92);
  k.col(iron,pole,peak*.5-4,pz,2.21,peak+10);
  k.col(tin,pole,peak-29,pz,1.587,59);
  k.col(brick,pole,41,pz,4.77,96);
  for(let i of [27,75,99,peak-5])k.col(ocher,pole,i,pz,3.53,3.79);
  k.bar(iron,[pole-2.19,48,pz],[pole-3.34,peak-4,pz],.87);
  k.bar(tar,[pole,peak*.64,pz],[pole+37,0,pz-34],.881);
  k.k.flags.push([pole*.001,peak*.001,pz*.001,.073,owner]);
  const fireX=-(channel+14),fireZ=z+21,base=k.h(fireX,fireZ);
  k.fire(fireX,base+19,fireZ,.61);
  drum(k,fireX,base,fireZ,barrel,7);
  k.col(tar,fireX,base+21,fireZ,6.35,1.34);
  // The brazier is an oil drum with drilled air holes and a rolled lip.
  k.loop(iron,fireX,base+21.58,fireZ,6.419,[Math.PI/2,0,0]);
  for(let i=0;i<13;i++){
    const t=i*Math.PI*2/13,s=Math.sin(t),c=Math.cos(t);
    for(let j of [0,1]){
      const F=i%5===0||j===0&&i%2;
      k.box(F?tar:0xc74116,fireX+6.978*s,base+13.4+j*3.39,fireZ+6.978*c,1.27,1.37,.35,[0,t,0],!F);
    }
    if(i%2)k.bar(tar,[fireX+5.41*s,base+21.85,fireZ+5.41*c],[fireX-c*3,base+23+i%5,fireZ+s*3],2.593);
  }
  const x=channel+22,y=k.h(x,z+19);
  freight(k,x,y,z+19,wood);
  freight(k,x+6,y+16,z+17,patina,21,13,18);
  freight(k,x+26,k.h(x+26,z+26),z+26,brick,23,14,18);
  k.col(iron,x+15,y+9.3,z+34,8.276,5.178,point);
  k.col(tar,x+15,y+9.3,z+37,4.573,3.891,point);
  k.col(steel,x+15,y+9.3,z+39.2,2.183,1.145,point);
}
