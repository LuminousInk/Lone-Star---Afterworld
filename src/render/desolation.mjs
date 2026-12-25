// Districts beyond the settlement walls. Match the direction of the old
// streets even where just two basement walls are left standing. Assemble
// in small lots, then batch their geometry by district, not by building.
import * as T from '../../vendor/three.module.min.js';
import {subsidence,arcade} from './blast-front.mjs';
import {bungalow} from './bungalows.mjs';
import {curb} from './backstreets.mjs';
import {exchange} from './viaduct.mjs';
import {Kit} from './miniatures.mjs';
import {ground} from './geo.mjs';
import {apartment,oldShops} from './burned-fronts.mjs';
import {stream} from './burndown.mjs';
import {broken} from './scree.mjs';
import {scrapLot} from './wrecks.mjs';
const {sin,cos,PI}=Math;
const soot=0x292522,tar=0x221f1d,ochre=0x805434,mortar=0x857765,clay=0x834832,silt=0x6c6258,
  oxidized=0x77442d,cement=0x817c70,rust=0x5c3428,iron=0x454844,steel=0x65716b,lead=0x434a46,
  rubble=[clay,silt,iron,0x544b3d,mortar,0x383531,0x4e4941,cement,0x9b9078],
  glazes=[0x202e31,0x233333,0x263b40,0x483e33],walls=[cement,mortar,silt,0x968675,ochre,clay];
