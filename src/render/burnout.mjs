// A recent engagement leaves a stripped vehicle and a short-lived column
// of smoke just outside the perimeter. The vehicle is scenery, independent
// of the region's remaining scavenge runs or field supply.
import {scrapLot} from './wrecks.mjs';
import {salt} from './workyard.mjs';
const char=0x27231d,iron=0x454844,slab=0x817c70,rust=0x884625;

export function burnedRoad(k,stage,site){
  let seed=2127^salt(k.id);
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const trim=site?52:0,side=r()<.5?1:-1;
  const slots=[[side*166,213-trim],[-side*166,213-trim],[-211+trim,48],[194-trim,-114]];
  const pos=slots.find(([x,z])=>k.land(x,z)&&k.land(x+36,z)&&k.land(x-36,z)&&k.land(x,z+24));
  if(!pos)return;
  const [x,z]=pos,y=k.h(x,z),a=.98+1.27*r();
  const ram=stage==='burning',hot=stage!=='scorched';
  scrapLot(k.k,x*.001,y*.001,z*.001,a,r,1);
  for(let i=0;i<21;i++){
    const q=r()*6.28,span=14+r()*48;
    const X=x+Math.cos(q)*span,Z=z+Math.sin(q)*span*.59;
    if(!k.land(X,Z))continue;
    if(i%3===1)k.box(i%2?slab:iron,X,k.h(X,Z)+.87,Z,4+r()*13,1.9,3+r()*5,[r()*.47,i,r()*.43]);
    else k.rock(i%4===0?rust:char,X,k.h(X,Z),Z,3+7*r(),2+4*r(),5+7*r(),[0,q,.17]);
  }
  if(!hot)return;
  const hood=x+Math.sin(a)*24,bonnet=z+Math.cos(a)*24;
  if(ram){
    k.fire(hood,y+17,bonnet,1.48);
    k.fire(x-6,y+14,z+8,.92);
    k.box(0xff8218,hood,y+19,bonnet,8,8,8,[.23,0,-.38],true);
  }
  k.exhaust(hood,y+20,bonnet,ram?1.92:.99);
  k.exhaust(x,y+24,z,ram?1.36:.67);
}
