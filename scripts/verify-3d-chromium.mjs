import {parseArgs} from 'node:util';
import {copyFile,cp,mkdir,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {openBrowser} from './browser.mjs';
import {dallas} from './play-dallas.mjs';
import {finale} from './play-finale.mjs';
import {checkStorage} from './storage-check.mjs';

const {values}=parseArgs({options:{
  html:{type:'string',default:'dist/owb-texas-3d.html'},
  out:{type:'string',default:'artifacts/gate3'}
}});
const required=[
  '01-shrouded-texas-3d','02-band-inspector-norms-needs','03-dynamic-ideas-tree',
  '04-owb-crisis-modal','05-3d-convoys-combat-endscreen','06-calix-dominion-demand'
];
const temp=await mkdtemp(join(tmpdir(),'owb-texas-game-'));
const evidence=await mkdtemp(join(tmpdir(),'owb-texas-evidence-'));
const name='owb-texas-3d.html',file=join(temp,name);
const dir=evidence+'/',sha=buffer=>createHash('sha256').update(buffer).digest('hex');
const report={pass:false,required:required.map(n=>n+'.png'),viewport:[1366,768],offline:true};
const json=()=>JSON.stringify(report,null,2)+'\n';
try{
  assert.deepEqual(await readdir(temp),[]);
  await copyFile(values.html,file);
  report.files=await readdir(temp);assert.deepEqual(report.files,[name]);
  const bundle=await readFile(file);
  report.bytes=bundle.length;report.sha256=sha(bundle);
  console.log('Testing isolated copy',report.sha256,report.bytes,'bytes');
  const {browser,page,errors,warnings,requests}=await openBrowser(file);
  try{
    const transport=new URL(page.url()).protocol;
    Object.assign(report,{browser:browser.version(),transport,errors,warnings,requests});
    assert.equal(transport,'file:');assert.equal(page.url(),pathToFileURL(file).href);
    await dallas(page,dir,report);
    console.log('Dallas',report.dallas.cause,report.dallas.hash);
    await finale(page,dir,report);
    assert.equal(page.url(),pathToFileURL(file).href);
    assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);assert.deepEqual(requests,[]);
  }catch(e){
    console.error('Browser state',await page.evaluate(()=>window.__OWB_3D__?.ui()).catch(()=>null));
    await page.screenshot({path:dir+'failure.png',timeout:90000}).catch(()=>{});
    throw e;
  }finally{await browser.close()}
  console.log('Testing storage-denied fallback in a separate profile');
  report.storage=await checkStorage(file,dir);
  assert.deepEqual(await readdir(temp),[name]);
  assert.equal(sha(await readFile(file)),report.sha256);
  assert.equal(sha(await readFile(values.html)),report.sha256,'The build changed while being tested.');
  const photos=Object.keys(report.pictures);
  for(const item of required)assert.ok(photos.includes(item),'Missing '+item);
  for(const photo of photos){
    const img=report.pictures[photo];
    assert.ok(img.width===1366&&img.height===768&&img.colors>500);
    img.sha256=sha(await readFile(dir+photo+'.png'));
  }
  const screens=[...report.screens,...report.storage.screens];
  report.summary={controls:screens.reduce((sum,x)=>sum+x.controls,0),screens:screens.length,
    pictures:photos.length,hashChecks:report.checks.length,overflow:0,errors:0,warnings:0,externalRequests:0,
    minimumContrast:Math.min(...screens.map(x=>x.minContrast)),glErrors:0,
    engines:[...new Set(report.gl.map(x=>x.adapter))]};
  report.pass=true;
  await writeFile(dir+'report.json',json());
  await mkdir(values.out,{recursive:true});
  await cp(evidence,values.out,{recursive:true});
  console.log('Verified',report.summary,'in',values.out);
}catch(e){
  report.pass=false;report.failure=e.stack;
  await writeFile(dir+'report.json',json());
  const diagnostic='.work/verify-failure';
  await mkdir(diagnostic,{recursive:true});
  await cp(evidence,diagnostic,{recursive:true});
  console.error('Diagnostic files saved in',diagnostic);
  throw e;
}finally{
  await rm(temp,{force:true,recursive:true});
  await rm(evidence,{force:true,recursive:true});
}
