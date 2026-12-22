// Sculpting tools in centimetres. The reference crew share a local frame
// (+Y up, +Z facing the viewer) and a small library of surface finishes.
import * as T from '../../../../vendor/three.module.min.js';
import {Sculpt,PI,TAU,sin,cos,v,lerp,axis,metal,copper,cloth,leather,rubber,paint,glass,lens,skin,hair,lamp} from '../sculpt.mjs';
export {T,PI,TAU,sin,cos,v,lerp,axis,metal,copper,cloth,leather,rubber,paint,glass,lens,skin,hair,lamp};
export const both=[-1,1],abs=Math.abs,exp=Math.exp;
export const silk=[.57,.02,.32,0],enamel=[.31,.29,.58,0],satin=[.46,.57,.46,0],
  bronze=[.3,.74,.4,0],suede=[.85,.03,.63,0],hide=[.49,.06,.42,0],ebony=[.41,.16,.37,0],
  chrome=[.21,.76,.18,0],opal=[.16,.29,.05,.22],ash=[.8,.12,.96,0],goldLeaf=[.27,.64,.28,.033];
export const iron=0x494a4b,steel=0x99958c,edge=0xc9bc9a,brass=0xcb8e42,bronzite=0x97502b,
  gold=0xe5ad51,lightGold=0xf8d292,ivory=0xf3e0c6,red=0xb42123,oxblood=0x5b1420,wine=0x832037,
  black=0x151315,jet=0x262226,tar=0x302729,chocolate=0x4d2a1d,coffee=0x331c17,leatherRed=0x79402b,
  sand=0xbd8054,bone=0xd9be92,scarlet=0xe73117,hot=0xff6927,honey=0xffb52c,pale=0xead1b8,rose=0xb87563;
