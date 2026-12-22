// Bake the photographed skies into small reflection probes. Run from the
// project root with npm dependencies, Chrome for Testing and ImageMagick.
// The game loads the finished cube-UV images directly, avoiding runtime
// environment convolution on a phone or when running without a GPU.
import {openBrowser} from './browser.mjs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {inline} from './bundle.mjs';
import {resolve} from 'node:path';

const dir='.work/probes';
await mkdir(dir,{recursive:true});
await writeFile(dir+'/entry.mjs',"import * as T from '../../vendor/three.module.min.js'; window.T=T;");
const pagePath=dir+'/probe.html';
await writeFile(pagePath,'<!DOCTYPE html><script>'+await inline(dir+'/entry.mjs')+'</script>');
const {page,browser,errors}=await openBrowser(pagePath);
try{
  for(const [id,x,z,multiplier,base] of [
    ['golden',-.81,-.58,[1.24,.926,.655],[.143,.092,.056]],
    ['high-sun',-.42,.25,[1.075,1.066,1.03],[.21,.178,.123]],
    ['moon',.525,-.85,[.087,.169,.342],[.008,.012,.021]]
  ]){
    const data='data:image/webp;base64,'+(await readFile('vendor/terrain/'+id+'.webp')).toString('base64');
    const result=await page.evaluate(async({id,x,z,multiplier,base,data})=>{
      const image=new Image();image.src=data;await image.decode();
      const w=1024,h=512,c=document.createElement('canvas');
      c.width=w;c.height=h/2;
      const ctx=c.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(image,0,0,w,h/2);
      const color=ctx.getImageData(0,0,w,h/2).data;
      const texels=new Uint16Array(w*h*4);
      const heading=Math.atan2(z,x),omega=Math.PI*2;
      const seed=x=>(Math.sin(x*17.12)+Math.cos(52*x+1.3)+Math.sin(x*7.1))/3;
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        const a=((i+.5)/w-.5)*omega,b=((j+.5)/h-.5)*Math.PI;
        const d=4*(j*w+i),u=(.59961+(a-heading)/omega+2)%1;
        const v=1-Math.max(0,b/Math.PI*2)*(id==='high-sun'?.672:1);
        const index=(Math.floor(u*w)+w*Math.min(h/2-1,Math.floor(v*h/2)))*4;
        const ridge=.012+.031*seed(a)+.074*Math.max(0,seed(a*4+.15));
        const lit=Math.max(0,Math.cos(a-heading)*Math.cos(b-(id==='high-sun'?1.02:.136)));
        const gradient=.64+.26*seed(a*4.712+b*11)+.114*seed(a*43+b*107);
        for(let k=0;k<3;k++){
          const sky=multiplier[k]*(color[index+k]/255)**2.2;
          const terrain=base[k]*gradient*(.58+.44*lit+Math.min(.75,Math.abs(b)));
          const glow=lit**241*.49*multiplier[k];
          texels[d+k]=T.DataUtils.toHalfFloat(b<ridge?terrain:sky+glow);
        }
        texels[d+3]=T.DataUtils.toHalfFloat(1);
      }
      const renderer=new T.WebGLRenderer(),texture=new T.DataTexture(texels,w,h,T.RGBAFormat,T.HalfFloatType);
      texture.mapping=T.EquirectangularReflectionMapping;
      texture.minFilter=texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
      const pmrem=new T.PMREMGenerator(renderer);
      const target=pmrem.fromEquirectangular(texture);
      const p=new Uint16Array(target.width*target.height*4);
      renderer.readRenderTargetPixels(target,0,0,target.width,target.height,p);
      if(renderer.getContext().getError())throw Error('Probe capture failed');
      c.width=target.width;c.height=target.height;
      const result=ctx.createImageData(c.width,c.height);
      for(let i=0;i<p.length;i++){
        const v=Math.max(0,T.DataUtils.fromHalfFloat(p[i]));
        result.data[i]=i%4===3?255:255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055);
      }
      ctx.putImageData(result,0,0);
      target.dispose();texture.dispose();pmrem.dispose();renderer.dispose();
      return c.toDataURL('image/png').split(',')[1];
    },{id,x,z,multiplier,base,data});
    await writeFile(dir+'/'+id+'.png',Buffer.from(result,'base64'));
    const dst=resolve('vendor/terrain/'+id+'-ibl.webp');
    execFileSync('magick',[dir+'/'+id+'.png','-quality','93',dst]);
    console.log(id,(await readFile(dst)).length);
  }
  if(errors.length)throw Error(errors.join(' '));
}finally{await browser.close()}
