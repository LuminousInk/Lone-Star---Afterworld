// Author surfaces in the supplied elevation. The third coordinate is
// physical depth along the camera axis. Rolls, sleeves and hoses have
// full closed sections. All the model-space results use centimetres.
import {T,Forge,PI,TAU,sin,cos,abs,v,metal,chrome,bronze,satin,rubber,enamel,paint,hide,leather,lamp,lens,glass,
  cloth} from '../forge.mjs';
export {T,Forge,PI,TAU,sin,cos,abs,v,metal,chrome,bronze,satin,rubber,enamel,paint,hide,leather,lamp,lens,glass,cloth};
export const unit=8.36,foot=1560,cx=610;
export const W=([x,y,z=0])=>[(x-cx)/unit,(foot-y)/unit,z/unit];
export const V=p=>v(W(p)),add=(p,x,y,z=0)=>[p[0]+x,p[1]+y,p[2]+z];
export const white=0xebeaea,ash=0xc6c1bf,shadow=0x928988,gray=0x726c6a,metallic=0x57504e,mud=0x433937,
  dark=0x302b2d,black=0x161517,rust=0x804122,ochre=0xc6784a,red=0xa2111b,poppy=0xc01923,claret=0x620e1b;
const signpow=(x,a)=>Math.sign(x)*Math.pow(abs(x),a);
export function path(k,c,points,w=2.1,m=metal,steps=0){
  if(!k.fine&&w<1.18)return;
  if(points.length===2)k.tube(c,m,W(points[0]),W(points[1]),w/unit,w/unit,8);
  else k.seam(c,m,points.map(W),w/unit,steps||Math.max(7,points.length*3));
}
export function pipe(k,c,a,b,r,tip=r,m=metal,sides=18){
  k.tube(c,m,W(a),W(b),r/unit,tip/unit,sides);
}
export function ball(k,c,p,w,h=w,d=w,m=enamel,rot=[0,0,0]){
  k.oval(c,m,W(p),[w/unit,h/unit,d/unit],rot);
}
export function dot(k,p,r=2.8,c=dark,d=r*.6){
  k.stud(c,metal,W(p),r/unit,d/unit);
}
export function ring(k,p,w,h,t,c=black,rot=[0,0,0],m=metal){
  k.ring(c,m,W(p),w/unit,t/unit,h/w,rot,34);
}
export function point(k,a,b,r=5,c=metallic){
  pipe(k,c,a,b,r,.86,satin,10);pipe(k,dark,a,inter(a,b,.083),r*1.26,r,metal,10);
}
export const inter=(a,b,t)=>a.map((q,i)=>q+t*(b[i]-q));
function loop(pts,n){
  const q=new T.CatmullRomCurve3(pts.map(v),true,'centripetal');
  return Array.from({length:n},(_,i)=>q.getPoint(i/n).toArray());
}
// A forged cap has a curved front, a rolled edge and a closed back.
// The supplied edge can be non-planar. An asymmetric bulge can therefore
// follow an oblique mounting surface, such as a diagonal shoulder strap.
export function shell(k,c,edge,apex,depth=24,{smooth=true,line=0,finish=enamel,roll=.8,rear=null}={}){
  const rim=smooth?loop(edge,edge.length*(k.fine?4:2)):[...edge];
  const area=rim.reduce((a,p,i)=>{const q=rim[(i+1)%rim.length];return a+p[0]*q[1]-q[0]*p[1]},0);
  if(area<0)rim.reverse();
  const back=rear||[apex[0],apex[1],Math.min(...edge.map(p=>p[2]))-depth];
  const rings=[[.001,0,0],[.29,.98,0],[.56,.93,0],[.79,.76,0],[.925,.53,0],[.983,.27,0],
    [1,0,0],[.985,0,.28],[.919,0,.56],[.75,0,.85],[.48,0,.96],[.001,0,1]];
  const sample=k.fine?rings:rings.filter((_,i)=>[0,2,4,6,8,10,11].includes(i));
  const root=k.p.length/3;
  k.sheet(c,finish,rim.length,sample.length-1,(u,t)=>{
    const i=Math.round(u*rim.length)%rim.length,j=Math.round(t*(sample.length-1)),p=rim[i];
    let [radius,front,tail]=sample[j];const a=tail?back:apex;
    if(!j)front=1;
    const mix=tail?tail:roll*front+(1-roll)*(1-radius);
    return W([a[0]*(1-radius)+p[0]*radius,a[1]*(1-radius)+p[1]*radius,p[2]+mix*(a[2]-p[2])]);
  },null,true);
  cap(k,root,rim.length,sample.length);
  if(line){
    const points=[...rim,rim[0]].map(p=>add(p,0,0,line*.43));
    if(smooth)path(k,black,points,line,metal,points.length*2);
    else for(let i=0;i<rim.length;i++)path(k,black,points.slice(i,i+2),line);
  }
}
// y, left edge, right edge, centre depth, section depth, slope of axis
// across the section. Physical cross sections are eased between stations.
export function cast(k,c,rows,{power=.862,curve=true,finish=enamel,warp,segments=38}={}){
  const stations=[];
  for(let i=0;i<rows.length-1;i++){
    const n=k.fine&&curve?4:1;
    for(let j=0;j<n;j++){
      const t=j/n,a=rows[Math.max(0,i-1)],b=rows[i],d=rows[i+1],e=rows[Math.min(i+2,rows.length-1)];
      stations.push(Array.from({length:6},(_,s)=>{
        const p=a[s]||0,q=b[s]||0,r=d[s]||0,w=e[s]||0;
        if(!s)return q+(r-q)*t;
        return q+.5*t*(r-p+t*(2*p-5*q+4*r-w+t*(3*(q-r)+w-p)));
      }));
    }
  }
  stations.push(rows.at(-1));
  const root=k.p.length/3;
  k.sheet(c,finish,k.fine?segments:18,stations.length-1,(u,t)=>{
    const [y,l,r,z,d,s=0]=stations[Math.round(t*(stations.length-1))],a=-u*TAU;
    const x=signpow(sin(a),power)*(r-l)/2;
    const p=[(r+l)*.5+x,y,z+d*signpow(cos(a),power)+s*x];
    if(warp)warp(p,a,t);
    return W(p);
  },null,true);
  cap(k,root,k.fine?segments:18,stations.length);
}
function cap(k,first,n,rings){
  const last=first+(rings-1)*n;
  for(let i=1;i<n-1;i++){
    k.tri.push(first,first+i+1,first+i,last,last+i,last+i+1);
  }
}
// Conform stamps and light scratches to the *actual* plate. The vertex
// store is in joint space, so account for the inverse pivot translation.
export function press(k){
  const t=k.tri,p=k.p,m=k.frame.elements,n=t.length;
  function at(x,y,d=.5){
    const X=(x-cx)/unit+m[12],Y=(foot-y)/unit+m[13];
    let peak=-Infinity;
    for(let i=0;i<n;i+=3){
      const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
      if((X<p[a]&&X<p[b]&&X<p[c])||(X>p[a]&&X>p[b]&&X>p[c]))continue;
      const ax=p[a],ay=p[a+1],bx=p[b]-ax,by=p[b+1]-ay,cx=p[c]-ax,cy=p[c+1]-ay;
      const det=bx*cy-by*cx;
      if(abs(det)<1e-11)continue;
      const u=((X-ax)*cy-(Y-ay)*cx)/det,v=((Y-ay)*bx-(X-ax)*by)/det;
      if(u>=0&&v>=0&&u+v<=1)peak=Math.max(peak,p[a+2]*(1-u-v)+p[b+2]*u+p[c+2]*v);
    }
    return Number.isFinite(peak)?[x,y,(peak-m[14])*unit+d]:null;
  }
  function scratch(points,w=1,c=shadow){
    if(!k.fine&&w<1.45)return;
    const path3=[];
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      const steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5);
      for(let j=i===1?0:1;j<=steps;j++){
        const [x,y]=inter(a,b,j/steps),q=at(x,y,.15);
        if(q)path3.push(q);
      }
    }
    if(path3.length>1)path(k,c,path3,w,satin,path3.length+3);
  }
  function rivet(x,y,r=2,c=metallic){
    const p=at(x,y,.44);if(!p)return;
    dot(k,p,r,black,r*.77);dot(k,add(p,0,-.1,r*.527),r*.71,c,r*.65);
  }
  return {at,scratch,rivet};
}
export function edgeMark(k,c,a,b,th,off=0){
  path(k,c,[add(a,0,0,off),add(b,0,0,off)],th);
}
// Extruded, rounded linkage along an arbitrary 3D path. Wide axis runs
// across the silhouette, narrow axis inwards into the mechanism.
export function link(k,c,points,profile,thick=1,finish=satin,n=22){
  k.sweep(c,finish,points.map(W),profile.map(r=>r/unit),thick,n,14,0,[0,0,1]);
}
export function studRing(k,origin,rx,ry,sz,count=8){
  for(let i=0;i<count;i++)dot(k,add(origin,rx*cos(TAU*i/count),ry*sin(TAU*i/count)),sz);
}
export function chain(k,pts,r,pitch){
  k.chain(pts.map(W),r/unit,dark,pitch/unit);
}
export function cable(k,pts,r,c=dark,edge=metallic,pitch=5){
  k.cable(pts.map(W),r/unit,c,edge,pitch/unit);
}
