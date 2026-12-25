// Each yard is built around a surveyed point. Drawings use thousandths of
// one board unit. Ground elevations remain independent of the city plateau.
import * as T from '../../vendor/three.module.min.js';
import {Kit} from './miniatures.mjs';
import {centers,ground,townScale} from './geo.mjs';
import {onLand} from './texas_mesh.mjs';

export const rust=0xb14f29,iron=0x454844,brick=0x834832,slate=0x62716c,tin=0x98a191,
  tar=0x221f1d,cream=0xf2ce8c,wood=0x805434,ocher=0xc18d45,amber=0xffb041,ivory=0xfce7b2,
  glass=0x233333,mint=0x78f8cf,patina=0x467776,steel=0xa29a81,olive=0x616041;
const cone=new T.CylinderGeometry(.1,1,1,16);
const pebble=new T.DodecahedronGeometry(1);
const valve=new T.TorusGeometry(1,.12,5,12);
const mm=x=>x*.001;
const unit=a=>a.map(mm);

export function salt(s){
  let n=12772339;
  for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);
  return n>>>0;
}

export class Yard{
  constructor(id){
    this.id=id;this.size=townScale[id];this.k=new Kit();this.extra=[];this.stacks=[];
    this.moves=[];this.fires=[];this.lamps=[];this.traffic=[];
    let seed=salt(id);
    this.rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    [this.x,this.z]=centers[id];this.y=ground(this.x,this.z);
  }
  land(x,z){return onLand(this.x+mm(x)*this.size,this.z+mm(z)*this.size)}
  h(x,z){return (ground(this.x+mm(x)*this.size,this.z+mm(z)*this.size)-this.y)*1000/this.size}
  box(c,x,y,z,w,h,d,rot,shine=false){this.k.block(c,...unit([x,y,z,w,h,d]),rot,shine)}
  col(c,x,y,z,r,h,rot){this.k.cylinder(c,...unit([x,y,z,r,h]),rot)}
  point(c,x,y,z,r,h,rot){this.k.add(cone,c,...unit([x,y,z,r,h,r]),rot)}
  loop(c,x,y,z,r,rot){this.k.add(valve,c,...unit([x,y,z,r,r,r]),rot)}
  rock(c,x,y,z,w,h,d,rot){this.k.add(pebble,c,...unit([x,y,z,w,h,d]),rot)}
  bar(c,a,b,d){this.k.beam(c,unit(a),unit(b),mm(d))}
  span(c,a,b,d,bow=9,segments=6){
    let q=a;
    for(let i=1;i<=segments;i++){
      const t=i/segments,p=b.map((v,j)=>a[j]+(v-a[j])*t);
      p[1]-=4*bow*t*(1-t);this.bar(c,q,p,d);q=p;
    }
  }
  lamp(x,y,z,w=6,c=amber){this.lamps.push([x,y,z]);this.box(c,x,y,z,w,w*.73,w*.73,undefined,true)}
  exhaust(x,y,z,r=1){this.stacks.push([x,y,z,r])}
  fire(x,y,z,r=1){this.fires.push([x,y,z,r]);this.exhaust(x,y,z,.6*r)}
  moving(x,y,z,draw,motion){
    const unit=new Yard(this.id);
    draw(unit);
    const o=unit.k.finish();o.position.set(mm(x),mm(y),mm(z));
    this.extra.push(o);this.moves.push(t=>motion(o,t));return o;
  }
  finish(){
    const g=this.k.finish();g.position.set(this.x,this.y,this.z);
    if(this.extra.length)g.add(...this.extra);
    return g;
  }
}

