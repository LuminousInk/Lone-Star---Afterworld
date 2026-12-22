// Centimetres, Y up, Z forward. Each moving assembly is baked into one
// indexed mesh, including its paint, wear, metal, cloth and illuminated glass.
import * as T from '../../../vendor/three.module.min.js';
export const TAU=Math.PI*2,PI=Math.PI;
export const {sin,cos,abs}=Math;
const V=T.Vector3,Q=T.Quaternion, up=new V(0,1,0);
const rx=new T.Euler();
export const v=a=>new V(...a);
export const lerp=(a,b,t)=>v(a).lerp(v(b),t).toArray();
export const axis=(a,b)=>new Q().setFromUnitVectors(up,v(b).sub(v(a)).normalize());
export const scaleColor=(color,f)=>new T.Color(color).multiplyScalar(f);
export const metal=[.43,.65,.83,0], copper=[.36,.69,.42,0], paint=[.51,.48,1,0],
  rubber=[.76,.055,.32,0], leather=[.67,.065,.54,0], cloth=[.91,.01,.59,0],glass=[.16,.47,.12,0],
  lens=[.22,.29,.05,.55], lamp=[.25,.11,0,1.95],skin=[.72,.015,.13,0],hair=[.62,.03,.24,0];
const sphere=new T.SphereGeometry(1,20,14),cheapBall=new T.SphereGeometry(1,10,7);
const block=new T.BoxGeometry(1,1,1);
const angular=(a,e)=>Math.sign(a)*Math.pow(abs(a),e);

