import * as T from '../../vendor/three.module.min.js';
import {Foundry} from './forgework.mjs';
import {stream} from './understory.mjs';
import {PI,TAU,sin,cos,scaleColor,metal,glass,rubber,paint,lamp} from './figures/sculpt.mjs';

export const sides=[-1,1],zero=[0,0,0],rock=[.869,.01,.69,0],timber=[.742,.026,.245,0],
  ash=0x362b26,bone=0xd6baa1,limestone=0xbf9f7b,sand=0xd2b184,pink=0xb87359,red=0x86564b,
  brass=0xb88a52,rust=0x904127,coal=0x292725,steel=0x6c736f,lead=0x454441,iron=0x464844,
  shale=0x695449,zinc=0xb3a790,slate=0x50504a,amber=0xffb55a;
export function doorHead(m,c,x,y,z,r,band,deep,segments=19){
  for(let i=0;i<segments;i++){
    const q=PI*(i+.5)/segments,k=i===(segments>>1),n=k?1.37:1;
    const v=scaleColor(c,.891+.153*cos(27.28*i));
    m.box(v,rock,[x+cos(q)*r,y+sin(q)*r,z+(k?.39:0)],[(r+.27*band)*PI/segments-.141,band*n,deep*n],[0,0,q-PI/2]);
  }
}
export function pediment(m,profile,c,depth=9,bevel=.31){
  const shape=new T.Shape(profile.map(([x,y])=>new T.Vector2(x,y)));
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelSize:bevel,
    bevelThickness:bevel,bevelSegments:2,curveSegments:8,steps:1});
  const {position:p,uv}=g.attributes;
  g.computeBoundingBox();const B=g.boundingBox,d=B.getSize(new T.Vector3());
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-B.min.x)/d.x,(p.getY(i)-B.min.y)/d.y);
  m.put(g,c,rock,[0,0,-depth]);
}
export function coursing(m,w,h,step,r,c,omit){
  const rows=Math.ceil(h/step),joints=h/rows;
  m.box(scaleColor(c,.483),rock,[0,h*.497,-5.1],[w-.053,h,9.3]);
  for(let j=0;j<rows;j++){
    let x=-w*.5;
    while(x<w*.5-.1){
      const width=Math.min(w*.5-x,step*(1.121+r()*2.24)),y=joints*(j+.5);
      if(width>.37&&!omit?.(x+width*.5,y,width)){
        const depth=.637+r()*1.247;
        m.box(scaleColor(c,.679+r()*.483),rock,[x+width*.5,y,-.211],[width-.136,joints*(.926+r()*.068),depth],
          [.018*r(),.012*r(),.021*r()-.01]);
      }
      x+=width;
    }
  }
}
export function pier(m,c,x,y,z,r,h,carved=false){
  const levels=[[0,1.34],[.05,1.34],[.084,1.14],[.095,1.23],[.108,.996],[.858,.867],[.863,1],[.876,1.054],
    [.911,1.29],[.929,1.19],[.95,1.4],[.99,1.43]];
  m.at([x,y,z],zero,()=>{
    const rings=levels.map(([t,w])=>[h*t,r*w,r*w]);
    m.form(c,rock,rings,1,null,carved?22:14);
    for(let t of [.012,.986])m.box(c,rock,[0,h*t,0],[r*3.32,h*.043,r*3.19]);
    if(!carved)return;
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      m.tube(c,rock,[r*.97*sin(a),.117*h,r*.97*cos(a)],
        [r*.854*sin(a),h*.853,r*.854*cos(a)],r*.102,r*.067,5);
    }
  });
}
export class StoneDraw extends Foundry{
  constructor(seed){super();this.random=stream(seed)}
  face(c,f,x,y,z,r,d,n=20){
    this.tube(c,f,[x,y,z-d/2],[x,y,z+d/2],r,r,n);
  }
  fasten(x,y,z,r=.57,c=zinc){
    this.face(c,metal,x,y,z,r,r*.66,6);
  }
  window(x,y,z,w,h,c,light=false,arch=false){
    this.box(coal,rubber,[x,y+h*.5,z],[w,h,1.92]);
    this.box(light?amber:0x323c3e,light?lamp:glass,[x,y+h*.486,z+1.008],[w*.79,h*.837,.584]);
    if(arch){
      this.face(ash,rock,x,y+h,z,w*.5,1.89);
      doorHead(this,c,x,y+h,z+.41,w*.525,1.81,2.5,9);
    }
    for(let j of sides)this.box(c,rock,[x+w*.571*j,y+h*.512,z],[w*.152,h*1.081,2.13]);
    for(let i of [-1,0,1])this.box(lead,metal,[x+w*.256*i,y+h*.5,z+1.327],[w*.062,h*1.004,1.13]);
    for(let i of [.36,.69])this.box(lead,metal,[x,y+h*i,z+1.377],[w,.627,1.23]);
    this.box(c,rock,[x,y,z+.671],[w*1.536,2.368,4.62]);
    if(!arch)this.box(c,rock,[x,y+h,z+.772],[w*1.336,1.745,3.13]);
  }
  steps(c,w,z,n,h=2.16,d=4){
    for(let i=0;i<n;i++){
      this.box(scaleColor(c,.933+.078*this.random()),rock,[0,.5*h*(i+1)-1.81,z-d*i],
        [w-2*i,(i+1)*h+3.744,d+.2]);
    }
  }
}
