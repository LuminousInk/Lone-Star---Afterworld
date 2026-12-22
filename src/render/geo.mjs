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
export function height(x,z) { return .06+elevation(x,z)*.005; }
export const SEGMENTS=176;
// Separate tightly grouped map pins by a few kilometers at tabletop scale.
// Geographic coordinates in the simulation remain unmodified.
const offsets={sam:[.161,-.117],san_antonio:[-.092,.068],dyess:[-.144,.04],abilene:[.06,-.054],
  worth:[-.077,.018],dallas:[.035,-.017],galveston:[.032,-.025],space:[0,-.042],el_paso:[.088,-.02],texarkana:[-.07,.006]};
export const centers=Object.fromEntries(REGION_IDS.map(id=>{
  const r=REGIONS[id],p=project([r.lon,r.lat]);
  return [id,p.map((v,i)=>v+(offsets[id]?.[i]||0))];
}));
// Carve a small footing under the capital and band bases. Outside those
// circles the elevations are the unmodified survey. A weighted blend is
// continuous where the compact DFW, Houston or San Antonio pins overlap.
const pads=Object.values(centers).flatMap(([x,z])=>{
  const h=height(x,z);
  return [[x,z,h,.208],[x-.135,z+.307,height(x-.135,z+.307),.109],
    [x+.135,z+.307,height(x+.135,z+.307),.109]];
});
function footing(x,z){
  let y=0,weight=0,blend=0;
  for(const [u,v,h,r] of pads){
    const dx=x-u,dz=z-v;
    if(Math.abs(dx)>r+.164||Math.abs(dz)>r+.164)continue;
    const t=Math.min(1,Math.max(0,1-(Math.sqrt(dx*dx+dz*dz)-r)/.164));
    const f=t*t*(3-2*t);
    blend=Math.max(blend,f);
    y+=h*f;weight+=f;
  }
  return weight===0?height(x,z):height(x,z)*(1-blend*.945)+blend*.945*y/weight;
}
export const ground=heightSampler(SIDE,SEGMENTS,footing);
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
