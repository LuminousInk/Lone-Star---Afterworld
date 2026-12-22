// A tile of directional wave slopes. Octaves share an integer frequency
// grid so all four edges repeat seamlessly, even as the two layers drift.
// Use "node scripts/prepare-swell.mjs" with ImageMagick available.
import {execFileSync} from 'node:child_process';
import {PNG} from 'pngjs';
const size=512;
const tau=Math.PI*2;
let state=11786653;
const roll=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
const u=new Float64Array(size*size),v=u.slice(),height=u.slice(),sin=u.slice(0,size),cos=sin.slice();
for(let i=0;i<size;i++){sin[i]=Math.sin(i*tau/size);cos[i]=Math.cos(i*tau/size)}
for(let i=0;i<597;i++){
  const a=1.17+(roll()+roll()+roll()-1.5)*1.18,k=3*2**(roll()*5.81);
  const f=Math.round(k*Math.cos(a)),g=Math.round(k*Math.sin(a)),phase=Math.floor(size*roll());
  const t=1/k,weight=(.28+roll()*.79)*k**(-.21);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const j=(phase+x*f+y*g)&(size-1),id=x+y*size;
    u[id]+=cos[j]*weight*f*t;
    v[id]+=cos[j]*weight*g*t;
    height[id]+=sin[j]*weight*t;
  }
}
const out=new PNG({width:size,height:size});
for(const [i,a] of [u,v,height].entries()){
  const scale=43/Math.sqrt(a.reduce((sum,k)=>sum+k*k,0)/a.length);
  a.forEach((val,j)=>{out.data[j*4+i]=Math.min(255,Math.max(0,Math.round(127.5+val*scale)));out.data[j*4+3]=255});
}
execFileSync('magick',['png:-','-quality','91','vendor/terrain/swell.webp'],{input:PNG.sync.write(out)});
