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
// Flatten only the occupied pads. The smaller plateaus leave the fine
// ridges between towns intact. Pre-bin them to keep startup inexpensive.
const bucket=(x,z)=>Math.floor(x*2+14)+32*Math.floor(z*2+14);
const pads=new Map();
for(const [key,[x,z]] of Object.entries(centers)){
  const minor=!!REGIONS[key].site, z0=minor?.225:.304;
  for(const [a,b,r] of [[x,z,minor?.122:.183],[x-.135,z+z0,.102],[x+.135,z+z0,.102]]){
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
    const t=Math.min(1,Math.max(0,1-(Math.sqrt(dx*dx+dz*dz)-r)/.129));
    const f=t*t*(3-2*t);
    blend=Math.max(blend,f);y+=h*f;weight+=f;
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
