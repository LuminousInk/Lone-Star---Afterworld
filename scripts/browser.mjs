import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {readFile} from 'node:fs/promises';
import {PNG} from 'pngjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
export async function openBrowser(path,{view={width:1366,height:768},touch=false,look='',scale=1}={}) {
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || [resolve('.work/chrome-linux64/chrome'),resolve('.chrome-for-testing/chrome-linux64/chrome'),chromium.executablePath(),'/usr/bin/chromium'].find(p=>existsSync(p)),
    headless:true,args:['--headless=new','--no-sandbox','--disable-gpu-rasterization','--disable-dev-shm-usage','--enable-webgl',
      '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=1366,768']});
  const page=await browser.newPage({viewport:view,deviceScaleFactor:scale,isMobile:touch,hasTouch:touch,offline:true});
  page.setDefaultTimeout(60000);
  const errors=[],warnings=[],requests=[];
  page.on('pageerror',e=>{errors.push(e.stack);console.error(e)});
  page.on('console',m=>{
    if(m.type()==='error'||/SHADER ERROR|VALIDATE_STATUS|GL_INVALID/.test(m.text())){errors.push(m.text());console.error(m.text())}
    else if(m.type()==='warning')warnings.push(m.text());
  });
  page.on('request',r=>{if(r.url()!==pathToFileURL(resolve(path)).href&&!/^(data|blob):/.test(r.url()))requests.push(r.url())});
  try{await page.goto(pathToFileURL(resolve(path)).href+(look?'#'+encodeURIComponent(look):''),{timeout:90000})}
  catch(e){await browser.close();throw e}
  return {browser,page,errors,warnings,requests};
}
export async function nonblank(path){
  const bytes=await readFile(path),p=PNG.sync.read(bytes);
  let colors=new Set(),lo=255,hi=0;
  for(let i=0;i<p.data.length;i+=64){colors.add(p.data.readUInt32LE(i));lo=Math.min(lo,p.data[i]);hi=Math.max(hi,p.data[i])}
  assert.ok(colors.size>500 && hi-lo>100,'Nonblank screenshot');
  return {width:p.width,height:p.height,colors:colors.size,sha256:createHash('sha256').update(bytes).digest('hex')};
}
