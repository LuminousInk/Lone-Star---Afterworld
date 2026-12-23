import {openBrowser,nonblank} from '../browser.mjs';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {mkdtemp,rm,mkdir,copyFile,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const [html='dist/owb-texas-3d.html',out='.work/crew/campaign']=process.argv.slice(2);
const temp=await mkdtemp(join(tmpdir(),'wardrobe-campaign-')),file=join(temp,'texas.html');
await mkdir(out,{recursive:true});await copyFile(html,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file);
page.setDefaultTimeout(120000);
const action=key=>page.locator('[data-do="'+key+'"]:visible').first().click();
const button=key=>page.locator('dialog [data-ward="'+key+'"]').click();
const shown=async()=>page.waitForFunction(()=>Number(document.querySelector('dialog canvas')?.dataset.frame)>0);
const count=async()=>page.evaluate(()=>window.__OWB_3D__.figure()?.frames||0);
const hash=()=>page.evaluate(()=>window.__OWB_3D__.hash());
const digest=async path=>createHash('sha256').update(await readFile(path)).digest('hex');
const output={sha256:await digest(file),browser:browser.version(),errors,warnings,requests,shots:[]};
async function shot(name){
  console.log('Checking',name);
  const path=join(out,name+'.png');
  await page.screenshot({path,animations:'disabled',timeout:90000});
  const bad=await page.evaluate(()=>{
    const q=document.querySelector('dialog')||document.querySelector('.panel')||document.body;
    return [...q.querySelectorAll('button,.figure-stage,.ward-controls,.figure-actions')].filter(el=>{
      const b=el.getBoundingClientRect();return b.width>0&&(b.x<-.5||b.y<-.5||b.right>innerWidth+.5||b.bottom>innerHeight+.5||
        el.scrollWidth-el.clientWidth>2||el.scrollHeight-el.clientHeight>2);
    }).map(e=>[e.dataset.ward||e.dataset.do||e.className,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]);
  });
  output.shots.push({name,...await nonblank(path),overflow:bad});
  assert.deepEqual(bad,[]);
}
try{
  await shot('title');await action('outfits');await shown();await button('close');
  await action('begin');await page.waitForFunction(()=>window.__OWB_3D__.ui().modal==='briefing');await page.keyboard.press('Escape');
  await page.keyboard.press('b');await page.waitForFunction(()=>window.__OWB_3D__.figure()?.frames>0);
  const before=await hash(),first=await count();
  await action('outfits');await shown();await shot('selector');
  await button('wear');
  await page.waitForFunction(n=>window.__OWB_3D__.figure().frames>n,first);
  const selected=await hash();assert.notEqual(before,selected);
  const current=()=>page.evaluate(()=>{const g=window.__OWB_3D__;return g.state().bands.find(b=>b.id===g.ui().band)});
  assert.equal((await current()).look,'rose');
  assert.equal((await current()).ink,true);
  assert.equal(await page.evaluate(()=>__OWB_3D__.figure().ink),true);
  await shot('assigned');await action('model');await shot('inspect');
  await action('focusBand');await page.waitForFunction(()=>{
    const s=window.__OWB_3D__.stats();return s.models.closeups>0&&s.camera.distance<.097&&s.pixelRatio>=1;
  });
  await shot('follow');
  output.scene=await page.evaluate(()=>window.__OWB_3D__.stats());
  assert.ok(output.scene.webgl2&&output.scene.programsOK&&!output.scene.glError);
  const model=output.scene.models.details.find(d=>d.id==='tex_bos-1');
  assert.equal(model.look,'rose');assert.equal(model.ink,true);assert.ok(model.fine&&!model.stand);
  assert.equal(model.escorts,2);assert.ok(model.offset>0&&model.offset<.0001);
  // Orbit the actual ground camera. Verify that the articulated figure
  // remains on its own terrain contact as the projection changes.
  await page.keyboard.press('v');await page.keyboard.press('h');
  const angle=output.scene.camera.yaw;
  await page.keyboard.down('x');
  await page.waitForFunction(a=>__OWB_3D__.stats().camera.yaw-a>.73,angle);
  await page.keyboard.up('x');
  await page.waitForFunction(()=>__OWB_3D__.stats().pixelRatio>=1);
  const rotated=await page.evaluate(()=>__OWB_3D__.stats());
  output.angle=rotated.camera.yaw;
  assert.ok(rotated.camera.yaw>angle+.7&&rotated.programsOK&&!rotated.glError);
  assert.ok(rotated.models.details.some(d=>d.ink&&d.look==='rose'&&d.fine));
  assert.equal(await hash(),selected);
  await shot('orbit');
  await page.keyboard.press('v');
  await page.reload({waitUntil:'load'});await action('continue');
  await page.waitForFunction(()=>!!window.__OWB_3D__.state());
  assert.equal(await hash(),selected);assert.equal((await current()).look,'rose');
  if(await page.evaluate(()=>!!window.__OWB_3D__.ui().modal))await page.keyboard.press('Escape');
  await page.keyboard.press('b');await page.waitForFunction(()=>window.__OWB_3D__.figure()?.frames>0);
  assert.equal((await current()).ink,true);
  await action('outfits');await shown();
  const active=mode=>page.locator('dialog [data-ward="'+mode+'"]').getAttribute('aria-pressed');
  assert.equal(await active('ink'),'true');
  await button('metal');await button('wear');
  const metal=await hash();assert.notEqual(metal,selected);assert.notEqual(metal,before);
  assert.equal((await current()).look,'rose');assert.equal((await current()).ink,undefined);
  assert.equal(await page.evaluate(()=>__OWB_3D__.figure().ink),false);
  await shot('metal');
  await action('outfits');await shown();assert.equal(await active('metal'),'true');
  await button('reference');assert.equal(await active('ink'),'true');
  await button('wear');assert.equal(await hash(),selected);
  await action('outfits');await shown();await button('standard');
  assert.equal(await hash(),before);
  output.hashes={before,selected,metal,reloadMatches:true,reassignedMatches:true,removedMatches:true};
  for(const x of [errors,warnings,requests])assert.deepEqual(x,[]);
  assert.equal(await digest(html),output.sha256);
  assert.equal(await digest(file),output.sha256);
  await writeFile(join(out,'report.json'),JSON.stringify(output,null,2)+'\n');
  console.log('Pass',output.hashes);
}catch(e){
  console.error(e);await page.screenshot({path:join(out,'fail.png')}).catch(()=>{});
  console.log({errors,warnings,requests});
  process.exitCode=1;
}finally{await browser.close();await rm(temp,{recursive:true,force:true})}
