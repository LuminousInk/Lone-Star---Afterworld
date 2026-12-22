// Inlaid symbols and flanged bearings for the three heavy costumes.
import {T,TAU,sin,cos,both,v,lerp,metal,chrome,satin,paint,enamel,hide,rubber,iron,steel,black,red,wine,brass,
  ivory,oxblood} from './forge.mjs';
export const porcelain=0xf0ede3,shadowWhite=0xbab9b2,cerise=0xda1625,carbon=0x2b2f34;
export const cobalt=0x232b38,slate=0x41434f;

export function hub(k,p,r,rot=[0,0,0],rim=iron,inlay=steel){
  k.at(p,rot,()=>{
    k.tube(black,rubber,[0,0,-1.86],[0,0,.24],r*1.09,r*1.04,24);
    k.tube(rim,metal,[0,0,0],[0,0,1.06],r,r*.883,24);
    k.ring(inlay,chrome,[0,0,1.02],r*.827,.21);
    k.tube(iron,metal,[0,0,1.03],[0,0,1.41],r*.556,r*.56,16);
    k.tube(inlay,chrome,[0,0,1.43],[0,0,1.63],r*.33,r*.31,8);
    k.plate(black,rubber,[0,0,1.673],r*.44,.24,.14,.021,[0,0,-.59]);
    for(let i=0;i<6;i++){
      const a=TAU*i/6;
      k.stud(i%2?black:inlay,metal,[r*.71*sin(a),r*.71*cos(a),1.13],r*.072);
    }
  });
}
export function cylinderPack(k,a,b,r,c=steel){
  const pt=t=>lerp(a,b,t);
  k.tube(steel,chrome,a,b,r*.63,r*.63);
  k.tube(c,metal,a,pt(.58),r,r*.93);
  for(const t of [.03,.14,.52,.87,.97])k.tube(t>.7?iron:brass,metal,pt(t-.025),pt(t+.025),r*1.07,r*1.07);
  for(const p of [a,b])k.oval(iron,metal,p,[r*1.33,r*1.33,r*1.33]);
}

export function skull(k,p,rot,s=.75,c=ivory){
  k.at(p,rot,()=>{
    k.form(c,satin,[[-4.62,1.57,1.09,.13],[-4.15,2.21,1.71,.29],[-2.49,2.34,1.73,.52],[-1.94,3.59,1.98,.21],
      [-.81,3.52,1.83,.11],[.51,3.72,2.13,.17],[1.54,3.64,2.52,.15],[2.89,3.18,2.47],[3.91,2.04,1.81],[4.38,.64,.59]],.82,null,24);
    for(const j of both){
      k.oval(black,rubber,[j*1.67,-.48,1.91],[1.24,1.04,.59],[0,.23*j,j*.36]);
      k.seam(c,metal,[[j*.31,.07,2.42],[j*1.67,.61,2.43],[j*3.09,.91,1.31]],.29,11);
      k.oval(c,satin,[j*2.69,-1.54,1.38],[.68,.47,.55]);
      k.tube(black,rubber,[j*.33,-2.22,2.36],[j*.13,-1.03,2.37],.38,.08,9);
    }
    for(let j=-2;j<=2;j++){
      k.plate(c,metal,[j*.74,-3.41,1.93-.18*abs(j)],.56,1.41,.72,.19,[0,j*.13,0]);
      k.plate(iron,metal,[j*.74,-3.43,2.31-.18*abs(j)],.51,.18,.08,.025);
    }
  },[s,s,s]);
}
const abs=Math.abs;

export function roseBadge(k,p,angle,size=1){
  k.at(p,angle,()=>{
    k.seam(0x344132,hide,[[.31,0,0],[1.11,-1.62,.16],[-.27,-3.67,.09],[.84,-5.41,.06]],.22);
    for(const j of both)k.oval(0x44542a,paint,[1.11*j,-2.8,.19],[.67,1.76,.19],[0,.14,-j*.71]);
    for(let m=0;m<3;m++){
      const r=2.27-.71*m;
      for(let i=0;i<5;i++){
        const a=TAU*i/5+m*.46,x=r*sin(a),y=r*cos(a);
        k.oval(oxblood,paint,[x,y,.25*m],[1.72-m*.34,1.4-.25*m,.41],[.17,0,-a]);
        k.oval(i%2?red:cerise,enamel,[x*.96,y*.96,.25*m+.22],[1.53-m*.36,1.12-m*.21,.34],[.23,0,-a]);
      }
    }
    k.stud(wine,hide,[0,0,1.1],.63);
  },[size,size,size]);
}
export function fins(k,p,q,u,depth,c){
  // Thin double-bevel ribs. The raised spine catches a highlight even from
  // the end of a profile view. The vertices are shared along each facet.
  const a=v(p),b=v(q),z=v(u),n=b.clone().sub(a).cross(z.clone().sub(a)).normalize().multiplyScalar(depth*.5);
  const points=[],indices=[],mid=a.clone().add(b).add(z).multiplyScalar(1/3);
  for(const s of both){
    const r=mid.clone().addScaledVector(n,1.54*s),ends=[a,b,z].map(t=>t.clone().addScaledVector(n,s));
    for(let i=0;i<3;i++){
      const f=ends[i],g=ends[(i+1)%3],start=points.length/3;
      points.push(...f.toArray(),...g.toArray(),...r.toArray());
      indices.push(start,start+(s>0?1:2),start+(s>0?2:1));
      if(s>0){
        points.push(...g.clone().addScaledVector(n,-2).toArray(),...f.clone().addScaledVector(n,-2).toArray());
        indices.push(start,start+4,start+3,start,start+3,start+1);
      }
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setIndex(indices);geo.computeVertexNormals();k.put(geo,c,paint);
}
