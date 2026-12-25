// Dallas. The sphere has a clear interior deck, a torn band in its
// geodesic skin and scattered dead bulbs. Four shafts still support it.
import * as T from '../../vendor/three.module.min.js';
import {PI,TAU,sin,cos,metal,paint,rubber,glass} from './figures/sculpt.mjs';
import {StoneDraw,zero,sides,rock,slate,rust,iron,coal} from './masonry.mjs';

const alloy=0xa19a82,oxide=0x804025,brass=0xba8345,dark=0x272525,
  deck=0x677975,concrete=0x968268,pane=0x143641,sill=0x526465,bronze=0x946134;
const glow=[.27,.141,.054,1.82],haze=[.311,.147,.056,1.091];
const p=(t,r,y)=>[r*sin(t),y,r*cos(t)];
const drum=(m,c,f,y,r,h,R=r,n=36)=>m.tube(c,f,[0,y,0],[0,y+h,0],r,R,n);
const globe=new T.IcosahedronGeometry(1,4).attributes.position;
const keyOf=a=>a.map(x=>Math.round(x*10000)).join();
const breach=([x,y,z])=>z>.41&&x>.127&&x<.89&&y>-.18-x*.69&&y<.16-x*.58;
function lattice(m){
  const edges=new Set(),nodes=new Set(),r=m.random;
  const unit=i=>[globe.getX(i),globe.getY(i),globe.getZ(i)];
  const node=([x,y,z],a=1)=>[x*48.46*a,330+y*48.46*a,z*48.46*a];
  for(let i=0;i<globe.count;i++){
    const a=unit(i),b=unit(i%3===2?i-2:i+1),v=keyOf(a),w=keyOf(b),k=[v,w].sort().join(';');
    if(!edges.has(k)){
      edges.add(k);
      const c=breach(a),d=breach(b);
      if(!c&&!d)m.tube(r()<.109?oxide:alloy,metal,node(a),node(b),.471,.471,5);
      else if(c!==d){
        const [x,y,z]=node(c?b:a),[u,h,q]=node(c?a:b);
        m.tube(rust,metal,[x,y,z],[(x+u)/2,(y+h)/2-4-r()*5,(z+q)/2+r()*8],.552,.416,5);
      }
    }
    if(nodes.has(v)||breach(a))continue;
    nodes.add(v);
    const off=a[0]<-.43&&a[1]>.11&&a[1]<.42||r()<.226;
    m.tube(off?dark:brass,metal,node(a,.981),node(a,1.019),1.183,1.043,6);
    if(!off){
      const hot=(a[1]>.51||a[1]<-.59||r()>.413);
      m.tube(hot?0xffdca7:0xe9a049,hot?glow:haze,node(a,1.018),node(a,1.05),1.337,1.051,7);
    }
  }
}
function observation(m){
  const r=m.random;
  drum(m,iron,metal,285,18,16,28);
  drum(m,rust,metal,293,24,5,25);
  drum(m,alloy,paint,300,27,6,31);
  for(let j=0;j<3;j++){
    const y=306+14*j,R=j===0?31.58:j===1?35:32;
    drum(m,dark,rubber,y,R-6,14);
    drum(m,sill,metal,y,R+1.32,2.41,R+1.32,42);
    drum(m,brass,metal,y+2.4,R+.419,.818);
    drum(m,alloy,paint,y+12.9,R,1.17);
    for(let i=0;i<36;i++){
      const t=i*PI/18,d=t+PI/36;
      const ok=i>6||j===2||r()>.622;
      const lit=r()<.381;
      const width=R*PI/18;
      m.box(r()<.29?brass:iron,metal,p(t,R,y+8),[.448,10.29,1.12],[0,t,0]);
      if(ok)m.box(lit?0xfdb45b:pane,lit?haze:glass,p(d,R-.662,y+8.05),[width-.293,9.654,1.022],[0,d,0]);
      else{
        m.box(oxide,metal,p(d,R+.34,y+3.81),[width+.214,.73,1.3],[.771,d,r()-.44]);
        if(i%3===0)m.box(dark,rubber,p(d,R-3.45,y+5.81),[width*.77,6.42,1.3],[0,d,.331]);
      }
      if(i%3!==1)m.box(bronze,metal,p(t,R-3.74,y+6),[.72,8.14,.811],[0,t,0]);
    }
  }
  drum(m,deck,paint,348,31,4,25);
  drum(m,slate,metal,352,23,4);
  drum(m,iron,metal,356,16,9,9);
  for(let i=0;i<9;i++){
    const t=i*TAU/9;
    m.edge(iron,metal,p(t,15,355),p(t,32,363),1.142);
    m.edge(iron,metal,p(t,19,297),p(t,36,301),1.234);
  }
  m.tube(iron,metal,[0,358,0],[-2,383,0],1.61,1.22);
  m.tube(brass,metal,[-2,383,0],[-4,394,0],.89,.682,9);
  m.oval(0xf04d25,glow,[-4,394,0],[1.48,1.93,1.48]);
}
function shafts(m){
  const r=m.random;
  drum(m,iron,metal,34,11,254);
  for(let i=0;i<3;i++){
    const t=i*TAU/3+.19;
    m.at(p(t,12.76,0),[0,t,0],()=>{
      drum(m,concrete,rock,32,7.03,257,7.03,19);
      for(let j=0;j<24;j++){
        const y=64+j*9;
        drum(m,j%7?slate:bronze,metal,y,7.121,.32,7.121,19);
        if(j%7!==0&&r()>.373)m.box(j%5?dark:0xe2b37a,j%5?glass:haze,[0,y+4,6.72],[3.81,7.321,1.13]);
      }
      for(let j of sides){
        m.box(alloy,metal,[j*2.33,171,6.844],[.719,226,1.147]);
        m.box(slate,metal,[j*5.19,174,5.123],[.946,220,.977]);
      }
      const car=116+r()*145;
      m.box(iron,metal,[0,car,7.092],[6.12,14.5,4.321],zero,.65);
      m.box(bronze,metal,[0,car+1,9.21],[5.83,7.91,1.42]);
      m.box(pane,glass,[0,car+2,10],[4.62,4.637,.527]);
      m.curve(dark,rubber,[[-4,210,7],[-7,157,9],[-6.12,122,14],[-2,101,7]],.598);
      for(let j=0;j<18;j++){
        const y=77+r()*196,t=r()*6;
        m.box(j%4?oxide:iron,metal,p(t,6.97,y),[.37+1.91*r(),2+r()*11,.379],[0,t,.057]);
      }
      drum(m,alloy,metal,273,7.64,9,8.771);
    });
  }
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    m.edge(slate,metal,p(a,9,266),p(a,24,302),2.71);
    m.edge(oxide,metal,p(a,13,34),p(a,35,67),2.73);
    m.edge(iron,metal,p(a,10.78,87),p(a,34,57),2.44);
  }
}
function concourse(m){
  drum(m,dark,rock,-8,40,22);
  drum(m,concrete,rock,11,41,5);
  drum(m,slate,metal,16,39,35);
  drum(m,concrete,rock,51,39,9,36);
  for(let i=0;i<24;i++){
    const t=i*TAU/24;
    m.at(zero,[0,t,0],()=>{
      m.box(i%5===2?0xd68e42:pane,i%5===2?haze:glass,[0,37,38.9],[9.12,22,1.63]);
      m.box(bronze,metal,[5.091,36,39.31],[1.837,35,3.33]);
      if(i%5===0)m.box(oxide,metal,[0,39,41.87],[9.08,5.31,2.67],[0,0,-.341]);
      m.box(alloy,metal,[0,32,40.69],[11.12,1.51,2.61]);
    });
  }
  for(let s of sides)m.tube(iron,metal,[19*s,-3,58],[19*s,34,58],2.7,2.6);
  m.box(oxide,paint,[0,36,49],[48,5,33],[-.093,0,0]);
  m.box(coal,metal,[0,19,41],[27,31,3]);
  m.box(bronze,metal,[0,18,44],[25,29,3]);
  for(let j=0;j<8;j++)m.box(iron,metal,[0,4+j*3.27,45.3],[22,1.18,2.31]);
  for(let s of sides)m.box(0xf7c15c,haze,[15*s,31,56],[6,1.7,7]);
  m.steps(slate,31,66,4,1.744,4.55);
}
export function lookout(k){
  const m=new StoneDraw(197804);
  m.at([43,0,-62],zero,()=>{
    concourse(m);shafts(m);observation(m);lattice(m);
  });
  k.extra.push(m.assemble('Dallas • observation deck and broken geodesic cage'));
}
