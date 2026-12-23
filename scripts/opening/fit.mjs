import {readFile,writeFile,rm,mkdir,mkdtemp} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {inline} from '../bundle.mjs';
import {openBrowser} from '../browser.mjs';
const [out='.work/prologue',engine='chromium',source='dist/owb-texas-3d.html',
  sizes='1920x1080,1440x900,1366x768,1280x720,1024x600,844x390,768x1024,740x360,640x480,568x320,540x320,430x932,390x844,375x667,360x640,320x568',pictures='',subset='']=process.argv.slice(2);
const temp=await mkdtemp(join(tmpdir(),'prologue-'));
await mkdir(out,{recursive:true});
const base=await readFile(source,'utf8'),file=join(temp,'Selector probes.html');
const code=await inline('scripts/opening/fixtures.mjs');
const shell=base.slice(0,base.lastIndexOf('<script>'));
await writeFile(file,shell.replace('</style>','*{animation:none!important;transition:none!important}</style>')+
  '<script>'+code+'</script></body></html>');
const {browser,page,errors,warnings,requests}=await openBrowser(file,{engine,touch:true});
const result={engine,browser:browser.version(),sha256:createHash('sha256').update(base).digest('hex'),
  errors,warnings,requests,probes:0,controls:0,failures:0,screens:{}};
try{
  await page.evaluate(async()=>{await Promise.all([...document.fonts].map(f=>f.load()));await document.fonts.ready});
  for(const tag of sizes.split(',')){
    const [width,height]=tag.split('x').map(Number);
    await page.setViewportSize({width,height});
    const r=await page.evaluate(ids=>selectorScreens.measure(ids),subset?subset.split(','):[]);
    result.screens[tag]=r;
    result.probes+=r.fixtures;result.controls+=r.controls;result.failures+=r.failures.length;
    console.log(tag,r.fixtures,r.controls,r.failures.length,JSON.stringify(r.failures.slice(0,2)));
    await writeFile(join(out,'layout.json'),JSON.stringify(result,null,2)+'\n');
    if(pictures)for(const id of pictures.split(',')){
      await page.evaluate(k=>{selectorScreens.put(k)},id);
      await page.screenshot({path:join(out,tag+'-'+id+'.png')});
    }
  }
  assert.deepEqual([...errors,...warnings,...requests],[]);
  assert.equal(result.failures,0);
}finally{
  await browser.close();await rm(temp,{recursive:true,force:true});
}
