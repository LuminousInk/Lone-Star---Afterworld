// Measure explicit releases of large 2D WebGL allocations across repeat
// visits to the outfit viewer. Never retain a WebGL resource or change GL
// state in the probe. This is a separate check from the normal playthrough.
import {launch} from '../browser.mjs';
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,writeFile,rm,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';

const [input='dist/owb-texas-3d.html',out='.work/texture-cycle']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'texas-wardrobe-'));
const game=await readFile(input),file=join(dir,'game.html');
const result={sha256:createHash('sha256').update(game).digest('hex'),cycles:[],errors:[],requests:[]};

function monitor(){
  const proto=WebGL2RenderingContext.prototype;
  const allocate=proto.texStorage2D,image=proto.texImage2D,release=proto.deleteTexture;
  const index=new WeakMap(),records=[],contexts=new WeakSet();
  let count=0;
  function record(gl,target,levels,format,width,height){
    if(target!==gl.TEXTURE_2D||!(width>=1024&&height>=1024))return;
    if(!contexts.has(gl)){count++;contexts.add(gl)}
    const handle=gl.getParameter(gl.TEXTURE_BINDING_2D);
    if(handle&&!index.has(handle)){
      const entry={levels,format,width,height,released:false};
      index.set(handle,entry);
      records.push(entry);
    }
  }
  proto.texStorage2D=function(...args){
    const r=Reflect.apply(allocate,this,args);
    record(this,...args);
    return r;
  };
  proto.texImage2D=function(...args){
    const r=Reflect.apply(image,this,args);
    const [target,mip,format,w,h,src]=args;
    if(!mip)record(this,target,1,format,args.length===6?src?.width:w,args.length===6?src?.height:h);
    return r;
  };
  proto.deleteTexture=function(handle){
    const r=Reflect.apply(release,this,[handle]);
    const rec=index.get(handle);
    if(rec)rec.released=true;
    return r;
  };
  window.inspectAllocations=()=>({count,records});
}

let browser;
try{
  await mkdir(out,{recursive:true});
  await writeFile(file,game);
  browser=await launch('chromium');result.browser=browser.version();
  const page=await browser.newPage({offline:true,serviceWorkers:'block',
    viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const url=pathToFileURL(file).href;
  page.on('request',r=>{if(r.url()!==url&&!/^(data|blob):/.test(r.url()))result.requests.push(r.url())});
  page.on('pageerror',error=>result.errors.push(error.message));
  page.on('console',msg=>{if(['warning','error'].includes(msg.type()))result.errors.push(msg.text())});
  await page.addInitScript(monitor);
  page.setDefaultTimeout(180000);
  await page.goto(url);
  const read=()=>page.evaluate(()=>window.inspectAllocations());
  const start=await read();
  assert.equal(start.records.length,0,'The title must not initialize the 3D workbench');
  for(const id of ['t51','scout','rose','t51']){
    const before=(await read()).records.length;
    await page.locator('[data-do="outfits"]').tap();
    await page.waitForFunction(()=>Number(document.querySelector('.wardrobe canvas')?.dataset.frame)>0);
    await page.evaluate(async id=>{
      const elem=sel=>document.querySelector('.wardrobe '+sel);
      const select=elem('.ward-picker');
      select.value=id;select.dispatchEvent(new Event('change'));
      elem('[data-ward="metal"]').click();
      elem('[data-ward="face"]').click();
      // Switching characters restarts the per-model frame counter.
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    },id);
    await page.waitForFunction(()=>Number(document.querySelector('.wardrobe canvas')?.dataset.frame)>0);
    const view=await page.evaluate(()=>{
      const gl=document.querySelector('.wardrobe canvas').getContext('webgl2');
      return {id:document.querySelector('.ward-picker').value,gl:gl.getError(),lost:gl.isContextLost(),
        metal:document.querySelector('[data-ward="metal"]').getAttribute('aria-pressed')};
    });
    assert.deepEqual(view,{id,gl:0,lost:false,metal:'true'});
    await page.locator('.wardrobe [data-ward="close"]').tap();
    await page.locator('.wardrobe').waitFor({state:'detached'});
    const data=await read(),allocations=data.records.slice(before);
    const pending=data.records.filter(a=>!a.released).length;
    result.cycles.push({id,contexts:data.count,pending,allocations});
    console.log(id,'allocated',allocations.length,'large textures,',pending,'still allocated after closing');
  }
  await writeFile(join(out,'texture-cycle.json'),JSON.stringify(result,null,2)+'\n');
  assert.deepEqual([...result.errors,...result.requests],[]);
  for(const {contexts,allocations,pending} of result.cycles){
    assert.equal(contexts,1,'Reuse the inspection canvas');
    assert.equal(allocations.filter(a=>a.width===1024&&a.height===1024&&a.levels===11).length,1);
    assert.ok(allocations.some(a=>a.width===2048&&a.height===2048),'The workbench did not allocate shadows');
    assert.equal(pending,0,'The closed viewer retained a high-resolution texture');
  }
}finally{
  await browser?.close();
  await rm(dir,{recursive:true,force:true});
}
