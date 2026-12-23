// Generate tileable materials for the case and control caps with no source
// photography. This is a developer tool. The game embeds the baked tiles.
import {PNG} from 'pngjs';
import {execFileSync} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';

const dst=process.argv[2]||'src/ui/art/terminal';
await mkdir(dst,{recursive:true});
let t=781337202;
const rnd=()=>{t^=t<<13;t^=t>>>17;t^=t<<5;return (t>>>0)/4294967296};
const hash=(x,y)=>{
 let j=Math.imul(x+18019,3202034525)^Math.imul(y+37,574532257);
 j=Math.imul(j^(j>>>16),2246822507);j=Math.imul(j^(j>>>13),3266489909);
 return ((j^(j>>>16))>>>0)/4294967296;
};
const clip=x=>x<0?0:x>1?1:x;
const curve=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
function f(u,v,n,m=n){
 const a=Math.floor(u*n),b=Math.floor(v*m),x=curve(u*n-a),y=curve(v*m-b);
 const px=a&(n-1),qx=(a+1)&(n-1),py=b&(m-1),qy=(b+1)&(m-1);
 return mix(mix(hash(px,py),hash(qx,py),x),mix(hash(px,qy),hash(qx,qy),x),y)-.5;
}
function bake(name,size,quality,steel){
 const map=new PNG({width:size,height:size});
 const rough=new Float32Array(size*size),damage=new Float32Array(size*size);
 const idx=(x,y)=>(x&(size-1))+(y&(size-1))*size;
 // Sparse scored lines with a displaced bright lip, ragged in depth.
 for(let j=0;j<(steel?426:121);j++){
   const x=rnd()*size,y=rnd()*size,a=rnd()*Math.PI*2;
   const length=rnd()**3*(rnd()<.92?24:89)+2;
   for(let i=0;i<length;i+=.46){
     const q=Math.sin(i/length*Math.PI)*(rnd()*.35+.58);
     if(rnd()<.11)continue;
     const X=Math.round(x+Math.cos(a)*i),Y=Math.round(y+Math.sin(a)*i);
     damage[idx(X,Y)]=Math.max(damage[idx(X,Y)],q);
   }
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=x/size,v=y/size,i=idx(x,y);
   const pitting=clip((.11-rnd())*9);
   const grime=(f(u,v,32)*.74+f(u,v,128)+f(u,v,256)*.61);
   const chip=clip((grime-.648+(rnd()-.5)*.29)*9);
   damage[i]=Math.max(damage[i],chip*.96,pitting*.44);
   rough[i]=f(u,v,128)*1.1+f(u,v,256)*.63+f(u,v,64)*1.04+f(u,v,32)*.54+f(u,v,16)*.7+(rnd()-.5)*.56-2*damage[i];
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=idx(x,y),u=x/size,v=y/size;
    const light=rough[idx(x+1,y+1)]-rough[idx(x-1,y-1)];
    const oxide=clip((f(u,v,8)+f(u,v,16)*.8+f(u,v,32)*.44+f(u,v,128)*.5-.31)*1.7);
    const cloud=f(u,v,4)*20+f(u,v,8)*14+f(u,v,16)*12+f(u,v,64)*7+f(u,v,128)*6;
    // The two pieces of the housing aged differently. Paint wears away
    // around cavities and the exposed steel has a cooler highlight.
    const grain=(rnd()-.5)*13+f(u,v,8,256)*7+light*8.8;
    const chip=damage[i];
    const pit=clip((f(u,v,8)+.86*f(u,v,32)+.64*f(u,v,64)+.35*f(u,v,128)-.623)*9);
    const soot=clip((f(u,v,4)-f(u,v,32)*.48-.31)*3);
    const patina=chip*(rnd()<.41?-37:97)+pit*((rnd()-.57)*60+light*17);
    const value=cloud+grain+patina-25*soot;
    const color=steel?[99+oxide*21,87-oxide*3,75-oxide*16]:[118+oxide*16,103-oxide*6,88-oxide*16];
    for(let c=0;c<3;c++)map.data[i*4+c]=Math.round(clip((color[c]+value)/255)*255);
    map.data[i*4+3]=255;
 }
 execFileSync('magick',['png:-','-strip','-quality',String(quality),'-define','webp:method=6',join(dst,name+'.webp')],{input:PNG.sync.write(map)});
}
bake('enamel',512,91,true);
bake('resin',256,88,false);
