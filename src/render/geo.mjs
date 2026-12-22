// Equirectangular, local standard parallel ~31 degrees. +Z is south.
import {REGIONS,REGION_IDS} from '../sim/canon_texas.mjs';
import {heightSampler} from './suspension.mjs';
import texas from '../../vendor/texas.geojson';
import dem from '../../vendor/relief.bin';
export const SIDE = 11.4, HALF = SIDE/2;
export const project = ([lon,lat])=>[(lon+100)*.86,31.1-lat];
export const boundary = texas.geometry.coordinates[0].map(project);
export const geographic = (x,z)=>[x/.86-100,31.1-z];
export function elevation(x,z){
  const a=Math.max(0,Math.min(510.999,(x/SIDE+.5)*511));
  const b=Math.max(0,Math.min(510.999,(z/SIDE+.5)*511));
  const i=Math.floor(a)+512*Math.floor(b), u=a%1,v=b%1;
  return (dem[i]*(1-u)+dem[i+1]*u)*(1-v)+(dem[i+512]*(1-u)+dem[i+513]*u)*v;
}
export function height(x,z) { return .055+elevation(x,z)*.00456; }
export const SEGMENTS=288;
// Separate tightly grouped map pins by a few kilometers at tabletop scale.
// Geographic coordinates in the simulation remain unmodified.
const offsets={sam:[.161,-.117],san_antonio:[-.092,.068],dyess:[-.144,.04],abilene:[.06,-.054],
  worth:[-.077,.018],dallas:[.035,-.017],galveston:[.032,-.025],space:[0,-.042],el_paso:[.088,-.02],texarkana:[-.07,.006]};
export const centers=Object.fromEntries(REGION_IDS.map(id=>{
  const r=REGIONS[id],p=project([r.lon,r.lat]);
  return [id,p.map((v,i)=>v+(offsets[id]?.[i]||0))];
}));
export function onLand(x,z){
  let inside=false;
  for(let i=0,j=boundary.length-1;i<boundary.length;j=i++){
    const [a,b]=boundary[i],[c,d]=boundary[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
  }
  return inside;
}
// Plan band camps before detailing the ground. A straight offset to the
// south would place some parties inside another town or in the Gulf.
const footprint=id=>REGIONS[id].site?.133:REGIONS[id].ruin?.157:.209;
export const townScale={},berths={};
const all=Object.entries(centers),claimed=[];
for(const [id,[x,z]] of all){
  const neighbors=all.filter(([key,p])=>key!==id&&Math.hypot(p[0]-x,p[1]-z)<1.19);
  const span=Math.min(1,...neighbors.map(([key,p])=>Math.hypot(p[0]-x,p[1]-z)/(footprint(key)+footprint(id)+.033)));
  townScale[id]=Math.max(.68,Math.min(span,REGIONS[id].site?.87:id==='dallas'?.89:1));
}
for(const [id,[x,z]] of all){
  const neighbors=all.filter(([key,p])=>key!==id&&Math.hypot(p[0]-x,p[1]-z)<.94);
  const chosen=berths[id]=[];
  const prior=claimed.filter(([u,v])=>Math.abs(x-u)<.93&&Math.abs(z-v)<.93);
  const center=footprint(id)*townScale[id],radius=center+.109;
  for(let i=0;i<2;i++){
    const preferred=(i===0?-1:1)*.51;
    let best=Infinity,site=null;
    for(const extra of [0,.044,.096,.158,.219])for(let j=0;j<=32;j++){
      const a=preferred+(j%2?-1:1)*Math.ceil(j/2)*Math.PI/16;
      let cost=(j*.25)**1.4+extra*92;
      const u=x+(radius+extra)*Math.sin(a),v=z+(radius+extra)*Math.cos(a);
      if(cost>best)continue;
      const margin=Math.min(...neighbors.map(([key,[p,q]])=>Math.hypot(u-p,v-q)-footprint(key)*townScale[key]),
        ...prior.map(([p,q])=>Math.hypot(u-p,v-q)-.095));
      cost+=Math.max(0,.115-margin)*864;
      if(margin<.099)cost+=9000+11000*(.1-margin);
      cost+=19*Math.abs(height(u,v)-height(x,z));
      if(cost>best)continue;
      if(!onLand(u,v))cost+=64000;
      for(const [m,n] of [[0,1],[1,0],[-1,0],[0,-1]])if(!onLand(u+m*.092,v+n*.092))cost+=74;
      if(cost<best){best=cost;site=[u,v]}
    }
    chosen.push(site);prior.push(site);claimed.push(site);
  }
}
// Flatten only the occupied pads. The smaller plateaus leave the fine
// ridges between towns intact. Pre-bin them to keep startup inexpensive.
const bucket=(x,z)=>Math.floor(x*2+14)+32*Math.floor(z*2+14);
const pads=new Map();
for(const [key,[x,z]] of Object.entries(centers)){
  const apron=footprint(key)*townScale[key];
  for(const [a,b,r] of [[x,z,apron],...berths[key].map(pos=>[...pos,.092])]){
    const local=height(a,b),seat=height(x,z);
    const pad=[a,b,Math.max(seat-.074,Math.min(seat+.074,local)),r];
    for(const u of [-.5,0,.5])for(const v of [-.5,0,.5]){
      const id=bucket(a+u,b+v);if(!pads.has(id))pads.set(id,[]);
      pads.get(id).push(pad);
    }
  }
}
function footing(x,z){
  let y=0,weight=0,blend=0;
  for(const [u,v,h,r] of pads.get(bucket(x,z))||[]){
    const dx=x-u,dz=z-v;
    if(Math.abs(dx)>r+.129||Math.abs(dz)>r+.129)continue;
    const q=Math.sqrt(dx*dx+dz*dz);
    if(q<r*.88)return h;
    const t=Math.min(1,Math.max(0,1-(q-r*.88)/.098));
    const f=t*t*(3-2*t);
    const influence=f*f*f/(1-f+.0001);
    blend=Math.max(blend,f);y+=h*influence;weight+=influence;
  }
  const base=height(x,z);
  const hill=base-(height(x-.13,z)+height(x+.13,z)+height(x,z-.13)+height(x,z+.13))*.25;
  const detail=.0038*Math.sin(x*52+1.94*Math.cos(z*16))*Math.sin(z*45+.6*Math.cos(x*31));
  const raw=Math.max(.049,base+Math.max(-.019,Math.min(.023,hill*.21))+detail);
  return weight===0?raw:raw*(1-blend*.988)+blend*.988*y/weight;
}
const raw=heightSampler(SIDE,SEGMENTS,footing);
// In the hill country preserve drainage but attenuate the tallest one-vertex
// spikes in the relief. Neighbor samples never borrow from a scene texture.
export const ground=heightSampler(SIDE,SEGMENTS,(x,z)=>{
  const v=raw(x,z);
  const mean=(raw(x-.049,z)+raw(x+.049,z)+raw(x,z-.049)+raw(x,z+.049))*.25;
  return v*.39+mean*.61;
});
export function mapCanvas(size=1024){
  const c=document.createElement('canvas');
  c.width=c.height=size;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.setTransform(size/SIDE,0,0,size/SIDE,size/2,size/2);
  return ctx;
}
export function trace(ctx,points,closed=true){
  ctx.beginPath();
  for (const [x,z] of points) ctx.lineTo(x,z);
  if(closed)ctx.closePath();
}
