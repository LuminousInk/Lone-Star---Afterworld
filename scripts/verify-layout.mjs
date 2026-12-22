import {createHash} from 'node:crypto';
import {inline} from './bundle.mjs';
import {readFile,writeFile,rm,mkdtemp,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openBrowser} from './browser.mjs';
import {inspectViewport,assertViewport} from './measure.mjs';
import assert from 'node:assert/strict';
const temp=await mkdtemp(join(tmpdir(),'texas-layout-')),file=join(temp,'fixture.html');
try{
  const base=await readFile('dist/owb-texas-3d.html','utf8');
  const body=base.slice(0,base.lastIndexOf('<script>'));
  const code=await inline('scripts/layout-fixtures.mjs');
  await writeFile(file,body.replace('</style>','*{animation:none!important;transition:none!important}</style>')+
    '<script>'+code+';window.inspectViewport='+inspectViewport.toString()+'</script></body></html>');
  const {browser,page,errors,warnings,requests}=await openBrowser(file);
  try{
    await page.evaluate(async()=>{
      layout.load(0);await Promise.all([...document.fonts].map(f=>f.load()));
      await document.fonts.ready;
    });
    const metrics=await page.evaluate(()=>layout.names.map((name,i)=>{
      layout.load(i);return {name,...inspectViewport()};
    }));
    const failures=[];
    for(const m of metrics){
      try{assertViewport(m,m.name)}catch(e){failures.push([m.name,e.message.split('\n')[0]])}
    }
    console.log(metrics.length+' fixture screens · '+failures.length+' failures');
    for(const [n,e] of failures.slice(0,8))console.log(n,e.substring(0,360));
    assert.equal(failures.length,0);
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert.deepEqual(warnings,[]);
    const dir=process.argv[2]||'artifacts/phases/p5/';
    await mkdir(dir,{recursive:true});
    const report={browser:browser.version(),sha256:createHash('sha256').update(base).digest('hex'),screens:metrics.length,failures,errors,warnings,requests,
      viewport:[1366,768],minimumContrast:Math.min(...metrics.flatMap(m=>Object.values(m.contrast))),fixtures:metrics.map(m=>m.name)};
    await writeFile(dir+'layout.json',JSON.stringify(report,null,2)+'\n');
  }finally{await browser.close()}
}finally{await rm(temp,{recursive:true,force:true})}