// Variable-profile loft including asymmetric or custom cut rings. Vertex
// winding follows the outside of an elliptical section from bottom to top.
export function loft(rows,n=28,shape=1,warp=null,cap=true){
  const xyz=[],tri=[];
  for(const [i,[y,w,d,z=0,x=0]] of rows.entries()){
    for(let j=0;j<n;j++){
      const theta=TAU*j/n;
      const pt=[x+angular(sin(theta),shape)*w,y,z+angular(cos(theta),shape)*d];
      if(warp)warp(pt,theta,i,j);
      xyz.push(...pt);
      if(i>0){
        const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;
        tri.push(a,b,a+n,b,b+n,a+n);
      }
    }
  }
  if(cap){
    // Separate perimeter normals keep end caps flat next to tiny bevels.
    for(const row of [0,rows.length-1]){
      const [y,,,z=0,x=0]=rows[row],ci=xyz.length/3;
      xyz.push(x,y,z,...xyz.slice(row*n*3,(row+1)*n*3));
      for(let j=0;j<n;j++){
        const a=ci+1+j,b=ci+1+(j+1)%n;
        row?tri.push(ci,a,b):tri.push(ci,b,a);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(tri);g.computeVertexNormals();
  return g;
}
export class Sculpt{
  constructor(fine=true){
    this.p=[];this.n=[];this.c=[];this.m=[];this.tri=[];
    this.frame=new T.Matrix4();this.fine=fine;
  }
  at(pos,angle,draw,sc=[1,1,1]){
    const was=this.frame;
    const q=angle?.isQuaternion?angle:new Q().setFromEuler(rx.set(...angle));
    this.frame=was.clone().multiply(new T.Matrix4().compose(v(pos),q,v(sc)));
    draw(this);this.frame=was;
  }
  put(g,color,finish=cloth,pos=[0,0,0],rot=[0,0,0],scale=[1,1,1],tint=null){
    const q=rot.isQuaternion?rot:new Q().setFromEuler(rx.set(...rot));
    const mat=this.frame.clone().multiply(new T.Matrix4().compose(v(pos),q,v(scale)));
    const normalMatrix=new T.Matrix3().getNormalMatrix(mat);
    const {position:pv,normal:nv}=g.attributes;
    const c=new T.Color(color),p=new V(),n=new V();
    const first=this.p.length/3;
    for(let i=0;i<pv.count;i++){
      p.fromBufferAttribute(pv,i);n.fromBufferAttribute(nv,i);
      const col=tint?tint(c,p,n,i):c;
      p.applyMatrix4(mat);n.applyNormalMatrix(normalMatrix);
      this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);
      this.c.push(col.r,col.g,col.b);this.m.push(finish[0],finish[1],finish[2],finish[3]);
    }
    const count=g.index?g.index.count:pv.count;
    for(let i=0;i<count;i++)this.tri.push(first+(g.index?g.index.getX(i):i));
    return this;
  }
  form(c,f,rows,power=1,warp=null,n=32,cap=true,shade=null){
    return this.put(loft(rows,this.fine?n:Math.min(n,12),power,warp,cap),c,f,undefined,undefined,undefined,shade);
  }
  oval(c,f,p,r,rot=[0,0,0],shade=null){
    return this.put(this.fine&&Math.max(...r)>2?sphere:cheapBall,c,f,p,rot,r,shade);
  }
  box(c,f,p,dims,rot=[0,0,0],round=0){
    if(!round||!this.fine)return this.put(block,c,f,p,rot,dims);
    const [w,h,d]=dims.map(x=>x/2),a=Math.min(round,w*.81,h*.81,d*.81);
    const rows=[[-h,w-a,d-a],[-h+a*.27,w-a*.28,d-a*.28],[-h+a,w,d],[h-a,w,d],[h-a*.27,w-a*.28,d-a*.28],[h,w-a,d-a]];
    return this.put(loft(rows,16,.21),c,f,p,rot);
  }
  tube(c,f,a,b,rad,top=rad,n=16){
    const h=v(b).distanceTo(v(a));
    return this.put(new T.CylinderGeometry(top,rad,h,this.fine?n:Math.min(n,8)),c,f,lerp(a,b,.5),axis(a,b));
  }
  edge(c,f,a,b,w,d=w,round=0){
    return this.box(c,f,lerp(a,b,.5),[w,v(a).distanceTo(v(b)),d],axis(a,b),round);
  }
  hoop(c,f,p,R,r,rot=[0,0,0],ratio=1){
    return this.put(new T.TorusGeometry(R,r,this.fine?8:4,this.fine?28:12),c,f,p,rot,[1,ratio,1]);
  }
  curve(c,f,points,r,segments=18,n=7){
    const path=new T.CatmullRomCurve3(points.map(v));
    return this.put(new T.TubeGeometry(path,this.fine?segments:6,r,this.fine?n:4,false),c,f);
  }
  bolt(p,sz=.54,c=0xd3b989,rot=[0,0,0]){
    if(!this.fine)return;
    this.oval(c,copper,p,[sz,sz,sz*.51],rot);
  }
  // Flat ribbon with a smooth path and edge piping. Used for straps, webbing
  // and inlaid brass edging. A symmetric lift prevents z-fighting.
  strip(c,f,path,width,face=[0,0,1],rim=null){
    const curve=new T.CatmullRomCurve3(path.map(v));
    const a=[],b=[],xyz=[],tri=[],along=this.fine?18:6;
    for(let i=0;i<=along;i++){
      const t=i/along,p=curve.getPoint(t),tangent=curve.getTangent(t);
      const across=tangent.cross(v(face)).normalize().multiplyScalar(width*.5);
      a.push(p.clone().sub(across).toArray());b.push(p.clone().add(across).toArray());
      xyz.push(...a[i],...b[i]);
      if(i){const z=i*2;tri.push(z-2,z,z-1,z-1,z,z+1)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(tri);
    g.computeVertexNormals();this.put(g,c,f);
    if(rim&&this.fine)for(const edge of [a,b])this.curve(rim,f,edge,.12,along,4);
  }
  // Open parametric cloth surface with adjacent faces sharing normals.
  patch(c,f,columns,rows,surface){
    const xyz=[],tri=[];
    for(let y=0;y<=rows;y++)for(let x=0;x<=columns;x++){
      xyz.push(...surface(x/columns,y/rows));
      if(x&&y){
        const z=(columns+1)*y+x;
        tri.push(z-columns-2,z-columns-1,z,z,z-1,z-columns-2);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setIndex(tri);g.computeVertexNormals();
    this.put(g,c,f);
  }
  bake(mat,name='Assembly'){
    const g=new T.BufferGeometry();
    for(const [attr,values,n] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['finish',this.m,4]]){
      g.setAttribute(attr,new T.Float32BufferAttribute(values,n));
    }
    g.setIndex(this.tri);g.computeBoundingSphere();g.computeBoundingBox();
    if(mat?.userData.occlude)g.setAttribute('cavity',new T.BufferAttribute(new Uint8Array(this.p.length/3),1,true));
    const mesh=new T.Mesh(g,mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.name=name;
    mesh.userData.owned=true;
    return mesh;
  }
}
