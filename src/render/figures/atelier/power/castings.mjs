// Shared foundry details. Local front is +Z. Each unit is one centimetre.
// Paint, glazed glass, rubber and exposed steel have different wear rates.
import {T,both,sin,cos,PI,TAU,v,lerp,metal,satin,rubber,chrome,paint,enamel,lamp,bronze} from '../forge.mjs';

export const ferrite=0x434743,zinc=0xa49983,rim=0xbbb4a0,copper=0xa2673c,rust=0x773e25,
  dark=0x292b29,tyre=0x181b1c,lead=0x626665,cream=0xd6c9a5,yellow=0xe3a642,oxide=0x8c2a21;
export const plate=[.48,.57,.99,0],worn=[.41,.72,1,0],smoked=[.18,.38,.1,.04],glasslight=[.24,.22,.11,.91];
export const profiles={
  t51:{main:0x6e9c81,trim:0x41544d,mark:0x903e39,sight:0xe0b04e,flash:cream,round:.86,t51:true},
  patrol:{main:0x898981,trim:0x56666e,mark:0x9e3724,sight:0xeeb058,flash:cream,round:.83},
  foundry:{main:0xb66c24,trim:0x434644,mark:0x1e2423,sight:0x60e2f5,flash:yellow,round:.45,forge:true},
  recon:{main:0x3d5150,trim:0x232e33,mark:0xba4331,sight:0xff4726,flash:0xc1bc9e,round:.72,scout:true}
};
export const up=[-PI/2,0,0],side=s=>[0,PI*.5*s,0];
export const disk=(k,c,f,z,r,h,n=24)=>k.tube(c,f,[0,0,z],[0,0,z+h],r,r,n);
export function nut(k,p,size=.56,rotation=[0,0,0],c=zinc){
  if(!k.fine&&size<.95)return;
  k.at(p,rotation,()=>{
    disk(k,dark,metal,-size*.23,size*1.29,size*.42,10);
    disk(k,c,metal,.06,size,size*.57,6);
    if(k.fine)disk(k,tyre,rubber,size*.55,size*.35,size*.13,6);
  });
}
export function jointCap(k,p,rotation,r,body=lead,painted=false){
  k.at(p,rotation,()=>{
    disk(k,tyre,rubber,-r*.47,r,r*.54);
    disk(k,body,painted?plate:metal,-r*.07,r*.92,r*.27);
    disk(k,dark,metal,r*.17,r*.71,r*.09);
    k.ring(zinc,worn,[0,0,r*.211],r*.81,.057*r);
    disk(k,ferrite,metal,r*.19,r*.56,r*.1,12);
    nut(k,[0,0,r*.26],r*.304);
    if(k.fine)for(let i=0;i<6;i++)nut(k,[r*.655*sin(i*PI/3),r*.655*cos(i*PI/3),r*.26],r*.087);
  });
}
export function lampUnit(k,p,rot,r,tint=0xffcb75){
  k.at(p,rot,()=>{
    disk(k,tyre,rubber,-.43*r,r*1.18,r*.54);
    disk(k,zinc,worn,.06*r,r,r*.21);
    disk(k,dark,metal,.22*r,r*.84,r*.11);
    k.stud(tint,glasslight,[0,0,r*.35],r*.74,r*.26);
    k.ring(rim,chrome,[0,0,r*.31],r*.83,r*.064);
    k.stud(0xffebbc,lamp,[0,0,r*.58],r*.41,.083*r);
    if(k.fine)for(let i=-1;i<=1;i++)k.edge(dark,metal,[-r*.88,i*r*.4,r*.65],[r*.88,i*r*.4,r*.65],.082*r);
  });
}
export function fins(k,p,rot,w,h,count,c=lead){
  k.at(p,rot,()=>{
    k.plate(ferrite,metal,[0,0,-.14],w+1.37,h+1.16,.94,.31);
    k.plate(tyre,rubber,[0,0,.14],w+.32,h+.57,.48);
    for(let j=0;j<count;j++)k.plate(c,worn,[0,((j+.5)/count-.5)*h,.56],w-.19,.58*h/count,.65,.12,[-.34,0,0]);
  });
}
export function chevron(k,p,w,h,rot=[0,0,0],c=cream){
  k.at(p,rot,()=>{for(const s of both)k.edge(c,paint,[0,h/2,0],[s*w/2,-h/2,0],h*.65,.18,.06)});
}
export function hazard(k,p,w,h,rot=[0,0,0],c=yellow){
  k.at(p,rot,()=>{
    k.plate(tyre,rubber,[0,0,0],w,h,.32);
    const n=Math.max(3,Math.round(w/h)),d=w/n;
    for(let i=0;i<n;i++)k.sheet(c,paint,1,1,(u,v)=>[-w*.5+(i+.04+u*.46+v*.46)*d,(v-.5)*(h-.15),.165]);
  });
}
export function star(k,p,r,c=cream,rot=[0,0,0]){
  k.at(p,rot,()=>{
    for(let i=0;i<10;i++){
      const v=j=>[sin(j*PI*.2)*r*(j%2?.437:1),cos(j*PI*.2)*r*(j%2?.437:1),0];
      const a=v(i),b=v(i+1);
      k.sheet(c,enamel,1,1,(x,y)=>lerp([0,0,.43],lerp(a,b,x),y));
    }
  });
}
// The shaft and barrel rotate about different supports. Their axes stay
// collinear while the knee, elbow or ankle moves. No stretched hose bones.
export function ram(r,key,parent,child,a,b,radius,body,detail){
  const d=v(a).distanceTo(v(b)),heel=key.startsWith('Heel.');
  const barrel=d*(heel?.64:.59),shaft=d*(heel?.75:.62),w=radius;
  const bank=(type,id,p,len,wide)=>{
    const m=r.joint(key+'.'+type,id,p,k=>k.at(p,[0,0,0],()=>{
      const pipe=(c,f,from,to,r0,r1=r0)=>k.tube(c,f,[0,from,0],[0,to,0],r0,r1,14);
      k.oval(ferrite,metal,[0,0,0],[w*1.64,w*1.59,w*1.64]);
      pipe(wide?body:rim,wide?plate:chrome,.08,len,w*(wide?1.13:.62));
      pipe(dark,metal,.79*w,1.41*w,w*1.41);
      if(wide){
        pipe(dark,rubber,len-w*1.91,len,w*1.15);
        pipe(zinc,metal,len-w*1.66,len-.65*w,w*1.28);
        pipe(copper,bronze,len-.43*w,len+.04*w,w*1.07);
        if(detail)for(let j=0;j<3;j++)pipe(lead,worn,w*(2+j*.69),w*(2.31+j*.69),w*1.21);
      }
    }));
    return m;
  };
  const base=bank('Sleeve',parent,a,barrel,true),rod=bank('Slide',child,b,shaft,false);
  base.userData.length=barrel;rod.userData.length=shaft;
  const u=new T.Vector3(0,1,0),dir=new T.Vector3(),start=new T.Vector3(),end=new T.Vector3(),inverse=new T.Matrix4();
  function aim(j,other){
    inverse.copy(j.parent.matrixWorld).invert();
    dir.copy(other).applyMatrix4(inverse).sub(j.position).normalize();
    j.quaternion.setFromUnitVectors(u,dir);
  }
  return ()=>{
    start.setFromMatrixPosition(base.matrixWorld);end.setFromMatrixPosition(rod.matrixWorld);
    aim(base,end);aim(rod,start);
  };
}
