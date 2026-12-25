// A hoisted flag, rigged in 3D. Integrate the angle of every stitched
// strip outward from the rope to preserve its length through each gust.
import {T,prop,transform,stack,PI,sin,cos,random,smooth,bright,metal,copper,
  cloth,steel,brass,worn} from './soundstage.mjs';

function selvage(seed){
  const r=random(seed);
  const nicks=Array.from({length:7},()=>[r(),.026+.098*r(),.01+r()*.043]);
  return v=>.013+.025*(.44+.5*sin(107*v)+.35*cos(176*v))+
    nicks.reduce((h,[x,q,w])=>h+Math.max(0,1-Math.abs(x-v)/w)*q,0);
}
function sheet(s,id,w,origin,{seed=148,speed=1,power=1,rags=1}={}){
  const xCount=44,yCount=21,n=(xCount+1)*(yCount+1);
  const m=prop(m=>m.texture('colors-'+id,()=>m.grid(0xffffff,cloth,xCount,yCount,
    (u,v)=>[u*w,-v*w*.625,0])));
  if(m.p.length!==3*n)throw Error('Expected indexed weave');
  const indices=new Uint16Array(n*4),weights=new Float32Array(n*4);
  const frame=[];
  for(let k=0;k<n;k++){indices[k*4]=k;weights[k*4]=1;frame.push(new T.Matrix4())}
  const edge=selvage(seed);
  // Track both UV tangents and their cross product. The first normal is
  // local +Z, just as it is on the painted canvas before the wind picks up.
  const warps=Array.from({length:n},()=>new T.Vector3());
  const before=new T.Vector3(),tangent=new T.Vector3(),normal=new T.Vector3(),rise=new T.Vector3();
  s.crew.push(({t})=>{
    const a=.68*seed+t*speed,whip=.64+.19*sin(a*3.16)+.16*cos(a*2.34);
    for(let j=0;j<=yCount;j++){
      const v=j/yCount,tear=edge(v)*rags;
      let x=0,y=-v*w*.625,z=0;
      for(let i=0;i<=xCount;i++){
        const u=i/xCount;
        const q=u*9.31-5.18*a+1.42*v;
        const yaw=power*(.227+.57*whip)*(.79*sin(q)+.31*cos(q*1.973+v*3)
          +.43*sin(.73*q+.84*a))+.43*power*sin(a*2.24+u*4.32);
        const pitch=-.49*(1-u)*(.96-.28*whip)+.17*sin(q-v*2.2)+.143*sin(2.7*a-u*6.1);
        if(i>0){
          const d=w/xCount;
          x+=d*cos(yaw)*cos(pitch);y+=d*sin(pitch);z+=d*sin(yaw)*cos(pitch);
        }
        const droop=tear*smooth((u-.76)*4.167);
        warps[j*(xCount+1)+i].set(x-w*droop*cos(yaw),y-w*droop*sin(pitch),z-w*droop*sin(yaw));
      }
    }
    for(let j=0;j<=yCount;j++)for(let i=0;i<=xCount;i++){
      const k=j*(xCount+1)+i;
      tangent.subVectors(warps[k+(i<xCount?1:0)],warps[k-(i?1:0)]).normalize();
      rise.subVectors(warps[k-(j?xCount+1:0)],warps[k+(j<yCount?xCount+1:0)]).normalize();
      normal.crossVectors(tangent,rise).normalize();
      const out=frame[k].makeBasis(tangent,rise,normal);
      before.fromArray(m.p,3*k).applyMatrix4(out).negate().add(warps[k]);
      out.setPosition(before);
    }
  });
  m.skin={joints:n,indices,weights,frames:()=>frame};
  s.at(m,origin);
}
export function flag(s,id,position,{width=2.68,height=5.1,yaw=0,radius=.039,...options}={}){
  const h=height,w=width,base=Array.isArray(position)?transform(position,[0,yaw,0]):position;
  const k=radius;
  s.at(m=>{
    m.tube(0x735a44,worn,[0,-.55,0],[0,h+.11,0],k*1.38,k,16);
    m.round(brass,copper,[0,h+.14,0],k*1.65);
    for(let v of [.01,.5,.99]){
      const y=h-v*w*.625;
      m.ring(steel,bright,[k,y,0],k*1.42,k*.21,[PI/2,0,0]);
    }
    for(let i=0;i<2;i++){
      m.tube(0xada18a,cloth,[k*(i?1:-1),h,0],[k*(i?1:-1),.61,k],k*.09,k*.09,6);
    }
    for(const y of [.26,.71,h-.58,h+.05])m.tube(steel,metal,[0,y,0],[0,y+.056,0],k*1.43,k*1.43);
  },base);
  sheet(s,id,width,stack(base,transform([k*1.38,h,0])),options);
}