const dirs=[-1,1];
const mm=n=>n*.001;
function mason(kit,b){
  const {x,z,base,theta,seed}=b,cs=cos(theta),sn=sin(theta),rand=stream(seed);
  const point=(u,y,v)=>[x+.001*(u*cs+v*sn),base+.001*y,z+.001*(v*cs-u*sn)];
  const angle=(tilt,lean,turn)=>new T.Euler(tilt,theta+turn,lean,'YXZ');
  const bed=(u,v)=>{
    const [ax,,az]=point(u,0,v);
    return (ground(ax,az)-base)*1000;
  };
  return {
    rand,point,bed,kit,theta,pick:a=>a[Math.floor(rand()*a.length)],
    box(c,u,y,v,w,h,d,lean=0,tilt=0,turn=0){
      kit.block(c,...point(u,y,v),mm(w),mm(h),mm(d),angle(tilt,lean,turn));
    },
    post(c,u,y,v,h,r,lean=0,tilt=0){
      kit.cylinder(c,...point(u,y,v),mm(r),mm(h),angle(tilt,lean,0));
    },
    bar(c,a,b,w){kit.beam(c,point(...a),point(...b),mm(w))},
    stone(c,u,y,v,w,h,d,tilt,lean,turn=0){
      broken(kit,c,point(u,y,v),mm(w),mm(h),mm(d),angle(tilt,lean,turn),Math.floor(rand()*3));
    }
  };
}
function rubbleFan(m,u,v,r,count=22,layer=0){
  const {rand,pick,bed,stone,bar}=m;
  for(let j=0;j<count;j++){
    const t=rand()*PI*2,length=r*rand(),s=(.207+.469*rand()**2)*r*(1.05-.57*length/r);
    const a=u+sin(t)*length,b=v+cos(t)*length;
    const y=bed(a,b)+layer;
    const h=s*(.139+.759*rand());
    stone(pick(rubble),a,y+h*.129,b,s,h,s*(.31+.61*rand()),rand()*.91,rand()-.5,t);
    if(j<4)bar(j%2?rust:lead,[a,y-.31,b],[a+sin(t)*s,y+s*(.59+rand()),b+cos(t)*s*.68],s*.13);
  }
}
function skeletal(m,w,d,n,frame){
  const {box,bar,rand,pick,stone,bed}=m;
  const wall=pick(walls),glass=pick(glazes),facade=frame?pick([lead,iron,rust]):wall;
  const floor=17+rand()*8,h=n*floor,core=.21*w;
  const voidAt=rand()*.53+.41,hit=rand()*.79+.12;
  const char=j=>Math.abs(j/n-hit)<.15;
  const keel=(rand()-.57)*.114;
  // Shaft, recessed stair doors and a torn side wall. A whole bank of the
  // exterior columns has given way before the breast of the building.
  box(soot,-core,-6+h*.502,-d*.112,w*.217,h+14,d*.349);
  box(silt,-core-.123*w,-7+h*.503,-d*.186,3.57,h+13,d*.49);
  box(0x544b3d,-core,-5+h*.489,-d*.29,w*.259,h+15,3.4);
  box(silt,0,-6,0,w+8,18,d+9);
  for(let f=0;f<n;f++){
    const rise=(f+1)*floor,mid=rise-.5*floor,y=rise-floor,q=(f+1)/n;
    const open=char(f),shear=q>voidAt-.057;
    const blown=Math.min(.784,.034+.32*(open?1:0)+(shear?.263+.219*rand():q*rand()*.105));
    const spall=blown*w,extent=w-spall,edge=w*.5-spall;
    const dz=keel*rise*.567;
    const lintel=open?soot:facade;
    box(wall,-spall*.5,rise,dz,extent+2.4,2.49,d+2.69,0,-keel*.31);
    box(tar,-core,mid-2,d*.084,w*.141,floor*.79,1.4);
    // The nearest floor hangs downwards, splitting into pieces where the
    // load tore the slab away. Exposed reinforcing bars retain a crooked end.
    if(spall>9){
      const tilt=.264+rand()*.81,len=Math.min(spall*(.49+rand()*.47),floor*1.23);
      const pad=d*(.21+rand()*.347),loc=dz+d*(rand()-.5)*.47;
      box(rand()<.19?soot:cement,edge+.5*len*cos(tilt),rise-.5*len*sin(tilt),loc,len+1,2.5,pad,-tilt,keel);
      for(let i=0;i<4;i++){
        const px=edge-1,pz=dz+d*(i-1.5)*.278;
        const hook=[px+3+rand()*spall*.34,rise-rand()*5,pz+rand()*3];
        bar(i%2?rust:iron,[px,rise,pz],hook,.818);
        if(i<2)bar(rust,hook,[hook[0]+rand()*5,hook[1]-rand()*9,hook[2]],.693);
      }
      if(rand()<.586)stone(silt,edge-5,rise+2,d*.11+dz,13,5,11,.14,.34,rand());
    }
    const inner=frame?2:4;
    for(let j=0;j<=inner;j++){
      const a=w*(j/inner-.5);
      if(a>edge+2)continue;
      for(const s of dirs){
        const z=dz+s*(d*.5-2.76);
        if(!j||rand()>.167){
          const span=f?floor:floor+16;
          box(lintel,a,rise-span*.5,z,frame?2.21:3.14,span+.94,frame?3.41:4.18,0,keel*.6);
          if(frame)box(rust,a,rise-floor*.5,z+s*1.47,4.54,span,.797,0,keel*.6);
        }
        if(!frame&&j&&rand()>.141){
          const width=w/inner-.227,p=a-w*.5/inner;
          box(facade,p,y+2.41,z,width,5.73,2.79);
          if(!open&&rand()>.53)box(glass,p,mid+1.4,z-.57*s,width-2.49,floor-6.21,1.26);
          else if(rand()<.229)bar(oxidized,[a-1,y+4,z],[p-5,rise-4,z+5*s],1.33);
        }
      }
    }
    for(const s of dirs){
      box(open?lead:facade,.5*(edge-.5*w),rise-1.1,dz+s*d*.491,extent+3,3.83,2.69);
      if(frame&&f%2)bar(iron,[-w*.5,rise,dz+s*d*.49],[edge,y,dz+s*d*.475],1.4);
      const cx=s===-1?-w*.5:edge-1.5;
      if(s===1&&blown>.174)continue;
      box(facade,cx,rise-1.7,dz,2.81,3.54,d);
      box(lintel,cx,mid,dz,2.48,floor,3.62);
      if(!frame&&!open&&rand()>.291)box(glass,cx-s,mid+1,dz-d*.23,1.34,floor*.723,d*.381);
    }
    if(!frame&&rand()>.64)box(0x544b3d,-w*.37,mid,dz-4,1.61,floor,d*.744);
  }
  const top=h+.34;
  for(let i=0;i<9;i++){
    const x=-w*(.016+.478*rand()),z=(rand()-.5)*d*.838,len=4+rand()**1.43*floor*1.982;
    const a=[x,top-4,z],b=[x+len*(rand()-.42)*.46,top+len*.77,z];
    bar(i%3===0?silt:rust,a,b,i%3===0?4.351:1.067);
    if(i%2)bar(rust,b,[b[0]+4+rand()*9,b[1]+7*rand()-3,b[2]],.766);
  }
  if(n>3){
    const hook=[w*.408,h*.473,d*.332];
    bar(lead,[w*.113,h*.293,d*.317],hook,3.8);
    bar(rust,hook,[w*.793,h*.164,d*.44],2.736);
    for(let i=0;i<2;i++)box(i?iron:wall,w*.54+i*7,bed(w*.55,4)+9+i*2,4,w*.312,5,d*.855,-.437,-.371-i*.102,.24);
  }
  rubbleFan(m,w*.446,d*.231,w*.49,16);
  rubbleFan(m,-w*.251,d*.527,w*.262,14);
}

