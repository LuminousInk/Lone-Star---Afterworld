// Stone, rebar and tin punched out of the perimeter. A separate generator
// keeps set dressing independent of the position of every functioning lamp,
// living worker and wall upgrade.
import {salt,brick,rust,wood,steel,tar,iron,tin} from './workyard.mjs';
const {sin,cos}=Math;
const slab=0x817c70,limestone=0x968675,ash=0x544b3d;
const rubble=[slab,ash,limestone,brick,0x6c6258,0x958469,0x655441];
function random(k){
  let seed=salt(k.id+'-concrete');
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function shards(k,x,z,r,rand,count){
  const y=k.h(x,z);
  for(let i=0;i<count;i++){
    const a=i*2.39996,run=r*Math.sqrt(rand()),u=x+cos(a)*run,v=z+sin(a)*run*.56;
    const s=(2.08+12.2*rand()**2)*(1.19-run/r*.48);
    const c=rubble[Math.floor(rubble.length*rand())],h=k.h(u,v);
    const dx=s*(.62+rand()),dz=s*(.52+rand()*.68);
    if(i%4===1)k.rock(c,u,h+.13*s,v,dx,.57*s,dz,[.62*rand(),a,.24]);
    else k.box(c,u,h+s*.289,v,dx,.79*s,dz,[rand()*1.07,a,rand()-.5]);
  }
  k.box(slab,x-2,y+6,z,27,5,19,[.07,.38,.26]);
  k.box(limestone,x-7,y+9,z-4,19,7,21,[-.266,-.3,-.177]);
  for(let b=0;b<3;b++){
    const u=x-7+5.08*b,v=z-1+rand()*7,up=y+14+rand()*14;
    k.bar(b?rust:iron,[u,y+8,v],[u+3,up,v+2],.97);
    k.bar(b?rust:iron,[u+3,up,v+2],[u+8+rand()*5,up+1+3*rand(),v+1],.87);
  }
}
export function wreckedFrontage(k,r,h,walls){
  const rand=random(k);
  for(const sign of [-1,1]){
    const a=sign*.98,x=sin(a)*r,z=cos(a)*r*.87;
    // Set the shoulders below the gate roofline and away from the lane.
    if(k.land(x,z+34))shards(k,x+sign*9,z+22,31,rand,25);
    if(k.land(sign*119,r*.849+28))shards(k,sign*119,r*.849+11,23,rand,17);
    const u=sign*(r-10),v=-.319*r;
    if(k.land(u,v))shards(k,u,v,39,rand,18);
    const drop=r*.869;
    // A slumped course of barbed wire follows the fence, with snapped
    // stubs at the end of the span and short barbs at alternating angles.
    let prev=null;
    for(let j=0;j<=12;j++){
      const t=j/12,px=sign*(r-96+92*t),pz=drop+14-42*t,py=k.h(px,pz)+23-2.23*sin(5*t*Math.PI)**2;
      const p=[px,py,pz];
      if(prev)k.bar(tar,prev,p,.74);
      if(j%2)k.bar(iron,[px-1.73,py-1.03,pz],[px+2.62,py+3.44,pz-.82],.66);
      prev=p;
    }
  }
  for(let i=2;i<=22;i++){
    if(i===11||i===12||i===13)continue;
    const a=i*Math.PI/12,px=(r+6)*sin(a),pz=(r*.87+6)*cos(a);
    const y=k.h(px,pz),roll=.12*(rand()-.49);
    const height=h*(.43+rand()*.315);
    const c=i%4===2?rust:i%5===1?steel:0x6a513e;
    k.box(c,px,y+height*.6,pz,r*.161,height,2.21,[0,a,roll]);
    for(let n=-2;n<=2;n++){
      const o=n*r*.028;
      k.box(i%3?iron:wood,px+o*cos(a)+1.61*sin(a),y+height*.6+o*roll,pz-o*sin(a)+1.61*cos(a),1.52,height,1.78,[0,a,roll]);
    }
    if(walls||i%3===2){
      const iy=y+h*.75;
      for(const d of [-1,1]){
        k.bar(d>0?tar:tin,[px-d*13*cos(a),iy-13,pz+d*13*sin(a)],
          [px+d*11*cos(a)+4*sin(a),iy+19,pz-d*11*sin(a)+4*cos(a)],2.18);
      }
    }
  }
}
