// A highway layer made from the existing interstates. It does not consult
// hidden ownership or campaign rolls and has no pickable simulation objects.
import * as T from '../../vendor/three.module.min.js';
import {Kit} from './miniatures.mjs';
import {ground} from './geo.mjs';
import {openSpace,isRoad} from './wilds.mjs';
import {centers,arterials,station} from './texas_mesh.mjs';
import {crater} from './scree.mjs';
import {routeKey} from './fractures.mjs';
import {scrapLot} from './wrecks.mjs';
const {sin,cos,PI}=Math;
const oxide=0x85422c,wood=0x674832,coal=0x221f1d,steel=0x65716b,cement=0x857765;
function sequence(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function pole(k,x,z,dx,dz,rnd,damage){
  const y=ground(x,z),u=dx*.023,v=dz*.023,height=.111+rnd()*.026;
  const rx=(rnd()-.5)*.023+(damage?.036:0),rz=(rnd()-.5)*.023;
  const a=x+rx,b=z+rz,h=y+height*(damage?.659:1);
  k.beam(wood,[x,y-.011,z],[a,h,b],.0053);
  k.beam(coal,[a-u,h-.013,b-v],[a+u,h-.013,b+v],.0037);
  k.beam(wood,[a-u*.74,h-.024,b-v*.74],[a+u*.74,h-.024,b+v*.74],.0026);
  const anchors=[];
  for(const j of [-1,1]){
    k.beam(steel,[a,h-.036,b],[a+u*j*.71,h-.014,b+v*j*.71],.0012);
    const tx=a+u*j*.87,tz=b+v*j*.87,ty=h-.008;
    k.cylinder(0x647862,tx,ty,tz,.0024,.0077);
    k.cylinder(coal,tx,ty+.002,tz,.00315,.00125);
    anchors.push([tx,ty+.004,tz]);
  }
  if(!damage&&rnd()<.43){
    k.cylinder(steel,a+.008,h-.04,b,.0066,.019);
    k.cylinder(coal,a+.008,h-.028,b,.00724,.0028);
    k.beam(steel,[a,h-.047,b],[a+.015,h-.047,b],.00233);
  }
  return anchors;
}
function span(k,a,b,down,rnd){
  const bow=.019+.018*rnd(),steps=10;
  let p=a;
  for(let i=1;i<=steps;i++){
    const t=i/steps;
    let x=a[0]+t*(b[0]-a[0]),z=a[2]+t*(b[2]-a[2]);
    let y=a[1]+t*(b[1]-a[1])-t*(1-t)*4*bow;
    if(down){
      x=a[0]+(x-a[0])*(1.-.779*t);z=a[2]+(z-a[2])*(1.-.776*t);
      y=a[1]+(ground(x,z)+.012-a[1])*t*t;
    }
    const q=[x,y,z];k.beam(coal,p,q,.00091);p=q;
  }
}
function blocks(k,x,z,angle,rnd){
  const h=ground(x,z);
  k.block(cement,x,h+.0043,z,.018,.0145,.063,[.071,angle,.04]);
  k.block(0x968675,x,h+.0137,z,.009,.016,.061,[.072,angle,-.099]);
  for(const j of [-1,1]){
    const u=x+.018*j*sin(angle),v=z+.018*j*cos(angle);
    k.block(oxide,u,h+.014,v,.0096,.014,.007,[.28,angle,0]);
    k.beam(coal,[u,h+.02,v],[u+j*.001,h+.025,v+.002],.0016);
  }
  for(let i=0;i<6;i++){
    const u=x+.058*(rnd()-.5),v=z+.071*(rnd()-.5);
    k.block(i%3?cement:coal,u,ground(u,v)+.0002,v,.005+.01*rnd(),.003+.005*rnd(),.006+rnd()*.007,[rnd()*.39,PI*rnd(),.25]);
  }
}
function markers(k,x,z,angle){
  const y=ground(x,z),a=angle+.07;
  k.beam(steel,[x,y-.004,z],[x+.008,y+.055,z-.009],.00232);
  k.block(coal,x+.006,y+.046,z-.008,.034,.025,.003,[.03,a,-.21]);
  k.block(0xc68a36,x+.006,y+.046,z-.008,.032,.023,.0035,[.03,a,-.21]);
  const side=new T.Vector3(),c=new T.Euler(.03,a,-.21);
  for(const j of [-1,1])for(const s of [-1,1]){
    side.set(-.003,.0045*j,.0018*s).applyEuler(c);
    const q=new T.Quaternion().setFromEuler(c).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,-.54*j)));
    k.block(coal,x+.006+side.x,y+.046+side.y,z-.008+side.z,.0163,.004,.0008,q);
  }
}
export function oldRoads(scene,impacts){
  const pieces=[],made=new Set(),stats={wrecks:0,poles:0,barriers:0,markers:0,impacts:0};
  for(const [start,end] of arterials){
    const key=routeKey(start,end);if(made.has(key))continue;
    made.add(key);
    const dx=end[0]-start[0],dz=end[1]-start[1],len=Math.hypot(dx,dz);
    if(len<.395)continue;
    const k=new Kit(),rnd=sequence(Math.floor(len*2345678)^285737);
    const point=(t,w)=>station(start,end,t,w);
    const spur=start===centers.waco&&end===centers.dallas;
    // Sag the power lines above a service strip well back from the road.
    const bank=spur?1:rnd()<.5?1:-1;
    let prev=null;
    const gap=.218+.073*rnd();
    for(let t=.282;t<len-.2;t+=gap){
      const [x,z,rot]=point(t,bank*.189);
      if(!openSpace(x,z,.016)){prev=null;continue}
      const damage=rnd()<.25;
      const ends=pole(k,x,z,cos(rot),-sin(rot),rnd,damage);stats.poles++;
      if(prev)for(let i=0;i<2;i++)span(k,prev[i],ends[i],damage&&rnd()>.21,rnd);
      prev=ends;
    }
    const parked=[];
    function wreck(t,w,delta,kind){
      // Try the neighbouring verge if a dirt road or berth occupies this
      // shoulder. Test the entire body radius, including a door swung open.
      for(const [across,down] of [[0,0],[.035,0],[-.007,-.065],[.042,.068],[.079,-.03],[.069,.099]]){
        const [x,z,rot]=point(t+down,w+Math.sign(w)*across);
        if(!openSpace(x,z,.058)||isRoad(x,z,.055)||parked.some(([a,b])=>Math.hypot(x-a,z-b)<.106))continue;
        parked.push([x,z]);
        scrapLot(k,x,ground(x,z),z,rot+delta,rnd,kind);stats.wrecks++;return;
      }
    }
    if(spur){
      wreck(len-.484,.143,.34,1);
      wreck(len-.389,.216,PI-.18,2);
      wreck(len-.835,-.188,2.94,0);
      // The westbound service road passes a derelict truck on the open
      // apron beyond the transmission lines.
      wreck(len-.706,.417,.12,1);
      wreck(len-.952,.327,-.41,1);
    }
    for(let t=.312;t<len-.247;t+=.319+.429*rnd()){
      const side=rnd()<.5?-1:1;
      if(!spur&&rnd()<.797){
        wreck(t,side*(.124+rnd()*.056),(rnd()-.5)*.81+(rnd()<.5?PI:0),Math.floor(rnd()*3));
        if(rnd()<.283)wreck(t+.113,side*.111,PI*.944,0);
      }
      for(let j=0;j<2;j++){
        const [x,z,rot]=point(t+.077*j,-side*(.084+rnd()*.009));
        if(!openSpace(x,z,.023)||isRoad(x,z,.025)||rnd()<.37)continue;
        blocks(k,x,z,rot+rnd()*.282-.14,rnd);stats.barriers++;
      }
      if(rnd()<.76){
        const [a,b,rot]=point(t+.13,side*.091);
        if(openSpace(a,b,.027)){markers(k,a,b,rot);stats.markers++}
      }
    }
    for(const cut of impacts.get(key)||[]){
      crater(k,cut,sequence(cut.seed));stats.impacts++;
    }
    if(!k.parts.size)continue;
    const g=k.finish();g.visible=false;scene.add(g);
    pieces.push({g,x:(start[0]+end[0])*.5,z:(start[1]+end[1])*.5,r:len*.5});
  }
  const aim=new T.Vector3();
  function update(cam){
    cam.camera.getWorldDirection(aim).multiplyScalar(cam.distance).add(cam.camera.position);
    for(const {g,x,z,r} of pieces){
      const d=Math.hypot(x-aim.x,z-aim.z)-r;
      g.visible=cam.distance<5.83&&d<Math.min(2.21,1.23+cam.distance*.45);
      if(g.visible)for(const o of g.children)o.castShadow=d<.62+cam.distance*.49;
    }
  }
  return {stats,update};
}
