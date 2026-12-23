import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {terminalScreens,terminalScope} from './terminal/screens.mjs';
import {readFile,writeFile,rm,mkdtemp,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openBrowser} from './browser.mjs';
import {inline} from './bundle.mjs';
import assert from 'node:assert/strict';
const [out='.work/phones',sizes='320x568,390x844,568x320,844x390,768x1024,1024x768',scope='all',pictures='']=process.argv.slice(2);
const temp=await mkdtemp(join(tmpdir(),'texas-narrow-')),file=join(temp,'fixture.html');
try{
  await mkdir(out,{recursive:true});
  const base=await readFile('dist/owb-texas-3d.html','utf8');
  // The fixture injects fresh JS into the production shell. Never test it
  // with a stale stylesheet, or attach the result to the wrong release.
  const build=join(temp,'source.html');
  execFileSync(process.execPath,['scripts/build-html.mjs',build]);
  assert((await readFile(build,'utf8'))===base,'Source and HTML differ. Run npm run build before checking the layout.');
  const body=base.slice(0,base.lastIndexOf('<script>'));
  const code=await inline('scripts/touch-fixtures.mjs');
  await writeFile(file,body.replace('</style>','*{animation:none!important;transition:none!important}</style>')+
    '<script>'+code+'</script></body></html>');
  const {browser,page,errors,warnings,requests}=await openBrowser(file,{touch:true});
  try{
    const names=await page.evaluate(async()=>{
      await Promise.all([...document.fonts].map(f=>f.load()));await document.fonts.ready;
      return touchFixture.names;
    });
    const rails=sizes==='terminal',pattern=new RegExp(rails?terminalScope:scope);
    const cases=!rails&&scope==='all'?names:names.filter(key=>pattern.test(key));
    assert.ok(cases.length>0);
    const report={browser:browser.version(),sha256:createHash('sha256').update(base).digest('hex'),errors,warnings,requests,fixtures:cases.length,controls:0,checked:0,viewports:{}};
    report.sameBuild=true;
    for(const tag of rails?terminalScreens:sizes.split(',')){
      const [width,height]=tag.split('x').map(Number);
      await page.setViewportSize({width,height});
      const failures=[];
      for(let i=0;i<cases.length;i+=65){
        const results=await page.evaluate(keys=>keys.map(k=>touchFixture.check(k)),cases.slice(i,i+65));
        for(const result of results){
          report.controls+=result.controls;report.checked++;
          if(result.issues.length)failures.push(result);
        }
      }
      report.viewports[tag]={count:cases.length,failures};
      console.log(tag,cases.length,'probed',failures.length,'issues');
      await writeFile(join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
      if(pictures)for(const name of pictures.split(',')){
        assert.ok(names.includes(name),name);
        await page.evaluate(key=>{touchFixture.load(key)},name);
        await page.screenshot({path:join(out,tag+'-'+name.replaceAll(' ','-')+'.png')});
      }
    }
    assert.deepEqual([...errors,...warnings,...requests],[]);
    if(Object.values(report.viewports).some(v=>v.failures.length))process.exitCode=1;
  }finally{await browser.close()}
}finally{await rm(temp,{recursive:true,force:true})}
