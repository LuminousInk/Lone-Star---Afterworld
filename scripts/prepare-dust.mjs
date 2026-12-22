// Periodic atmospheric density, slope lighting and upwind occlusion.
// The game advects this lookup in layers instead of tracing dozens of
// noise samples at every pixel. Run with Node and ImageMagick.
import {execFileSync} from 'node:child_process';
import {PNG} from 'pngjs';
const size=768;
let seed=78223;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const smooth=x=>x*x*(3-2*x),clamp=x=>Math.min(1,Math.max(0,x));
const lattice=[4,8,16,32,64,128,256,512].map(k=>[k,Float32Array.from({length:k*k},rand)]);
function noise(u,v,index){
  const [n,r]=lattice[index];
  const x=n*(u+64),y=n*(v+64);
  const l=Math.floor(x),t=Math.floor(y),s=smooth(x%1),g=smooth(y%1);
  const k=(a,b)=>r[(l+a)%n+((t+b)%n)*n];
  return ((1-s)*k(0,0)+s*k(1,0))*(1-g)+((1-s)*k(0,1)+s*k(1,1))*g-.5;
}
const h=new Float32Array(size*size);
for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const u=i/size,v=j/size;
  const q=noise(u+.411,v+.217,1)*.138+noise(v,u,3)*.024;
  const a=u+q+noise(u,v,2)*.052,b=v+.064*noise(v,u,1)+noise(q+v,u,4)*.021;
  let f=0;
  for(let l=0;l<8;l++)f+=noise(a,b,l)*.583*.736**l;
  const y=clamp(.49+1.12*f);
  h[i+j*size]=smooth(y)*.76+.24*y;
}
const field=new PNG({width:size,height:size});
for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const sample=(x,y)=>h[(size+i+x)%size+size*((size+j+y)%size)];
  const z=sample(0,0);
  let screen=0,light=0;
  for(const r of [1,3,7,13,22,41,83]){
    const q=Math.round(r*.69),s=sample(-r,-q);
    screen+=Math.max(0,s-z-r*.005);
    light+=(sample(r,q)-s)*(.51+.45*Math.exp(-r*.08));
  }
  const n=4*(i+j*size),p=field.data;
  p[n]=Math.round(255*clamp(.47+light*.39));
  p[n+1]=Math.round(255*z);
  p[n+2]=Math.round(255*clamp(1-screen*.84));
  p[n+3]=255;
}
execFileSync('magick',['png:-','-quality','88','vendor/terrain/dust.webp'],{input:PNG.sync.write(field)});
