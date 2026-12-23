import {gameImageCount,gameFontCount} from './terminal/resources.mjs';
import {chromium,firefox,webkit} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {readFile} from 'node:fs/promises';
import {PNG} from 'pngjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
export async function launch(engine){
  // Firefox on Linux can need a real GL display for local WebGL tests.
  // Set this switch only when running the tests in a virtual framebuffer.
  const headless=process.env.TEXAS_VIRTUAL_DISPLAY!=='1';
  if(engine==='firefox')return firefox.launch({headless});
  if(engine==='webkit')return webkit.launch({headless});
  assert.equal(engine,'chromium');
  return chromium.launch({executablePath:process.env.CHROMIUM || [resolve('.work/chrome-linux64/chrome'),resolve('.chrome-for-testing/chrome-linux64/chrome'),chromium.executablePath(),'/usr/bin/chromium'].find(p=>existsSync(p)),
    headless:true,args:['--headless=new','--no-sandbox','--disable-gpu-rasterization','--disable-dev-shm-usage','--enable-webgl',
      '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=1366,768']});
}

export async function openBrowser(path,{view={width:1366,height:768},touch=false,look='',scale=1,engine='chromium'}={}) {
  const browser=await launch(engine);
  // Firefox accepts touch emulation, but has no Playwright isMobile option.
  const page=await browser.newPage({viewport:view,deviceScaleFactor:scale,
    isMobile:engine==='firefox'?undefined:touch,hasTouch:touch,
    offline:engine!=='webkit',serviceWorkers:'block'})
    .catch(async e=>{await browser.close();throw e});
  // In Playwright WebKit, simulated offline mode rejects even a plain local
  // HTML document. Keep file: available and reject network fetches explicitly.
  if(engine==='webkit')await page.context().route(/^(?:https?|ftp):/i,r=>r.abort('internetdisconnected'));
  // The software renderer shares the CPU with the film and browser checks.
  // Use the campaign pilot's deadline for pointer readiness too. It still
  // requires a visible, enabled, stable target receiving actual pointer events.
  page.setDefaultTimeout(125000);
  const errors=[],warnings=[],requests=[];
  page.on('pageerror',e=>{errors.push(e.stack);console.error(e)});
  page.on('console',m=>{
    if(m.type()==='error'||/SHADER ERROR|VALIDATE_STATUS|GL_INVALID/.test(m.text())){errors.push(m.text());console.error(m.text())}
    else if(m.type()==='warning')warnings.push(m.text());
  });
  page.on('request',r=>{if(r.url()!==pathToFileURL(resolve(path)).href&&!/^(data|blob):/.test(r.url()))requests.push(r.url())});
  // The 3D viewer decodes the small and full-size materials during navigation.
  // Allow the same 180 s as the wardrobe check for a cold software-renderer load.
  try{await page.goto(pathToFileURL(resolve(path)).href+(look?'#'+encodeURIComponent(look):''),{timeout:180000})}
  catch(e){await browser.close();throw e}
  return {browser,page,errors,warnings,requests};
}
export async function checkArtLoad(page){
  // Check every embedded image, including textures used only at night or
  // by other origins. Let the browser perform the actual image decode.
  const result=await page.evaluate(async()=>{
    const source=document.documentElement.textContent;
    const files=new Set(source.match(/data:image\/(?:webp|png);base64,[A-Za-z0-9+/]+=*/g));
    const images=[],canvas=document.createElement('canvas');
    canvas.width=canvas.height=48;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    for(const uri of files){
      const img=new Image();
      img.src=uri;
      await img.decode();
      ctx.clearRect(0,0,48,48);
      ctx.drawImage(img,0,0,48,48);
      const colors=new Set(new Uint32Array(ctx.getImageData(0,0,48,48).data.buffer)).size;
      images.push({width:img.naturalWidth,height:img.naturalHeight,characters:uri.length,colors});
    }
    const fonts=await Promise.all([...document.fonts].map(async font=>{
      await font.load();
      return {family:font.family,weight:font.weight,status:font.status};
    }));
    return {images,fonts};
  });
  assert.equal(result.images.length,gameImageCount);
  assert.ok(result.images.every(i=>i.width>0&&i.height>0&&i.colors>1));
  assert.equal(result.fonts.length,gameFontCount);
  assert.ok(result.fonts.every(f=>f.status==='loaded'));
  console.log('Decoded all',result.images.length,'images and loaded',result.fonts.length,'fonts.');
  return result;
}

export async function nonblank(path){
  const bytes=await readFile(path),p=PNG.sync.read(bytes);
  let colors=new Set(),lo=255,hi=0;
  for(let i=0;i<p.data.length;i+=64){colors.add(p.data.readUInt32LE(i));lo=Math.min(lo,p.data[i]);hi=Math.max(hi,p.data[i])}
  assert.ok(colors.size>500 && hi-lo>100,'Nonblank screenshot');
  return {width:p.width,height:p.height,colors:colors.size,sha256:createHash('sha256').update(bytes).digest('hex')};
}
