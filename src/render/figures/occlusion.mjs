// Cache how much of the sky each vertex sees in the assembled rest pose.
// The mesh stays in centimetres until it is attached to the board. A small
// set of orthographic depth fields is enough to pick out the inside of a
// collar, overlapping armour plates and the straps under a pack. These
// shadows follow the skin and never replace the moving directional light.
import * as T from '../../../vendor/three.module.min.js';

const phi=(1+Math.sqrt(5))*.5;
const directions=[];
for(const x of [-1,1])for(const y of [-phi,phi]){
  directions.push([x,y,0],[0,x,y],[y,0,x]);
}
const pole=new T.Vector3(0,1,0);
const gridSize=224;
const clamp=x=>Math.max(0,Math.min(1,x));

// Grid points are pixel centres. Use incremental barycentric coordinates,
// in both windings, so thin cloth also shields the surfaces beneath it.
function raster(depth,a,b,c,triangles){
  const n=gridSize;
  depth.fill(-1e4);
  for(let i=0;i<triangles.length;i+=3){
    const p=triangles[i],q=triangles[i+1],r=triangles[i+2];
    const x=a[p],y=b[p],z=c[p];
    const u=a[q]-x,v=b[q]-y,s=a[r]-x,t=b[r]-y,det=u*t-v*s;
    if(Math.abs(det)<.00005)continue;
    // The projection leaves a one-pixel gutter around its measured bounds.
    const x0=Math.ceil(Math.min(x,a[q],a[r])),x1=Math.floor(Math.max(x,a[q],a[r]));
    if(x1<x0)continue;
    const y0=Math.ceil(Math.min(y,b[q],b[r])),y1=Math.floor(Math.max(y,b[q],b[r]));
    const du=t/det,dv=-v/det,dz=c[q]-z,ez=c[r]-z;
    for(let row=y0;row<=y1;row++){
      let j=row*n+x0;
      let f=((x0-x)*t-(row-y)*s)/det,g=(u*(row-y)-v*(x0-x))/det;
      for(let k=x0;k<=x1;k++,j++,f+=du,g+=dv){
        if(f<-.00001||g<-.00001||f+g>1.00001)continue;
        const d=z+f*dz+g*ez;
        if(d>depth[j])depth[j]=d;
      }
    }
  }
}

export function bakeFigureShadow(group){
  const parts=[];
  let count=0,corners=0;
  group.updateMatrixWorld(true);
  group.traverse(o=>{
    const g=o.geometry;
    if(!o.isMesh||!g.index||!g.attributes.finish||g.userData.shaded)return;
    parts.push({g,start:count,matrix:o.matrixWorld});
    count+=g.attributes.position.count;corners+=g.index.count;
  });
  if(!parts.length)return group;
  const field=()=>new Float32Array(count);
  const x=field(),y=field(),z=field(),nx=field(),ny=field(),nz=field();
  const a=field(),b=field(),c=field(),total=field(),hidden=field();
  const n=gridSize,depth=new Float32Array(n*n),indices=new Uint32Array(corners);
  const vertex=new T.Vector3(),normal=new T.Matrix3();
  let j=0;
  for(const {g,start,matrix} of parts){
    normal.getNormalMatrix(matrix);
    const {position,normal:axis}=g.attributes;
    for(let i=0;i<position.count;i++){
      const p=start+i;
      vertex.fromBufferAttribute(position,i).applyMatrix4(matrix);
      x[p]=vertex.x;y[p]=vertex.y;z[p]=vertex.z;
      vertex.fromBufferAttribute(axis,i).applyNormalMatrix(normal);
      nx[p]=vertex.x;ny[p]=vertex.y;nz[p]=vertex.z;
    }
    for(const i of g.index.array)indices[j++]=i+start;
  }
  for(const point of directions){
    const d=new T.Vector3(...point).normalize();
    const right=new T.Vector3().crossVectors(d,pole).normalize();
    const up=new T.Vector3().crossVectors(right,d);
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    for(let i=0;i<count;i++){
      const u=x[i]*right.x+y[i]*right.y+z[i]*right.z;
      const v=x[i]*up.x+y[i]*up.y+z[i]*up.z;
      a[i]=u;b[i]=v;c[i]=x[i]*d.x+y[i]*d.y+z[i]*d.z;
      x0=Math.min(x0,u);x1=Math.max(x1,u);
      y0=Math.min(y0,v);y1=Math.max(y1,v);
    }
    const scale=(n-3)/Math.max(.1,x1-x0,y1-y0);
    for(let i=0;i<count;i++){
      a[i]=1+(a[i]-x0)*scale;
      b[i]=1+(b[i]-y0)*scale;
    }
    raster(depth,a,b,c,indices);
    for(let i=0;i<count;i++){
      const incidence=d.x*nx[i]+d.y*ny[i]+d.z*nz[i];
      if(incidence<=0)continue;
      total[i]+=incidence;
      const gap=depth[Math.round(b[i])*n+Math.round(a[i])]-c[i];
      // A larger bias at grazing angles prevents the same surface from
      // hiding itself. Ignore distant limbs once they are able to swing.
      const bias=.27+(.32+1.32*(1-incidence))/scale;
      hidden[i]+=incidence*clamp((gap-bias)*1.68)*(1-.81*clamp((gap-18)/46));
    }
  }
  for(const {g,start} of parts){
    const bytes=new Uint8Array(g.attributes.position.count);
    for(let i=0;i<bytes.length;i++){
      const j=start+i;
      bytes[i]=Math.round(255*clamp(hidden[j]/Math.max(.001,total[j])));
    }
    g.setAttribute('cavity',new T.BufferAttribute(bytes,1,true));
    g.userData.shaded=true;
  }
  return group;
}
