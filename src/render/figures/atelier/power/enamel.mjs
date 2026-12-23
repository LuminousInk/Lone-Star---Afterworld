// Paint scheme and construction of the T-51 study follow the supplied
// three-quarter view. The unseen hardware uses our articulated field frame.
import {T,sin,cos,abs,TAU,paint,metal,chrome,bronze,rubber,lerp} from '../forge.mjs';
import {dark,tyre,copper,ferrite,lead,zinc,worn,disk,nut} from './castings.mjs';

export const green=0x6c8d73,light=0x82a383,shade=0x445848,china=0xd7ccb0,white=0xeee8cf,
  navy=0x273c58,red=0x763834,amber=0xce8326,soot=0x343533,brass=0xac8044,hide=0x6c4231;
export const lacquer=[.461,.479,.96,0],bare=[.421,.596,.91,0],seal=[.625,.07,.49,0];
const chip=0x623f30;
export const sgn=(x,n)=>Math.sign(x)*abs(x)**n;
// Scuff patches are deterministic in surface space, so the worn edge
// moves with the plate even in a turntable shot or a glTF export.
export function patina(t,u,v,q){
  const x=q.x+.071*q.z,y=q.y-.114*q.x;
  const grain=.35*sin(4.11*x+1.72*y)*cos(2.17*y+x*.83)+.27*cos(10.49*y+7.47*x)+.12*sin(y+x*1.57);
  const dye=t.clone().multiplyScalar(.92+.103*sin(.37*x-.11*y)+.136*grain+.052*cos(.64*y+.11*q.z)+.131*sin(.77*y+.84*x)*sin(.44*y+.21*q.z));
  const worn=abs(2*v-1)+grain*.149;
  if(worn>.977)return dye.lerp(new T.Color(worn>1.043?chip:0xb7b098),.81);
  return grain>.533?dye.lerp(new T.Color(chip),.58):dye;
}
// Paint wears fastest at rolled rims and hinge corners. Chips have an
// exposed primer border, a heterogeneous interior and a jagged outline.
// All offsets are in the shell's own parameterization, never decals in space.
export function flake(k,point,patches){
  if(!k.fine)return;
  for(const [cx,cy,w,h,d=.123] of patches){
    const phase=k.rnd()*TAU,r1=3+Math.floor(3*k.rnd());
    const piece=(u,v,scale,bias)=>{
      const a=TAU*u;
      const r=scale*v*(.78+.26*sin(r1*a+phase)+.12*cos(11*a+phase)+.13*sin(21*a-phase));
      const x=r*cos(a),y=r*sin(a);
      const clamp=t=>Math.max(.0002,Math.min(.9998,t));
      return point(clamp(cx+w*x),clamp(cy+h*(y+x*.25)),d+bias);
    };
    k.sheet(0xbfb493,bare,33,2,(u,v)=>piece(u,.61+.39*v,1,0),null,true);
    k.sheet(chip,bare,33,4,(u,v)=>piece(u,v,.84,.042),(c,u,v,p)=>{
      const n=sin(p.x*3+p.z*5.4)+sin(p.y*7+p.x);
      return c.clone().lerp(new T.Color(n<0?0x443832:0xa65e33),Math.min(.91,.4*abs(n)+v*.12));
    },true);
  }
}
export function scratch(k,point,count=15){
  if(!k.fine)return;
  for(let i=0;i<count;i++){
    const u=k.rnd(),v=k.rnd(),r=k.rnd();
    const n=4+Math.floor(k.rnd()*6),w=.004+.032*r,h=.003+.009*k.rnd();
    k.sheet(i%5===2?0xc0b8a1:chip,bare,n,1,(s,t)=>{
      const x=(s-.5)*2;
      return point(u+w*x,v+h*(t-.5)*(1-x*x)*(.54+k.rnd()*1.67)+x*h*.26,.058);
    });
  }
}
export function stripe(k,fn,a,b,c){
  k.sheet(c,paint,k.fine?36:9,k.fine?6:2,(u,v)=>fn(u,a+v*(b-a),.158),patina);
}
export function rimline(k,fn,n,c,w){
  k.seam(c,bare,Array.from({length:n+1},(_,i)=>fn(i/n)),w,Math.max(9,n));
}
export function glassPort(k,p,s=1){
  k.at(p,[.07,0,0],()=>{
    disk(k,dark,rubber,-2.51*s,5.26*s,3.41*s);
    disk(k,lead,metal,.81*s,4.94*s,1.22*s);
    disk(k,tyre,metal,1.98*s,3.86*s,.47*s);
    disk(k,brass,bronze,2.33*s,3.57*s,.47*s);
    k.stud(amber,[.23,.58,.31,.128],[0,0,2.84*s],2.88*s,1.02*s);
    k.ring(zinc,worn,[0,0,2.38*s],4.21*s,.53*s,1,[0,0,0],28);
    k.ring(copper,bronze,[0,0,3.05*s],2.97*s,.29*s);
    k.stud(0xffd386,chrome,[-1.16*s,1.36*s,3.55*s],.61*s,.17*s);
  });
}
export function breather(k,p,r,mask=true){
  k.at(p,[0,0,0],()=>{
    disk(k,tyre,rubber,-1.39,r*1.13,1.82);
    disk(k,mask?china:lead,bare,.13,r,.88);
    disk(k,dark,metal,1.01,.844*r,.31);
    k.ring(mask?china:zinc,worn,[0,0,1.19],r*.89,.092*r,1,[0,0,0],32);
    for(let i=-4;i<=4;i++){
      const x=i*r*.175,y=Math.sqrt((r*.805)**2-x*x);
      k.edge(mask?china:ferrite,bare,[x,-y,1.36],[x,y,1.36],r*.082,.26,.074);
    }
  });
}
export function shellEdge(k,p,rot,r){
  k.at(p,rot,()=>{
    disk(k,tyre,metal,-.22,r*1.25,.43);
    disk(k,brass,worn,.18,r,.5,12);
    nut(k,[0,0,.74],r*.61,[0,0,0],lead);
  });
}