export const color=(code,k)=>new T.Color(code).multiplyScalar(k);
export const pointAt=(p,x=0,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z];
export const breathe=(t,freq=.43)=>sin(t*freq*TAU);
export const rad=PI/180;
const tubes=new Map(),rings=new Map();
const forward=new T.Vector3(0,0,1);
const dot=new T.SphereGeometry(1,8,6),bead=new T.SphereGeometry(1,12,9);
const signPower=(x,n)=>Math.sign(x)*Math.pow(abs(x),n);
function path(points){
  return new T.CatmullRomCurve3(points.map(v),false,'centripetal');
}
export class Forge extends Sculpt{
  constructor(fine=true){super(fine);this.seed=48493}
  rnd(){return (this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0)/4294967296}
  tube(c,f,a,b,r,top=r,n=16){
    const steps=this.fine?n:Math.min(7,n),q=r?top/r:0;
    if(!r)return super.tube(c,f,a,b,r,top,n);
    const key=steps+'-'+q;let g=tubes.get(key);
    if(!g){
      g=new T.CylinderGeometry(q,1,1,steps);
      if(tubes.size<256||q===1)tubes.set(key,g);
    }
    return this.put(g,c,f,lerp(a,b,.5),axis(a,b),[r,v(b).distanceTo(v(a)),r]);
  }
  stud(c,f,p,w,d=w*.51,rot=[0,0,0]){
    if(w<.36&&!this.fine)return;
    this.put(this.fine&&w>.55?bead:dot,c,f,p,rot,[w,w,d]);return this;
  }
  ring(c,f,p,r,t,ratio=1,rot=[0,0,0],n=24){
    const key=r+'-'+t+'-'+this.fine+'-'+n;
    let g=rings.get(key);
    if(!g){
      g=new T.TorusGeometry(r,t,this.fine?6:4,this.fine?n:Math.min(12,n));
      if(rings.size<160)rings.set(key,g);
    }
    this.put(g,c,f,p,rot,[1,ratio,1]);return this;
  }
  plate(c,f,p,w,h,d,l=.18,rot=[0,0,0]){return this.box(c,f,p,[w,h,d],rot,l)}
  seam(c,f,points,w=.1,n=16){this.curve(c,f,points,w,n,5);return this}
  // A pinched or fluted sweep, independent radius and depth profiles.
  sweep(c,f,points,profile,ratio=1,n=18,sides=10,twist=0,orient=null,shade=null){
    const curve=path(points),m=this.fine?n:Math.max(4,Math.ceil(n*.45));
    const frames=curve.computeFrenetFrames(m,false);
    const widths=typeof profile==='number'?()=>profile:Array.isArray(profile)?t=>{
      const s=t*(profile.length-1),i=Math.floor(s);
      return profile[i]+((profile[i+1]??profile[i])-profile[i])*(s-i);
    }:profile;
    const front=orient?v(orient):null;
    this.sheet(c,f,this.fine?sides:Math.min(7,sides),m,(u,t)=>{
      const i=Math.round(t*m),p=curve.getPointAt(t),z=frames.tangents[i];
      const a=front?z.clone().cross(front).normalize():frames.normals[i];
      const b=front?z.clone().cross(a).normalize():frames.binormals[i];
      const w=widths(t),angle=u*TAU+twist*t;
      return p.addScaledVector(a,w*cos(angle)).addScaledVector(b,w*sin(angle)*ratio).toArray();
    },shade,true);
  }
  // Smooth seam normals on closed tubes and optional procedural pigment.
  sheet(c,f,n,m,fn,shade,closed=false){
    const xyz=[],tri=[],q=closed?n:n+1;
    for(let j=0;j<=m;j++)for(let i=0;i<q;i++){
      const p=fn(i/n,j/m);xyz.push(...p);
      if(j>0&&i<n){
        const a=(j-1)*q+i,b=(j-1)*q+(i+1)%q;
        tri.push(a,b,b+q,a,b+q,a+q);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(tri);g.computeVertexNormals();
    this.put(g,c,f,undefined,undefined,undefined,shade?(a,p,b,i)=>shade(a,(i%q)/n,Math.floor(i/q)/m,p,b):undefined);
  }
  stitch(points,c=bone,r=.068,step=.79){
    if(!this.fine)return;
    const q=path(points),n=Math.max(2,Math.ceil(q.getLength()/step));
    for(let i=0;i<n;i++)this.tube(c,cloth,q.getPointAt((i+.12)/n).toArray(),q.getPointAt((i+.75)/n).toArray(),r,r,4);
  }
  cable(points,r=1.18,c=jet,rib=iron,spacing=.64){
    const q=path(points),n=Math.ceil(q.getLength()/spacing);
    this.curve(c,rubber,points,r,Math.max(12,Math.ceil(n*.58)),10);
    const stride=this.fine?1:3;
    for(let i=0;i<n;i+=stride){
      const a=q.getPointAt((i+.18)/n).toArray(),b=q.getPointAt(Math.min(1,(i+.68)/n)).toArray();
      this.tube(i<=1||i>=n-2?brass:rib,metal,a,b,r*1.144,r*1.148,10);
    }
  }
  chain(points,width=.72,c=iron,pitch=1.49){
    const q=path(points),n=Math.round(q.getLength()/pitch);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,p=q.getPointAt(t),u=q.getTangentAt(t);
      const z=forward.clone().addScaledVector(u,-u.z).normalize(),x=u.clone().cross(z);
      if(i%2===1){x.applyAxisAngle(u,1.1);z.applyAxisAngle(u,1.1)}
      const rot=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,u,z));
      this.ring(c,satin,p.toArray(),width,.17*width+.055,1.49,rot,12);
    }
  }
  // A bevel following the local tangent of a shaped belt.
  belt(c,f,y,rx,rz,w,lean=0,bevel=.29,z=0,hem=null,power=.84){
    const edgeAlong=(a,d=0,r=0)=>[signPower(sin(a),power)*(rx+r),y+d+lean*sin(a-.52),z+signPower(cos(a),power)*(rz+r)];
    this.form(c,f,[[y-w/2,rx-bevel,rz-bevel,z],[y-w/2+bevel,rx,rz,z],[y+w/2-bevel,rx,rz,z],[y+w/2,rx-bevel,rz-bevel,z]],
      power,(p,a)=>p[1]+=lean*sin(a-.52),48,false);
    if(hem)for(const j of both)this.sheet(hem,leather,48,1,(u,t)=>edgeAlong(u*TAU,j*(w*.5-.36)+.136*t,.035),null,true);
    return edgeAlong;
  }
  buckle(p,w,h,rot=[0,0,0],c=steel){
    this.at(p,rot,()=>{
      for(const s of both){
        this.plate(c,satin,[s*w*.47,0,0],.52,h,.62,.19);
        this.plate(c,satin,[0,s*h*.47,0],w,.56,.62,.19);
      }
      this.tube(c,chrome,[0,-.42*h,.28],[0,h*.43,.28],.174);
      this.tube(c,satin,[0,.06,.4],[w*.54,.08,.48],.19);
    });
  }
  spike(p,q,r=1,c=edge){
    this.tube(c,satin,p,q,r,.032,9);
    this.tube(iron,metal,p,lerp(p,q,.14),r*1.29,r*.99,12);
  }
}
