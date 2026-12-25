// Three reusable, blunt-edged fragments. The lowest vertices go beneath the
// soil. Thin crests catch the sun along the raised edges of a broken slab.
import * as T from '../../vendor/three.module.min.js';
import {ground} from './geo.mjs';

function fragment(outline){
  const pos=[],uv=[];
  const vertex=p=>{pos.push(...p);uv.push(p[0]+.5,p[2]+.5)};
  const tri=(a,b,c)=>{vertex(a);vertex(b);vertex(c)};
  const rim=outline.map(([x,z,h])=>[x,h,z]);
  const top=rim.map(([x,y,z])=>[x*.868,.28+y*.61,z*.892]);
  const bottom=rim.map(([x,y,z])=>[x*.91,-.58,z*.856]);
  for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length;
    tri(top[j],top[i],[0,.54,0]);tri(bottom[i],bottom[j],[0,-.58,0]);
    for(const [a,b] of [[top,rim],[rim,bottom]]){
      tri(a[i],a[j],b[i]);tri(a[j],b[j],b[i]);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  return g;
}
const chips=[
  fragment([[-.45,-.5,.16],[-.1,-.44,.24],[.48,-.26,.33],[.52,.15,.19],[.23,.5,.21],[-.53,.32,-.28]]),
  fragment([[-.51,-.34,.19],[.49,-.49,.34],[.09,.19,.29],[-.39,.52,.08]]),
  fragment([[-.34,-.55,.23],[.13,-.5,.11],[.5,-.1,.39],[.32,.48,-.12],[-.36,.42,-.24],[-.5,.1,.06]])
];
export function broken(k,color,p,w,h,d,rot,type=0){
  k.add(chips[type%chips.length],color,...p,w,h,d,rot);
}
const tar=[0x413f3a,0x494339,0x373534,0x322e2b,0x544b3d],
  base=[0x857765,0x817c70,0x6c6258,0x544b3d,0x968675];
export function crater(k,{x,z,r,angle,across},rand){
  const {PI,sin,cos,abs}=Math;
  const point=(a,v)=>{
    const u=x+sin(a)*v,w=z+cos(a)*v;
    return [u,ground(u,w),w];
  };
  const shift=rand()*2*PI;
  const span=9+Math.floor(rand()*8);
  for(let i=0;i<span;i++){
    const a=shift+(i+rand()*.27)*PI*2/span;
    if(rand()<.29)continue;
    const q=point(a,r*(.691+rand()*.48));
    const width=across+sin(a-angle)*r;
    const lift=abs(width)<.015?.256:1;
    const scale=r*(.33+rand()*.34);
    const h=(.0019+scale*rand()*.327)*lift;
    const color=abs(width)<.036?tar:base;
    const rot=new T.Euler(lift*(-.64*rand()+.14),a,rand()*.359-.17,'YXZ');
    const p=[q[0],q[1]+.093*h,q[2]];
    broken(k,color[Math.floor(rand()*color.length)],p,scale,h,scale*(.73+rand()*.891),rot,i);
    // Splayed reinforcing rods under a sheared shoulder.
    if(h>.0031&&abs(width)>.036&&rand()>.698){
      for(let j=0;j<2;j++){
        const t=a+j*.131,v=r*(.958+rand()*.23);
        const end=[x+sin(t)*v,q[1]+h*.756,z+cos(t)*v];
        const tip=[x+sin(t)*(v+.007),q[1]+h*1.34+rand()*.003,z+cos(t)*(v+.007)];
        k.beam(0x472d20,q,end,.00074);k.beam(0x6a392a,end,tip,.00071);
      }
    }
  }
  // Broken aggregate thrown outwards by the blast.
  for(let i=0;i<27;i++){
    const a=rand()*PI*2,v=r*(.219+2.23*rand());
    const q=point(a,v),s=(.0013+r*.204*(rand()**2))*(v<r*.55?.56:1);
    const color=rand()<.658?tar:base;
    broken(k,color[Math.floor(rand()*color.length)],q,s,s*(.31+rand()*.513),s*(.51+.79*rand()),[rand()*.45,a,-.41],i);
  }
}