function smelter(m,w,d){
  const {rand,bar,post,box,bed,pick}=m;
  const h=27+rand()*32,brick=pick([clay,silt,ochre]),soffit=rand()<.5?iron:rust;
  const collapse=.13+.65*rand();
  for(let i=0;i<=4;i++){
    const x=(i-2)*w*.25,level=h*(i<=2?1:1-(i-2)*.5*collapse);
    for(const s of dirs){
      const z=s*d*.42,base=bed(x,z);
      const lean=(i>2?i-2:0)*collapse*7;
      const knee=[x+lean,level,z];
      bar(lead,[x,base-4,z],knee,3.77);
      bar(soffit,knee,[x+lean,level+14,0],2.861);
      bar(soffit,knee,[x+lean,level,0],1.735);
      bar(soffit,[x+lean,level,z*.52],[x+lean,level+14,0],1.438);
      if(i<4)bar(iron,knee,[x+w*.25+i*.49,level-(i>=2?collapse*h*.5:0),z],1.51);
      if(rand()<.37||i===4)continue;
      const len=9+rand()*Math.max(1,level-base-7);
      box(brick,x+w*.126,base+len*.5-4,z,w*.245,len+8,4.613);
      if(i<=1&&rand()<.418)box(slateColor(rand),x+.124*w,h+8,z*.5,w*.273,1.814,d*.521,0,s*.548);
    }
  }
  const tall=rand()<.462;
  const stackH=h*(tall?2.636:1.363),u=-w*.29,v=-d*.286;
  post(brick,u,stackH*.5-5,v,stackH+14,7.09);
  for(let i=0;i<4;i++)post(i===2?0x968675:iron,u,stackH*(.27+.233*i),v,i===2?7:2,7.53);
  post(tar,u,stackH+2,v,2,5.63);
  for(let j=0;j<5;j++){
    const t=PI*(j+.59)/5;
    box(silt,u+6*cos(t),stackH+2.4,v+6*sin(t),3.79,rand()*6+3,2.68,0,0,t);
  }
  for(let l=0;l<4;l++)box(l%2?iron:brick,15+l*4,5+l*1.56,12,34,2.47,41,.42+l*.059,.24,rand()*.72);
  rubbleFan(m,.421*w,-.173*d,.462*w);
}
function slateColor(rand){return rand()<.5?0x49524e:0x904c30}
function vacant(m,w,d){
  const {rand,box,stone,bed,point,bar}=m;
  for(const s of dirs){
    const h=7+rand()*16;
    box(silt,w*.36*s,h*.5-6,0,7,h+14,d*.81);
    box(soot,w*.349*s,1,-d*.21,10,3,d*.451);
    for(let j=0;j<5;j++){
      const x=w*.362*s,z=d*(j-2)*.162,h1=h+rand()*14;
      bar(oxidized,[x,h-3,z],[x+3*s,h1,z],.956);
    }
  }
  const face=rand()*PI*2;
  stone(cement,15,bed(15,0)+4,0,29,7,41,.298,.686,face);
  if(rand()<.58){
    const [x,y,z]=point(0,bed(0,0),0);
    scrapLot(m.kit,x,y,z,face,rand,rand()<.67?0:2);
  }
  rubbleFan(m,-w*.32,d*.296,.419*w,30);
}
function bake({id,x,z,blocks,walks}){
  const kit=new Kit();
  if(id==='dallas')exchange(mason(kit,{x,z,base:ground(x,z),theta:0,seed:36411}));
  for(const path of walks||[])curb(mason(kit,path),path.length);
  for(const b of blocks){
    const m=mason(kit,b),w=b.width*1000,d=b.depth*1000;
    if(b.kind==='home')bungalow(m,w,d);
    else if(b.kind==='lot')vacant(m,w,d);
    else if(b.kind==='mill')smelter(m,w,d);
    else if(b.kind==='shop'){
      oldShops(m,w,d,b.floors);
      if(b.seed%11<6)arcade(m,w,d);
    }else if(b.floors>=6&&b.seed%13<6){
      subsidence(m,w,d,b.floors,b.seed%2===1);
      rubbleFan(m,-w*.199,d*.428,w*.44);
    }
    else if(b.kind==='hotel'){
      apartment(m,w,d,b.floors);
      rubbleFan(m,w*.32,d*.37,w*.348);
    }
    else skeletal(m,w,d,b.floors,b.kind==='frame');
  }
  return kit.finish();
}
export function cityLimits(scene,plan){
  const aim=new T.Vector3();
  const stats={blocks:0,homes:0,tall:0,open:0,industrial:0,burned:0,
    curbs:plan.districts.reduce((n,d)=>n+(d.walks?.length||0),0)};
  for(const {blocks} of plan.districts)for(const b of blocks){
    stats.blocks++;
    if(b.kind==='home')stats.homes++;
    else if(b.kind==='mill')stats.industrial++;
    else if(b.kind==='lot')stats.burned++;
    else{if(b.kind==='frame')stats.open++;if(b.floors>=7)stats.tall++}
  }
  function update(cam){
    cam.camera.getWorldDirection(aim).multiplyScalar(cam.distance).add(cam.camera.position);
    for(const district of plan.districts){
      const {x,z,r,blocks}=district;
      const distance=Math.hypot(x-aim.x,z-aim.z)-r;
      const show=blocks.length>0&&cam.distance<6.68&&distance<1.77+cam.distance*.186;
      if(show&&!district.scene){
        const g=district.scene=bake(district);
        g.name='Old blocks · '+district.id;scene.add(g);
      }
      if(!district.scene)continue;
      district.scene.visible=show;
      if(show)for(const o of district.scene.children)o.castShadow=distance<.574+cam.distance*.25;
    }
  }
  return {stats,update};
}
