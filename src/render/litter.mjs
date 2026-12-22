// Small, immobile debris, generated per terrain cell. The scale of a dented
// can or a corroded wheel belongs to the walking camera. Parts are batched
// across cells to keep the cost independent of the number of objects.
import * as T from '../../vendor/three.module.min.js';
import {Kit} from './miniatures.mjs';
import {ground,onLand,berths} from './geo.mjs';
import {isRoad} from './wilds.mjs';
const PI=Math.PI;
const tread=new T.TorusGeometry(1,.265,6,15);
const shaft=new T.CylinderGeometry(1,1,1,10);
const rim=new T.TorusGeometry(1,.076,4,14);
const iron=0x454844,coal=0x232522,brick=0x834832,copper=0x9a5232,slab=0x817c70,
  slate=0x6c6258,yellow=0xb98233,red=0x9c4224,steel=0x65716b,black=0x201e1c;
const camps=Object.values(berths).flat();
const color=[steel,copper,brick,iron,slate];
const wheels=[PI/2,0,0];
function scatter(k,x,y,z,theta,size,rnd,kind){
  const p=new T.Vector3(),q=new T.Quaternion(),root=new T.Object3D();
  root.rotation.set((rnd()-.5)*.29,theta,(rnd()-.5)*.43,'YXZ');
  root.position.set(x,y,z);root.scale.setScalar(size*.001);root.updateMatrix();
  function set(shape,c,u,v,w,a,b,d,axis){
    p.set(u,v,w).applyMatrix4(root.matrix);
    q.setFromEuler(new T.Euler(...(axis||[0,0,0]))).premultiply(root.quaternion);
    const h=root.scale.x;
    if(shape)k.add(shape,c,p.x,p.y,p.z,h*a,h*b,h*d,q);
    else k.block(c,p.x,p.y,p.z,h*a,h*b,h*d,q);
  }
  const plate=(...args)=>set(null,...args);
  const can=(c,u,v,w,r,h,axis)=>set(shaft,c,u,v,w,r,h,r,axis);
  const loop=(shape,c,u,v,w,r,axis=wheels)=>set(shape,c,u,v,w,r,r,r,axis);
  if(kind===0){
    // Scrapped rim with exposed lug holes, tread and a broken leaf spring.
    loop(tread,black,0,1,0,5.52);
    loop(rim,coal,0,2.34,0,5.58);
    can(iron,0,.84,0,4.2,2.2);
    can(copper,0,2.11,0,2.76,.54);
    can(steel,0,2.66,0,1.12,.92);
    for(let j=0;j<5;j++){
      const a=j*PI*.4;
      can(black,1.91*Math.cos(a),2.41,1.91*Math.sin(a),.4,.17);
    }
    plate(iron,5,1,6,9,.54,1,[.13,-.27,.06]);
  }else if(kind===1){
    // Wavy galvanized roofing over a broken rafter.
    plate(brick,1,.83,-2,19,1.3,1.5,[.23,.39,.12]);
    for(let j=0;j<11;j++)plate(j%3===0?copper:steel,-5.5+j,1.51,0,1.37,.36,12-rnd()*3,
      [(rnd()-.5)*.18,0,j%2?.53:-.53]);
    plate(slate,3,.59,5,6,.87,2,[.39,-.41,.1]);
  }else if(kind===2){
    // Spalled concrete. Crooked reinforcement extends from the split.
    plate(slab,1,1.08,0,11.3,3.18,5.82,[.38,.05,-.18]);
    plate(slate,-8.11,.64,.2,3.47,2.9,5.52,[-.02,.17,.19]);
    for(const a of [-1.1,1.1])plate(copper,-5.96,1.22,a,6,.39,.39,[.13,.065,.24]);
    plate(iron,3.8,2.26,.06,.42,6,.42,[.31,.15,.83]);
  }else if(kind===3){
    // A cut-down drum. Rust on the hoops catches the last light.
    const hue=rnd()<.48?red:yellow;
    can(hue,0,4.2,0,5,10);
    can(coal,0,9.27,0,4.8,.337);
    for(const i of [2,6.22,9.25])loop(rim,iron,0,i,0,4.93);
    plate(coal,0,5,5,5,2.04,.16);
    for(let j=-1;j<=1;j++)plate(yellow,j*1.51,5,5.14,.75,2.04,.14,[0,0,-.48]);
  }else{
    // Empty drink tins and a faded road plate in the dirt.
    const stain=color[Math.floor(rnd()*color.length)];
    plate(stain,0,.72,-1,5.24,.43,4.2,[.24,.06,-.11]);
    for(const a of [-3,3]){
      const c=rnd()<.54?red:iron;
      can(c,a,1.03,a,1.35,3.72,wheels);
      can(steel,a,1.03,a+1.81,1.4,.23,wheels);
      can(iron,a,1.03,a+1.95,.78,.083,wheels);
    }
  }
  for(let j=0;j<5;j++){
    const c=color[Math.floor(rnd()*color.length)],a=rnd()*2*PI,r=4+rnd()*7;
    plate(c,Math.sin(a)*r,.34,Math.cos(a)*r,1+rnd()*3,.38+rnd()*.52,.81+rnd()*.66,[rnd(),a,rnd()]);
  }
}

export function salvagePatch(u,v,unit){
  const kit=new Kit();
  let seed=1372031^Math.imul(u,0x321c31)^Math.imul(v,0x5bd1e995);
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<5;i++){
    const x=unit*(u+rnd()),z=unit*(v+rnd());
    if(isRoad(x,z,.003)||!onLand(x,z))continue;
    if(camps.some(([a,b])=>(x-a)**2+(z-b)**2<.00039))continue;
    const kind=Math.floor(rnd()*5);
    if(kind===3&&rnd()<.58)continue;
    const h=ground(x,z);
    if(Math.abs(h-ground(x+.009,z+.009))>.005)continue;
    scatter(kit,x,h,z,rnd()*2*PI,.49+rnd()*.495,rnd,kind);
  }
  return kit.parts;
}

// Retire the small instance buffers when the window moves. All geometry,
// maps and materials are shared by the other cells and the rest of Texas.
export function rebuildSalvage(parent,cells,previous){
  if(previous){
    previous.removeFromParent();
    for(const mesh of previous.children)mesh.dispose();
  }
  const k=new Kit();
  for(const cell of cells)for(const [key,source] of cell.scrap){
    if(!k.parts.has(key))k.parts.set(key,{...source,parts:[]});
    k.parts.get(key).parts.push(...source.parts);
  }
  const group=k.finish();
  for(const piece of group.children)piece.raycast=()=>{};
  parent.add(group);
  return group;
}
