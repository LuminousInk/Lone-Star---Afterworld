import {PNG} from 'pngjs';
import * as T from '../../vendor/three.module.min.js';

// Bake vertex contact shadows from an enclosing sphere of orthographic
// cameras. Only nearby layers darken the paint, so joint movement won't
// leave a hard cast shadow on a coat or over the ground.
export function ambient(model,res=640,count=22){
  const list=[],matrix=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3();
  model.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3());
  const radius=box.getSize(new T.Vector3()).length()*.515;
  for(const m of model.children)collect(m);
  function collect(m){
    if(!m.geometry){m.children.forEach(collect);return}
    const g=m.geometry,num=g.attributes.position.count,xyz=new Float32Array(num*3),norm=new Float32Array(num*3);
    matrix.getNormalMatrix(m.matrixWorld);
    for(let i=0;i<num;i++){
      p.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m.matrixWorld).sub(center).toArray(xyz,i*3);
      n.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(matrix).toArray(norm,i*3);
    }
    const ao=g.userData.ao=new Float32Array(num);
    list.push({xyz,norm,tri:g.index.array,ao,total:new Float32Array(num),px:new Float32Array(num),py:new Float32Array(num),depth:new Float32Array(num)});
  }
  const plane=new Float32Array(res*res),scale=(res*.5-2)/radius;
  for(let sample=0;sample<count;sample++){
    const y=1-2*(sample+.5)/count,h=Math.sqrt(1-y*y),a=sample*2.399963;
    const eye=new T.Vector3(Math.cos(a)*h,y,Math.sin(a)*h);
    const right=new T.Vector3(0,1,0).cross(eye).normalize(),up=eye.clone().cross(right);
    plane.fill(-Infinity);
    for(const {xyz,tri,px,py,depth} of list){
      for(let i=0;i<px.length;i++){
        p.fromArray(xyz,i*3);px[i]=res/2+p.dot(right)*scale;py[i]=res/2+p.dot(up)*scale;depth[i]=p.dot(eye);
      }
      for(let t=0;t<tri.length;t+=3){
        const i=tri[t],j=tri[t+1],k=tri[t+2];
        const x=px[i],y=py[i],z=depth[i],ax=px[j]-x,ay=py[j]-y,bx=px[k]-x,by=py[k]-y;
        const det=ax*by-ay*bx;if(Math.abs(det)<.0001)continue;
        const l=Math.ceil(Math.min(x,px[j],px[k])),r=Math.floor(Math.max(x,px[j],px[k]));
        const lo=Math.ceil(Math.min(y,py[j],py[k])),hi=Math.floor(Math.max(y,py[j],py[k]));
        for(let v=lo;v<=hi;v++)for(let u=l;u<=r;u++){
          const w1=((u-x)*by-(v-y)*bx)/det,w2=(ax*(v-y)-ay*(u-x))/det;
          if(w1<0||w2<0||w1+w2>1)continue;
          const d=z+((depth[j]-z)*w1+(depth[k]-z)*w2),slot=v*res+u;
          if(d>plane[slot])plane[slot]=d;
        }
      }
    }
    for(const {norm,px,py,depth,total,ao} of list){
      for(let i=0;i<px.length;i++){
        n.fromArray(norm,i*3);
        const f=n.dot(eye);
        if(f<.13)continue;
        const weight=f*(.85+.15*y);
        total[i]+=weight;
        const at=Math.round(py[i])*res+Math.round(px[i]),dz=plane[at]-depth[i];
        if(dz>(.18+.21/f))ao[i]+=weight*(.53+.47*Math.exp(-dz*.081));
      }
    }
  }
  for(const {ao,total} of list)for(let i=0;i<ao.length;i++)ao[i]=1-Math.min(.64,.78*ao[i]/Math.max(.01,total[i]));
}

// Small tileable material relief and pigment maps. Encoded into the GLB
// itself so Blender and DCC tools never have to fetch an external image.
export function surfaceTile(kind,size=256){
  const stone=kind==='iron';
  let s=27391;
  const next=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const fields=[4,8,16,32,64,128,256].map(n=>({n,a:Float32Array.from({length:n*n},next)}));
  const sample=(x,y,{n,a})=>{
    const u=x*n/size,v=y*n/size,i=Math.floor(u),j=Math.floor(v),r=u-i,t=v-j;
    const get=(x,y)=>a[((j+y)%n)*n+(i+x)%n];
    return (1-t)*((1-r)*get(0,0)+r*get(1,0))+t*((1-r)*get(0,1)+r*get(1,1));
  };
  const heights=new Float32Array(size*size),paint=new PNG({width:size,height:size}),normal=new PNG({width:size,height:size});
  for(let i=0;i<size*size;i++){
    const x=i%size,y=Math.floor(i/size),[a,b,c,d,e,f,g]=fields.map(k=>sample(x,y,k));
    const coarse=.4*a+.24*b+.16*c+.13*d+.07*e;
    const fine=.41*f+.44*g+.15*e;
    const fiber=stone?0:.09*Math.cos((x+y)*Math.PI/2)*Math.sin((x-y)*Math.PI/2);
    heights[i]=fine*.64+coarse*.36+fiber;
    const fleck=stone&&fine>.81&&coarse>.58;
    const v=(170+64*coarse+64*fine+41*fiber);
    paint.data.set([Math.min(255,v),Math.min(255,v*(fleck?.71:1)),Math.min(255,v*(fleck?.63:1)),255],i*4);
  }
  if(stone)for(let i=0;i<130;i++){
    const x=next()*size,y=next()*size,a=next()*Math.PI;
    for(let j=0;j<4+32*next()**1.7;j++){
      const k=(Math.round(x+j*Math.cos(a))%size+size)%size+Math.round(y+j*Math.sin(a))%size*size;
      heights[k]-=.28;paint.data.set([255,246,226,255],k*4);
    }
  }
  const at=(x,y)=>heights[(x+size)%size+(y+size)%size*size];
  for(let i=0;i<heights.length;i++){
    const x=i%size,y=Math.floor(i/size),v=new T.Vector3(at(x-1,y)-at(x+1,y),at(x,y-1)-at(x,y+1),1).normalize();
    normal.data.set([...v.toArray().map(t=>Math.round(127.5*(1+t))),255],i*4);
  }
  return {paint:PNG.sync.write(paint),normal:PNG.sync.write(normal)};
}
