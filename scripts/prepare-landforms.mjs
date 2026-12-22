// Builds the skylight / neighbourhood relief atlas from public Terrarium z9 tiles.
// Usage: node scripts/prepare-landforms.mjs path/to/tiles path/to/landforms.png
// Fetch https://s3.amazonaws.com/elevation-tiles-prod/terrarium/9/{x}/{y}.png
// for x=104…123 and y=199…218, stored in the source directory as {x}-{y}.png.
// Convert with ImageMagick to WebP, quality 87. The shipped game needs no downloads.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {PNG} from 'pngjs';

const [, , inputs, output]=process.argv;
const edge=20*256,pixels=2048;
const mosaic=new Float32Array(edge*edge);
for(let y=0;y<20;y++)for(let x=0;x<20;x++){
  const tile=PNG.sync.read(readFileSync(join(inputs,(104+x)+'-'+(199+y)+'.png')));
  if(tile.width!==256||tile.height!==256)throw Error('Wrong tile dimensions');
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    const k=(j*256+i)*4,p=tile.data;
    mosaic[(y*256+j)*edge+x*256+i]=p[k]*256+p[k+1]+p[k+2]/256-32768;
  }
}
// A two-by-two pixel footprint avoids sampling a single isolated ridge top twice.
// Sample centres keep the projected grid aligned with geo.mjs and the BMNG mosaic.
function sample(x,y){
  if(x<0||y<0||x>edge-2||y>edge-2)throw Error('Coverage');
  const i=Math.floor(x)+Math.floor(y)*edge,f=x%1,g=y%1;
  return (mosaic[i]*(1-f)+mosaic[i+1]*f)*(1-g)+(mosaic[i+edge]*(1-f)+mosaic[i+edge+1]*f)*g;
}
const h=new Float32Array(pixels*pixels);
let sum=0,max=0;
for(let y=0;y<pixels;y++){
  const lat=31.1-((y+.5)/pixels-.5)*11.4;
  const v=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*65536-199*256-.5;
  for(let x=0;x<pixels;x++){
    const lon=((x+.5)/pixels-.5)*11.4/.86-100;
    const u=(lon/360+.5)*131072-104*256-.5;
    const height=(sample(u-.52,v-.52)+sample(u+.52,v-.52)+sample(u-.52,v+.52)+sample(u+.52,v+.52))*.25;
    sum+=height;max=Math.max(max,height);h[y*pixels+x]=height;
  }
}
console.log('Survey mean / max (m)',Math.round(sum/h.length),Math.round(max));
const out=new PNG({width:pixels,height:pixels});
const clamp=x=>Math.max(0,Math.min(255,Math.round(x*255)));
function slope(i,stride){
  return .67*(h[i-stride]-h[i+stride])+.11*(h[i-2*stride]-h[i+2*stride])+.0275*(h[i-4*stride]-h[i+4*stride]);
}
const dirs=[1,-1,pixels,-pixels,pixels-1,1-pixels,pixels+1,-pixels-1];
for(let y=0;y<pixels;y++)for(let x=0;x<pixels;x++){
  const i=y*pixels+x;
  // No land polygons reach the outside of the square. Cinch the filter at its rim.
  const maxStep=Math.min(x,y,pixels-1-x,pixels-1-y,64);
  const dx=maxStep<4?0:slope(i,1)/62,dz=maxStep<4?0:slope(i,pixels)/62;
  const t=.48/Math.sqrt(1+dx*dx+dz*dz);
  let blocked=0;
  for(let j=0;j<dirs.length;j++){
    let horizon=0;
    for(let r=1;r<=maxStep;r*=2)horizon=Math.max(horizon,(h[i+dirs[j]*r]-h[i])/r);
    blocked+=Math.atan(horizon*(j<4?.025:.01768));
  }
  // Green carries the sun-facing slope and red the cross slope so WebP's
  // high resolution luminance follows the late afternoon ridgelines.
  const k=4*i;
  out.data[k]=clamp(.5+t*(.58*dx-.8146*dz));
  out.data[k+1]=clamp(.5-t*(.8146*dx+.58*dz));
  out.data[k+2]=clamp(1-blocked*.109);
  out.data[k+3]=255;
}
writeFileSync(output,PNG.sync.write(out));
