// Infer the old right of way from the surviving parcels. Breaking individual
// sections at water, buildings and settlements keeps streets out of the Gulf,
// and preserves the space reserved for active orders and settlement gates.
import {footprints,stream} from './burndown.mjs';
const {hypot,sin,cos,abs}=Math;
const du=.071,dv=.066;
export function survey(districts,usable,height){
  const roads=[],recorded=new Set(),map=new Map();
  const cell=(x,z)=>Math.floor((x+7)*5)+Math.floor((z+7)*5)*128;
  for(const district of districts)for(const b of district.blocks){
    const rows={...b,cs:cos(b.theta),sn:sin(b.theta)};
    for(const u of [-.2,0,.2])for(const v of [-.2,0,.2]){
      const key=cell(b.x+u,b.z+v);
      if(!map.has(key))map.set(key,[]);
      map.get(key).push(rows);
    }
  }
  function open(x,z){
    if(!usable(x,z))return false;
    for(const b of map.get(cell(x,z))||[]){
      const dx=x-b.x,dz=z-b.z;
      if(abs(dx*b.cs-dz*b.sn)<b.width*.5+.007&&abs(dx*b.sn+dz*b.cs)<b.depth*.5+.007)return false;
    }
    return true;
  }
  for(const district of districts){
    const [,heading]=footprints[district.id],cs=cos(heading),sn=sin(heading);
    const corners=new Map();
    district.walks=[];
    for(const b of district.blocks){
      if(b.kind==='shop'||b.kind==='home')continue;
      const q=(u,v)=>[b.x+cs*u+sn*v,b.z+cs*v-sn*u];
      const a=q(-du,-dv),c=q(du,-dv),d=q(du,dv),e=q(-du,dv);
      const rand=stream(b.seed^0x36ea3d57);
      for(const [from,to] of [[a,c],[c,d],[d,e],[e,a]]){
        const [x,z]=from,dx=to[0]-x,dz=to[1]-z;
        const id=[x+dx*.5,z+dz*.5].map(v=>v.toFixed(5)).join();
        corners.set(from.map(v=>v.toFixed(5)).join(),from);
        if(recorded.has(id)||rand()>.849)continue;
        recorded.add(id);
        const span=hypot(dx,dz),n=12,nx=-dz/span,nz=dx/span;
        const ops=[],seed=Math.floor(rand()*0xffffffff);
        let h=height(x,z);
        for(let i=0;i<=n;i++){
          const f=i/n,u=x+dx*f,v=z+dz*f,y=height(u,v);
          const ok=abs(y-h)<.01&&open(u,v);
          ops.push({u,v,ok});
          h=y;
        }
        let first=null;
        for(let i=0;i<=n+1;i++){
          if(ops[i]?.ok){first??=i;continue}
          if(first==null)continue;
          if(i-first>3){
            const p=ops[first],q=ops[i-1];
            roads.push([[p.u,p.v],[q.u,q.v]]);
            const mid=(first+i-1)/2;
            const wx=x+dx*mid/n+nx*.0162,wz=z+dz*mid/n+nz*.0162;
            // Sidewalks sit on the inner edge. Leave the intersection clear
            // and reserve the outer verge for the block across the street.
            if(i-first>=7&&open(wx,wz)&&open(wx+.21*dx,wz+.21*dz)&&open(wx-.21*dx,wz-.21*dz)){
              district.walks.push({x:wx,z:wz,theta:Math.atan2(-dz,dx),base:height(wx,wz),
                length:span*1000*(i-1-first)/n-32,seed:seed+first});
            }
          }
          first=null;
        }
      }
    }
    // Opposite sides of a vacant lot can survive after the houses have
    // disappeared. Connect some of these gaps to the surrounding grid,
    // excluding every intermediate building and the live settlement.
    const r=stream(district.blocks[0]?.seed||364);
    for(const [x,z] of corners.values()){
      for(const [dx,dz] of [[cs*2*du,-sn*2*du],[sn*2*dv,cs*2*dv]]){
        const key=[x+dx*.5,z+dz*.5].map(v=>v.toFixed(5)).join();
        if(recorded.has(key)||r()>.68)continue;
        const end=[x+dx,z+dz];
        if(!corners.has(end.map(v=>v.toFixed(5)).join()))continue;
        let last=height(x,z),clear=true;
        for(let j=0;j<=14;j++){
          const a=x+dx*j/14,b=z+dz*j/14,next=height(a,b);
          if(!open(a,b)||abs(next-last)>.009){clear=false;break}
          last=next;
        }
        if(clear){recorded.add(key);roads.push([[x,z],end])}
      }
    }
  }
  return roads;
}
export function curb(m,length){
  const {box,bed,rand,bar,post,stone}=m;
  const count=Math.ceil(length/12),d=length/count;
  const paver=rand()<.7?0x817c70:0x857765,edge=0x968675,iron=0x454844,pipe=0x65432c;
  for(let i=0;i<count;i++){
    const x=-length*.5+d*(i+.5);
    if(rand()<.209)continue;
    const drop=rand()<.286,tilt=drop?.43*(rand()-.49):.033*(rand()-.5);
    const slope=Math.atan2(bed(x+d*.5,0)-bed(x-d*.5,0),d);
    box(paver,x,bed(x,0),0,d-.171,3.14,7.582,slope+tilt,tilt);
    if(rand()>.306)box(edge,x,bed(x,-3.2)+.41,-3.4,d-.41,3.37,2.64,slope-tilt,tilt);
    if(drop)stone(0x6c6258,x,bed(x,2)+1.4,rand()*6,6+rand()*5,1.1+rand()*2,4.7,tilt,rand()-.5,rand()*5);
  }
  if(length<61||rand()>.581)return;
  const x=(rand()-.5)*length*.51,y=bed(x,0);
  if(rand()<.331){
    post(pipe,x,y+3,0,9,1.31);
    bar(iron,[x-2.31,y+6,0],[x+2.31,y+6,0],1.79);
    post(iron,x,y+7.1,0,.861,1.59);
    return;
  }
  const h=20+22*rand(),fall=rand()<.338,hx=x+(rand()-.5)*9,hy=y+h*.735;
  const p=[hx,hy,0],q=fall?[hx+8*rand(),hy-6,-9]:[hx+2,y+h,-4];
  box(0x544b3d,x,y+2,0,3.11,6,3.16);
  bar(iron,[x,y+4,0],p,1.13);bar(pipe,p,q,.953);
  if(!fall&&rand()<.246)return;
  const head=[q[0]+.67,q[1]+(fall?-4:1),q[2]-4];
  bar(iron,q,head,.711);box(iron,...head,2.94,1.88,5.13,0,fall?1.04:.12);
  if(!fall)box(0xb3a588,head[0],head[1]-.881,head[2],2.29,.61,4.21,0,.183);
}
