// Isolated camera workload. Frame intervals depend on the runner and do
// not represent hardware frame rates. Compare readings on the same driver.
import {inline} from './bundle.mjs';
import {openBrowser,nonblank} from './browser.mjs';
import {assertRenderer} from './measure.mjs';
import {mkdir,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const [out='.work/motion',size='1366x768']=process.argv.slice(2);
const [width,height]=size.split('x').map(Number);
const temp=await mkdtemp(join(tmpdir(),'texas-motion-')),file=join(temp,'engine.html');
await mkdir(out,{recursive:true});
try{
  const code=await inline('scripts/engine-fixture.mjs');
  await writeFile(file,'<!doctype html><meta charset="utf-8"><title>Offline camera test</title><style>body{margin:0;overflow:hidden}section{display:none}canvas{width:100vw;height:100vh}</style><canvas></canvas><section></section><script>'+code+'</script>');
  const {browser,page,errors,warnings,requests}=await openBrowser(file,{view:{width,height}});
  const result={engine:browser.version(),size,errors,warnings,requests,frames:[]};
  try{
    page.setDefaultTimeout(120000);
    const stats=()=>page.evaluate(()=>board.stats());
    const sample=async(name,n,action)=>{
      if(action)await page.evaluate(action);
      const frames=await page.evaluate(async n=>{
        let stamp=performance.now(),last=board.stats().frames;
        const run=[];
        while(run.length<n){
          await new Promise(requestAnimationFrame);
          const s=board.stats();
          if(s.frames===last)continue;
          last=s.frames;
          const end=performance.now(),canvas=document.querySelector('canvas');
          run.push({ms:Math.round(end-stamp),width:canvas.width,height:canvas.height,renderWidth:s.renderWidth,renderHeight:s.renderHeight,calls:s.calls,triangles:s.triangles,range:s.camera.distance,pitch:s.camera.pitch,yaw:s.camera.yaw});
          stamp=end;
        }
        return run;
      },n);
      const ms=frames.map(x=>x.ms);
      console.log(name,ms.join(' '),frames.at(-1).triangles,frames.at(-1).width);
      result.frames.push({name,frames});
    };
    const still=async name=>{
      await page.evaluate(()=>board.ctrl.dim(true));
      const p=join(out,name+'.png');
      await page.screenshot({path:p});
      const picture=await nonblank(p);
      assert.deepEqual([picture.width,picture.height],[width,height]);
      assert.deepEqual([...errors,...warnings],[]);
      await page.evaluate(()=>board.ctrl.dim(false));
    };
    await page.waitForFunction(()=>board.stats().frames>=2);
    result.initial=assertRenderer(await stats());
    await sample('idle',4);
    await still('before');
    await page.keyboard.down('x');
    await sample('orbit',6);
    await page.keyboard.up('x');
    await sample('return',7,()=>board.ctrl.cam.north());
    await still('north');
    await sample('approach',7,()=>board.ctrl.focusBand('tex_bos-1'));
    await sample('close',3);
    await still('road');
    const end=result.final=assertRenderer(await stats());
    assert.ok(end.camera.distance<.14);
    assert.ok(result.frames.find(m=>m.name==='orbit').frames.at(-1).yaw>.01);
    // Keep the visible canvas stable, even during a low-resolution orbit.
    assert.ok(result.frames.every(run=>run.frames.every(f=>f.width===width&&f.height===height)));
    assert.ok(result.frames.at(-1).frames.every(f=>f.renderWidth===width&&f.renderHeight===height));
    if(/swiftshader|llvmpipe/i.test(end.adapter)){
      assert.ok(result.frames[1].frames.some(f=>f.renderWidth<width&&f.renderHeight<height));
    }
    assert.ok(Math.abs(Math.sin(result.frames[2].frames.at(-1).yaw/2))<.02);
    assert.deepEqual([...errors,...warnings,...requests],[]);
    result.pass=true;
  }finally{
    await writeFile(join(out,'results.json'),JSON.stringify(result,null,2)+'\n');
    await browser.close();
  }
}finally{await rm(temp,{recursive:true,force:true})}
