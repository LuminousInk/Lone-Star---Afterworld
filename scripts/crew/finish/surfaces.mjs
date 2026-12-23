// Translate the field shader's source grain into conventional, tileable
// glTF PBR inputs. The model's COLOR_0 retains the actual fabric / paint dye.
// No camera-space effects, rig modifications or external rendering tools.
import {PNG} from 'pngjs';
import {millSurface} from '../../../src/render/abrasion.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

export const size=1024;
const mask=size-1;
const ix=(x,y)=>(y&mask)*size+(x&mask);
const clamp=t=>Math.min(1,Math.max(0,t));
const shade=(a,b,u)=>a+(b-a)*u;
const soft=(a,b,x)=>{
  const u=clamp((x-a)/(b-a));
  return u*u*(3-2*u);
};
const byte=x=>Math.round(clamp(x)*255);
const rgb=(dst,i,r,g,b)=>{
  dst[i]=byte(r);dst[i+1]=byte(g);dst[i+2]=byte(b);dst[i+3]=255;
};
const encode=raw=>PNG.sync.write({width:size,height:size,data:raw},
  {colorType:2,inputColorType:6,deflateLevel:8});
export const levels={
  iron:{rough:.67,metal:.814},
  canvas:{rough:.90,metal:1},
  hide:{rough:.80,metal:1},
};

// Height is measured in fractions of one texel. texel centres sample a
// 19 cm square. Differences wrap across the edges to preserve the relief.
export function bake(name,base){
  const iron=name==='iron',woven=name==='canvas';
  const {rough,metal}=levels[name];
  const color=Buffer.alloc(base.length),normal=Buffer.alloc(base.length),orm=Buffer.alloc(base.length);
  const surface=new Float32Array(size*size);
  let oxidized=0,cut=0;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const t=ix(x,y),i=4*t;
    const grime=base[i]/255,grain=base[i+1]/255,tooth=base[i+2]/255,depth=(base[i+3]-128)/127;
    const dirt=soft(.467,.716,grime+.27*(grain-.5));
    const bloom=grime+.47*(grain-.48)+.12*(tooth-.5);
    const pore=soft(.647,.834,grain+.145*(tooth-.5));
    const lip=soft(.076,.66,-depth),core=soft(.085,.78,depth);
    const fleck=soft(.712,.795,bloom);
    if(iron){
      // The root of a gouge darkens, raised metal stays bright. Rust
      // makes a patch diffuse and rough even on polished underlying steel.
      const flash=Math.max(.94*lip,pore*(.26+.68*dirt),fleck*.71);
      const rust=soft(.641,.754,bloom)*(1-.51*flash);
      if(rust>.27)oxidized++;
      if(core>.35)cut++;
      const v=.942+.18*(grain-.5)+.073*(tooth-.5)-.106*dirt;
      const mix=oxide=>shade(shade(shade(v,oxide,rust),.47+.09*grain,core*.82),1,flash);
      rgb(color,i,mix(.785+.12*grain),mix(.402+.10*grain),mix(.213+.085*grain));
      rgb(orm,i,1,rough+.255*(.5-grain)+.30*rust+.134*core-.258*flash+.091*dirt,
        metal+.248*flash-.72*rust-.223*core-.079*dirt);
      surface[t]=.26*grime+.31*grain+.077*tooth+.315*rust-.19*flash-.52*core+.25*lip-.21*pore;
    }else{
      // A paired twill crosses the bias. The weave completes an integer
      // number of repeats. Upholstery leather gets fine pores and scuffs.
      const s=Math.PI*2;
      const warp=Math.cos(s*(x/8+y/32)),weft=Math.sin(s*(y/8-x/32));
      const path=(warp+weft)*.32+.55*warp*weft;
      const fiber=woven?path:0;
      const chafe=woven?.125*lip:.33*core+.42*lip+.41*pore;
      const lint=(tooth-.5)*(woven?.159:.094);
      const v=.929+.11*(grain-.5)+lint+.076*fiber-.128*dirt;
      rgb(color,i,v+.164*chafe,v-.017*dirt+.115*chafe,v-.051*dirt+.072*chafe);
      rgb(orm,i,1,rough+.098*(.5-grain)+.064*tooth+.074*dirt+.047*fiber-.184*chafe,metal);
      surface[t]=.31*grime+.288*grain+.21*tooth+.32*fiber-.142*pore-(woven?.012:.18)*depth;
    }
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=.5*(surface[ix(x-1,y)]-surface[ix(x+1,y)]);
    const v=.5*(surface[ix(x,y-1)]-surface[ix(x,y+1)]);
    const length=Math.hypot(u,v,1);
    rgb(normal,4*ix(x,y),.5+.5*u/length,.5+.5*v/length,.5+.5/length);
  }
  return {images:{color:encode(color),normal:encode(normal),orm:encode(orm)},oxidized,cut};
}
export async function buildMaps(dir){
  const d=millSurface();
  const data={width:size,height:size,scaleCm:19,materials:{}};
  await mkdir(dir,{recursive:true});
  for(const name of Object.keys(levels)){
    const {images,oxidized,cut}=bake(name,d);
    const tex=data.materials[name]={oxidized,cut,images:{}};
    for(const [part,buf] of Object.entries(images)){
      const file=name+'-'+part+'.png';
      await writeFile(join(dir,file),buf);
      tex.images[part]={file,bytes:buf.length,sha256:createHash('sha256').update(buf).digest('hex')};
    }
    console.log(name,oxidized,'oxide pixels,',cut,'cuts,',Object.values(images).reduce((n,b)=>n+b.length,0),'bytes');
  }
  await writeFile(join(dir,'maps.json'),JSON.stringify(data,null,2)+'\n');
}
if(process.argv[1]===fileURLToPath(import.meta.url))await buildMaps(process.argv[2]||'.work/metal-finishes');
