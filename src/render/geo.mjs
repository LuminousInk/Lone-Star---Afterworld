// Equirectangular, local standard parallel ~31 degrees. +Z is south.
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
