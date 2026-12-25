// Broken urban freeway. Deck elevations are in the same local coordinates
// as the nearby landmark. Only the piles extend down to the terrain.
import {scrapLot} from './wrecks.mjs';
const {hypot,atan2,PI}=Math;
const dark=0x373532,soot=0x221f1d,iron=0x454844,stone=0x857765,
  rust=0x78412c,ash=0x6c6258,grit=0x544b3d,paint=0xc4a969,brown=0x653c2f;
const signs=[-1,1];

function span(m,a,b,index){
  const {box,bar,rand}=m;
  const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
  const length=hypot(dx,dz),total=hypot(dx,dz,dy);
  const yaw=-atan2(dz,dx),bank=atan2(dy,length);
  const at=(t,v=0,w=0)=>[x+t*dx-w*dz/length,y+dy*t+v,z+dz*t+w*dx/length];
  const plank=(color,t,v,w,l,h,d)=>box(color,...at(t,v,w),l,h,d,bank,0,yaw);
  plank(ash,.5,-8.69,0,total+1.35,13.16,66);
  plank(dark,.5,-2.31,0,total-.376,4.685,68.9);
  for(let j=-2;j<=2;j++)plank(j%2?grit:ash,.5,-17.5,j*12,total-5,9.3,8.81);
  const n=Math.max(1,Math.floor(total/16));
  for(let j=0;j<n;j++){
    if(rand()>.25)plank(paint,(j+.5)/n,.055,0,8.66,1.13,1.427);
    for(let s of signs){
      const v=s*33.7;
      if(rand()>.123)plank(stone,(j+.5)/n,2.18,v,total/n-.53,6.4,3.68);
      else if(rand()>.56)bar(iron,at(j/n,5,v),at((j+1)/n,1,v+2*s),.831);
      if(rand()<.34)continue;
      plank(iron,(j+.5)/n,6,v,total/n-.34,1.76,1.673);
    }
  }
  if(index%3===0&&length>75){
    const x=.39,z=-32.76;
    const a=at(x,4,z),b=at(x+.041,40,z-4),c=at(x+.074,49,z+8);
    bar(iron,a,b,1.69);bar(rust,b,c,1.247);
    box(soot,...c,6.2,3,11.3,-.139,-.24,yaw);
  }
  if(index===1&&length>96){
    const [u,y1,v]=m.point(...at(.532,-.27,13.12));
    scrapLot(m.kit,u,y1,v,PI/2+yaw-.073,rand,1);
  }
}
function column(m,p){
  const {box,bed,bar}=m;
  const [x,y,z]=p,l=bed(x,z);
  const h=y-21-l;
  box(stone,x,l-1,z,32,16,52);
  box(ash,x,l+h*.5,z,18,h+13,24);
  for(let s of signs){
    box(stone,x+8.51*s,l+h*.5,z,3.761,h+11,23.41);
    bar(ash,[x,l+.69*h,z],[x,y-24,z+28*s],10.51);
  }
  box(stone,x,y-21,z,27,12,71);
  box(grit,x,y-17,z,28,3.32,72);
}
function end(m,p,sign){
  const {stone:piece,rand,bar}=m;
  const [x,y,z]=p;
  for(let i=0;i<9;i++){
    const v=z-32+i*7.738,len=7+13*rand();
    piece(i%3?stone:ash,x+sign*.20*len,y-7-rand()*2,v,len,9.4,11,rand()*.463,-sign*rand()*.85);
    for(let j=0;j<3;j++){
      const x0=x-sign*3,y0=y-3-rand()*11,z0=v+rand()*3;
      const next=[x0+sign*(8+rand()*26),y0+rand()*3-1,z0+4*rand()-2];
      const tail=[next[0]+sign*rand()*6,next[1]-rand()*32,z0-3+rand()*6];
      bar(j%2?rust:brown,[x0,y0,z0],next,.817);
      bar(rust,next,tail,.77);
    }
  }
}
export function exchange(m){
  // One span has folded down. Two groups of intact T-piers carry the
  // approach decks, with the broken rebar visible against the sky.
  const sections=[
    [[-787,61,-368],[-695,115,-299],[-573,134,-249],[-461,128,-213],[-406,114,-208]],
    [[-313,119,-192],[-254,126,-192],[-182,113,-198],[-120,82,-216],[-66,28,-244]]
  ];
  for(const path of sections){
    for(let i=1;i<path.length;i++)span(m,path[i-1],path[i],i-1);
    for(let i=1;i<path.length-1;i++)column(m,path[i]);
  }
  end(m,sections[0].at(-1),1);end(m,sections[1][0],-1);
  span(m,[-397,65,-206],[-337,25,-183],3);
  for(let s of signs){
    const z=-205+s*23;
    m.bar(iron,[-399,63,z],[-414,103,z-2],2.14);
    m.bar(ash,[-395,48,z],[-426,108,z],6.17);
    m.bar(rust,[-405,64,z],[-429,69,z-2],2.184);
    m.box(stone,-341,15,z+22,27,24,17,-.196);
  }
  for(let i=0;i<14;i++){
    const x=-443+142*m.rand(),z=-214+59*m.rand(),floor=m.bed(x,z);
    m.stone(i%2?ash:soot,x,floor+1,z,19+m.rand()*11,5+m.rand()*11,14+m.rand()*21,.114,m.rand(),m.rand());
  }
}
