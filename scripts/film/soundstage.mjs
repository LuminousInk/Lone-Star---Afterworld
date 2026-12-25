// Offline cinematography. Three.js and the same indexed meshes used on the
// tabletop feed the CPU renderer. A model can be instanced hundreds of times.
// World coordinates in metres, Y up. The camera angle is horizontal.
import {openSync,closeSync,writeSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../vendor/three.module.min.js';
import {Sculpt,lerp,axis,v,PI,TAU,metal,copper,cloth,rubber,paint,leather,glass,skin,lamp} from '../../src/render/figures/sculpt.mjs';

export {T,Sculpt,lerp,axis,v,PI,TAU,metal,copper,cloth,rubber,paint,leather,glass,skin,lamp};
export const {sin,cos,pow,abs,exp,sqrt,atan2}=Math;
export const sides=[-1,1],rad=PI/180;
export const dim=(color,k)=>new T.Color(color).multiplyScalar(k);
export const mix=(a,b,x)=>a+(b-a)*x;
export const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
export const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
export const random=(i=5654)=>()=>((i=(Math.imul(1664525,i)+1013904223)>>>0)/4294967296);
export const blackIron=0x302b29,steel=0x90908b,rust=0xb55023,brass=0xe2a252,chrome=0xdbdcd3,ivory=0xffe7b8;
export const worn=[.44,.43,.96,0],enamel=[.32,.28,.74,0],bright=[.23,.82,.44,0];
export const glow=(v=8)=>[.24,.03,0,v];
export const surface={worn:0,actor:1,earth:2,road:3,wood:4,display:5,window:6,rock:7,pristine:8,water:9,sky:10,leaf:11,pool:12,dermis:13,iris:14,mirror:15};
const zero=[0,0,0],one=[1,1,1];
const Q=a=>a.isQuaternion?a:new T.Quaternion().setFromEuler(new T.Euler(...a));
export function transform(p=zero,r=zero,s=one){
  if(!Array.isArray(s))s=[s,s,s];
  return new T.Matrix4().compose(v(p),Q(r),v(s));
}
export function value(source,f){return typeof source==='function'?source(f):source}
export function stack(top,child){return f=>value(top,f).clone().multiply(value(child,f))}
const rectangles=new T.PlaneGeometry(1,1);
const cache=new Map();
function unit(key,build){
  if(!cache.has(key))cache.set(key,build());return cache.get(key);
}
export class Prop extends Sculpt{
  constructor(fine=true){super(fine);this.ghost=null;this.wrap=[];this.surface=surface.worn;this.scale=1}
  put(g,...args){
    const {uv,position}=g.attributes;
    for(let i=0;i<position.count;i++)this.wrap.push(uv?.getX(i)??0,uv?.getY(i)??0,this.surface,this.ghost||'',this.scale);
    return super.put(g,...args);
  }
  like(type,draw,size=1){
    const old=this.surface,last=this.scale;
    this.surface=type;this.scale=size;draw(this);this.surface=old;this.scale=last;
    return this;
  }
  texture(name,draw){const old=this.ghost;this.ghost=name;draw(this);this.ghost=old;return this}
  sign(name,pos,w,h,rot=zero,c=0xffffff,f=paint,kind=surface.worn){
    return this.texture(name,()=>this.like(kind,()=>this.put(rectangles,c,f,pos,rot,[w,h,1])));
  }
  tube(c,f,a,b,r,top=r,n=16){
    const seg=this.fine?n:Math.min(n,9);
    const g=unit(['tube',seg,r===0?0:top/r].join(':'),()=>new T.CylinderGeometry(r===0?1:top/r,r===0?0:1,1,seg));
    return this.put(g,c,f,lerp(a,b,.5),axis(a,b),[r||top,v(b).distanceTo(v(a)),r||top]);
  }
  case(c,f,p,dims,bevel=.018,rot=zero,n=3){
    const radius=Math.min(bevel,...dims.map(a=>a*.4999));
    const g=unit(['case',...dims,radius,n].join(':'),()=>{
      const count=n*2+1,shape=new T.BoxGeometry(1,1,1,count,count,count);
      const {position,normal}=shape.attributes;
      const a=new T.Vector3(),b=new T.Vector3();
      const half=dims.map(x=>x*.5-radius);
      for(let i=0;i<position.count;i++){
        a.fromBufferAttribute(position,i);
        for(const [j,key] of ['x','y','z'].entries()){
          const s=Math.sign(a[key]),t=(Math.abs(a[key])*count-.5)/n;
          a[key]=s*half[j];b[key]=s*t;
        }
        b.normalize();a.addScaledVector(b,radius);
        position.setXYZ(i,a.x,a.y,a.z);normal.setXYZ(i,b.x,b.y,b.z);
      }
      return shape;
    });
    return this.put(g,c,f,p,rot);
  }
  ring(c,f,p,R,r,rot=zero,stretch=one,n=40){
    const g=unit(['ring',n,r/R].join(':'),()=>new T.TorusGeometry(1,r/R,8,n));
    return this.put(g,c,f,p,rot,stretch.map(a=>R*a));
  }
  round(c,f,p,r,rot=zero,n=28){
    const g=unit('round'+n,()=>new T.SphereGeometry(1,n,Math.max(5,n*.64|0)));
    return this.put(g,c,f,p,rot,typeof r==='number'?[r,r,r]:r);
  }
  disc(c,f,p,r,d,rot=zero,n=36){
    const g=unit('cap'+n,()=>new T.CylinderGeometry(1,1,1,n).rotateX(PI/2));
    return this.put(g,c,f,p,rot,[r,r,d]);
  }
  bolt(p,r=.012,c=chrome,rot=zero){
    this.disc(c,bright,p,r,r*.87,rot,6);
  }
  grid(c,finish,w,h,point,tint){
    const plane=new T.PlaneGeometry(1,1,w,h),p=plane.attributes.position;
    for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)p.setXYZ(y*(w+1)+x,...point(x/w,y/h,x,y));
    plane.computeVertexNormals();
    return this.put(plane,c,finish,zero,zero,one,tint);
  }
}
export function prop(draw,fine=true){const m=new Prop(fine);draw(m);return m}
export const daylight={
  sun:[-.52,.20,-1],power:[5.3,2.76,1.06],sky:[.045,.157,.26],
  horizon:[1.06,.52,.21],fill:[.32,.46,.63],bounce:[.42,.21,.1],
  rim:[1,.28,.8],back:[0,0,0],air:[.71,.365,.19],fog:.0065,dust:.16,
  sunSize:.038,weather:.56,seed:551,stars:.0,ao:1,blue:0,
};
export const camera={
  eye:[0,1.65,4.2],aim:[0,1.2,0],angle:45,roll:0,focus:0,aperture:.008,exposure:1,
  bloom:.25,flare:.26,grit:.012,crush:1,temperature:0
};
export function lampAt(xyz,power,range=4,radius=.07,shadows=1,flare=0){
  return [...xyz,...power,range,radius,shadows,flare];
}
export function plume(p,r,c,opacity,seed,light=0){return [...p,...r,...c,opacity,seed,light]}
export class Set3D{
  constructor(folder,frames,rate=24){
    this.folder=folder;this.frames=frames;this.rate=rate;
    this.models=new Map();this.crew=[];this.instances=[];this.textures=new Map();
    this.light={};this.shot=()=>({});this.sources=[];this.mist=[];
  }
  at(model,transformer=transform()){
    if(typeof model==='function')model=prop(model);
    if(!model.tri.length)throw Error('Empty geometry');
    if(!this.models.has(model))this.models.set(model,this.models.size);
    this.instances.push([this.models.get(model),transformer]);
    return model;
  }
  add(model,p,r,s){return this.at(model,transform(p,r,s))}
  lamp(source){this.sources.push(source)}
  smoke(source){this.mist.push(source)}
  save(path){
    const fd=openSync(path,'w');
    const binary=a=>{
      const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);
      let off=0;while(off<b.length)off+=writeSync(fd,b,off,b.length-off);
    };
    const floats=(...a)=>{
      const data=Float32Array.from(a.flat());
      if(!data.every(Number.isFinite))throw Error('Invalid geometry or animation '+JSON.stringify(a).slice(0,200));
      binary(data);
    };
    const word=(...a)=>binary(Uint32Array.from(a));
    for(const g of this.models.keys()){
      for(let k=3;k<g.wrap.length;k+=5){
        const name=g.wrap[k];if(name&&!this.textures.has(name))this.textures.set(name,this.textures.size+1);
      }
    }
    word(0x32535854,this.models.size,this.instances.length,this.frames,this.textures.size);
    for(const name of this.textures.keys()){
      const file=Buffer.from(join(this.folder,name+'.png'),'utf8');
      word(file.length);writeSync(fd,file);
    }
    const l={...daylight,...this.light};
    floats(l.sun,l.power,l.sky,l.horizon,l.fill,l.bounce,l.rim,l.back,l.air,l.fog,l.dust,l.sunSize,l.weather,l.seed,l.stars,l.ao,l.blue);
    let faces=0;
    for(const g of this.models.keys()){
      word(g.p.length/3,g.tri.length/3);
      faces+=g.tri.length/3;
      const a=new Float32Array(g.p.length/3*18);
      for(let k=0;k<g.p.length/3;k++){
        for(let i=0;i<3;i++){
          a[k*18+i]=g.p[k*3+i];a[k*18+3+i]=g.n[k*3+i];a[k*18+6+i]=g.c[k*3+i];
        }
        for(let i=0;i<4;i++)a[k*18+9+i]=g.m[k*4+i];
        for(let i=0;i<5;i++)a[k*18+13+i]=i===3?(this.textures.get(g.wrap[k*5+i])||0):g.wrap[k*5+i];
      }
      if(!a.every(Number.isFinite))throw Error('Invalid vertex');
      binary(a);binary(Uint32Array.from(g.tri));
      word(g.skin?.joints??0);
      if(g.skin){
        binary(Uint16Array.from(g.skin.indices));
        binary(Float32Array.from(g.skin.weights));
      }
    }
    binary(Uint32Array.from(this.instances,([model])=>model));
    for(let frame=0;frame<this.frames;frame++){
      const f={i:frame,t:frame/this.rate,u:frame/Math.max(1,this.frames-1),length:this.frames/this.rate};
      // Evaluate the lens after the rigs. A focus mark attached to a
      // moving eye must use this frame's bones, even on the first frame.
      for(const update of this.crew)update(f);
      const c={...camera,...value(this.shot,f)};
      floats(c.eye,c.aim,c.angle,c.roll,c.focus,c.aperture,c.exposure,c.bloom,c.flare,c.grit,c.crush,c.temperature,f.t);
      const matrices=new Float32Array(16*this.instances.length);
      this.instances.forEach(([,mat],i)=>matrices.set(value(mat,f).elements,i*16));
      if(!matrices.every(Number.isFinite))throw Error('Invalid transform');
      binary(matrices);
      for(const g of this.models.keys())if(g.skin){
        const joints=g.skin.frames();
        if(joints.length!==g.skin.joints)throw Error('Incomplete pose');
        for(const matrix of joints)floats(...matrix.elements);
      }
      for(const list of [this.sources,this.mist]){
        const items=list.map(source=>value(source,f)).filter(Boolean);
        word(items.length);
        for(const item of items){
          if(item.length!==(list===this.sources?10:12))throw Error('Incomplete light or mist');
          floats(item);
        }
      }
    }
    closeSync(fd);
    console.log(path,faces.toLocaleString('en-US'),'unique faces,',this.instances.length,'objects,',this.frames,'frames');
  }
}
