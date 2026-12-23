import {inline} from '../bundle.mjs';
import {openBrowser} from '../browser.mjs';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
const [out='.work/frontier/power',mode='helmet',views='-.57',width='600',height='600',...ids]=process.argv.slice(2);
const temp=await mkdtemp(join(tmpdir(),'field-armor-'));
const file=join(temp,'study.html');
const sha=b=>createHash('sha256').update(b).digest('hex');
try{
  const script=await inline('scripts/power/stage.mjs');
  await mkdir(out,{recursive:true});
  await writeFile(file,'<!doctype html><meta charset="utf-8"><script>'+script+'</script>');
  const {browser,page,errors,warnings,requests}=await openBrowser(file);
  try{
    await page.waitForFunction(()=>window.ready&&window.ready());
    const result={fixture:sha(script),browser:browser.version(),mode,shots:[],warnings,errors,requests};
    for(const id of ids.length?ids:['patrol','foundry','recon']){
      for(const [i,view] of views.split(',').entries()){
        const [angle,tilt=.08,t=0,march=0]=view.split('/').map(Number);
        const settings={id,angle,tilt,mode,w:+width,h:+height,t,march};
        const {png,...data}=await page.evaluate(s=>window.study(s),settings);
        const name=id+'-'+mode+'-'+(i+1)+'.png',bytes=Buffer.from(png.split(',')[1],'base64');
        assert.ok(data.ok&&!data.glError&&bytes.length>10000);
        await writeFile(join(out,name),bytes);
        result.shots.push({...settings,...data,name,sha256:sha(bytes)});
        console.log(name,data.triangles,data.joints);
      }
    }
    assert.deepEqual([...warnings,...errors,...requests],[]);
    await writeFile(join(out,mode+'.json'),JSON.stringify(result,null,2)+'\n');
  }finally{await browser.close()}
}finally{await rm(temp,{recursive:true,force:true})}