// The same two-by-fours, roof seams and window boards turn up along the
// whole road network. The front faces south, towards the initial camera.
export function shack(k,x,z,w,d,h,roof=rust,level=null){
  const y=level??k.h(x,z),wall=k.rand()<.5?steel:wood;
  k.box(iron,x,y-6,z,w+6,20,d+5);
  const eaves=h+3.16-w*.085;
  k.box(wall,x,y+(eaves-3)*.5,z,w,eaves+4,d);
  // Real overlap between the rows of weatherboard and the bowed front
  // door. The edge strips expose the material even in a low, raking light.
  const lift=w*.169/6;
  for(let n=0;n<6;n++){
    const span=w*(1-(n+.46)/6);
    k.box(n%3===1?wall:wood,x,y+eaves+lift*(n+.46),z,span,lift*1.117,d-.4);
  }
  for(let i=-4;i<=4;i++){
    const offset=i*w*.106;
    const u=x+offset;
    const lean=.02*Math.sin(.13*x+i*193.4);
    k.box(i===-4?brick:wall,u,y+eaves*.49,z+d*.5+.171,w*.104,eaves*.997,1.31,[0,0,lean]);
    if(i%3===1)k.box(wood,u,y+h*.278,z+d*.513,w*.069,h*.523,1.21,[0,0,-lean]);
    for(let s of [-1,1]){
      const color=i===3?brick:i%3===0?iron:wall;
      k.box(color,x+s*w*.501,y+eaves*.481,z+i*d*.11,1.31,eaves*.974,d*.108,[lean,0,.001]);
      k.box(iron,x+s*(w*.509+1.11),y+eaves*.609,z+i*d*.11,.741,eaves*.61,.794);
    }
  }
  for(const j of [-1,1]){
    k.box(iron,x+j*w*.25,y+h+3.6,z,w*.572,1.83,d*1.091,[0,0,-j*.33]);
    const n=Math.ceil(d/4.2);
    for(let i=0;i<n;i++){
      const junk=Math.sin(.417*x+.354*z+i*189.1+j*1.43);
      const v=z+(i+.5-n*.5)*d*1.112/n;
      const lean=j*(.33+(junk>.841?.116:0));
      const w1=w*(junk<-.904?.468:.585);
      k.box(junk<-.914?steel:roof,x+j*w1*.446,y+h+4.889+junk,v,w1,1.96,d*1.118/n,[-.07,0,-lean]);
      k.box(iron,x+j*w1*.446,y+h+5.983+junk,v-1.94,w1,.747,.97,[-.07,0,-lean]);
    }
    for(let i of [-1,1])k.box(wood,x+w*.246*j,y+h+3,z+i*d*.549,w*.577,4,2.31,[0,0,-j*.33]);
    for(let i=-2;i<=2;i++)k.box(iron,x+j*w*.256,y+h+6,z+d*i*.23,w*.59,1.3,1.3,[0,0,-j*.33]);
    k.box(brick,x+j*(w*.5-1.5),y+eaves*.5,z+d*.503,4,eaves,4);
  }
  k.col(iron,x,y+h+7+w*.081,z,1.982,d*1.16,[Math.PI/2,0,0]);
  k.box(tar,x-w*.18,y+h*.32,z+d*.5+1,14,h*.67,3);
  for(let j of [-1,1])k.box(wood,x-w*.18+j*7.69,y+h*.319,z+d*.5+2,1.84,h*.667,3);
  k.box(iron,x-w*.181,y+1.46,z+d*.5+7,19.4,4.1,12.27);
  k.bar(wood,[x-w*.188+6,y+h*.55,z+d*.5+3],[x-w*.188-6,y+h*.151,z+d*.5+3],1.44);
  k.box(wood,x+w*.219,y+h*.526,z+d*.51+1,17,13,3);
  k.box(iron,x-w*.18,y+h*.66,z+d*.51,21,4,9,[.29,0,0]);
  k.box(glass,x+w*.22,y+h*.52,z+d*.51+3,14,11,2);
  if(k.rand()>.21)k.lamp(x+w*.22,y+h*.52,z+d*.51+4,8,amber);
  k.box(wood,x+w*.22,y+h*.53,z+d*.51+6,19,2,2,[0,0,.14]);
  k.box(iron,x+w*.207,y+h*.52,z+d*.51+5,.821,12.5,1.83);
  k.col(iron,x-w*.31,y+h+8,z-d*.32,3,28);
  k.col(tar,x-w*.31,y+h+23,z-d*.32,4,3);
  if(k.rand()>.37)k.exhaust(x-w*.31,y+h+25,z-d*.32,.65);
}
export function drum(k,x,y,z,c=rust,r=7.4){
  k.col(c,x,y+r*1.5,z,r,r*3);
  for(const j of [.28,1.11,2.78])k.col(j===1.11?cream:iron,x,y+r*j,z,r*1.05,1.7);
}
export function fence(k,a,b,n=5){
  let last;
  for(let i=0;i<=n;i++){
    const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n,y=k.h(x,z);
    k.box(wood,x,y+10,z,4.2,27,4,[0,.33,.14*(k.rand()-.39)]);
    if(last)for(const h of [8,18])k.bar(wood,[last.x,last.y+h,last.z],[x,y+h,z],3.8);
    last={x,y,z};
  }
}
export function derrick(k,x,z,base,h,width,trim=rust){
  const head=base+h;
  for(const a of [-1,1])for(const b of [-1,1]){
    const p=[x+a*width,base,z+b*width],q=[x+5*a,head,z+5*b];
    k.bar(iron,p,q,4);
    for(let i=0;i<5;i++){
      const t=i/5,d=(width-5)*(1-t)+5,e=d-(width-5)/5;
      k.bar(i%2?steel:trim,[x+a*d,base+h*t,z+b*d],[x+a*e,base+h*(t+.2),z-b*e],2.8);
      k.bar(iron,[x+a*d,base+h*t,z+b*d],[x-a*d,base+h*t,z+b*d],2.2);
    }
  }
  k.box(trim,x,head,z,25,4,22);k.col(iron,x,head+7,z,2,15);k.lamp(x,head+15,z,5,0xff461c);
}
export function mast(k,x,z,h){
  const y=k.h(x,z);
  k.box(wood,x,y+h/2,z,5,h,5);
  for(const j of [h-5,h-19]){
    k.box(wood,x,y+j,z,51,4,4);
    for(const i of [-1,1])k.col(steel,x+21*i,y+j+4,z,3,6);
  }
  k.col(iron,x+6,y+h-31,z,5,14);
  return y+h;
}
