// Project the midpoint of an edge on to the tangent planes of both
// endpoints. Shared edge indices keep this watertight around moving eyes.
import {v} from './sculpt.mjs';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function sharpen(g,vertices,edges,levels=2){
  const pos=Array.from(g.p.slice(0,vertices*3)),tint=Array.from(g.c.slice(0,vertices*3));
  const nor=Array.from(g.n.slice(0,vertices*3));
  let faces=Array.from(g.tri.slice(0,edges));
  if(!faces.every(x=>x<vertices)||g.m[0]<.71||g.m[0]>.73)throw new Error('Unexpected face layer');
  for(let level=0;level<levels;level++){
    const pairs=new Map(),next=[],count=pos.length/3;
    function mid(i,j){
      const key=Math.min(i,j)*count+Math.max(i,j);
      if(pairs.has(key))return pairs.get(key);
      const a=v([]).fromArray(pos,3*i),b=v([]).fromArray(pos,3*j);
      const na=v([]).fromArray(nor,3*i),nb=v([]).fromArray(nor,3*j);
      const delta=b.clone().sub(a);
      const t=.123*clamp(na.dot(nb)*1.141);
      const p=a.lerp(b,.5).addScaledVector(na,-t*delta.dot(na)).addScaledVector(nb,t*delta.dot(nb));
      const point=pos.length/3;pos.push(...p.toArray());
      for(let l=0;l<3;l++)tint.push((tint[3*i+l]+tint[3*j+l])*.5);
      nor.push(...na.add(nb).normalize().toArray());pairs.set(key,point);
      return point;
    }
    for(let i=0;i<faces.length;i+=3){
      const a=faces[i],b=faces[i+1],c=faces[i+2];
      const p=mid(a,b),q=mid(b,c),r=mid(c,a);
      next.push(a,p,r,p,b,q,r,q,c,p,q,r);
    }
    faces=next;
  }
  return {pos,tint,faces};
}
