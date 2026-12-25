// Cycle every wearable look on the same band. Capture the stored auto-save
// after each change. Reload Iris, the warden and each armor from the title.
import {openBrowser,nonblank} from '../browser.mjs';
import {strict as assert} from 'node:assert';
import {copyFile,readFile,writeFile,mkdir,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {looks,suits,originals} from '../../src/sim/appearances.mjs';
import {newGame,deserialize} from '../../src/sim/state.mjs';
import {issue} from '../../src/sim/commands.mjs';
import {stateHash} from '../../src/sim/hash.mjs';

const [out='.work/equipment-tour',engine='chromium',source='dist/owb-texas-3d.html']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'texas-kit-')),file=join(dir,'Texas.html');
await mkdir(out,{recursive:true});await copyFile(source,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file,{engine});
page.setDefaultTimeout(120000);
const bandId='tex_bos-1',seed=2077,s=newGame(seed,'tex_bos');
const hash=()=>page.evaluate(()=>__OWB_3D__.hash());
const action=k=>page.locator('[data-do="'+k+'"]:visible').first().click();
const button=k=>page.locator('.wardrobe [data-ward="'+k+'"]').click();
const digest=async f=>createHash('sha256').update(await readFile(f)).digest('hex');
const report={engine,browser:browser.version(),sha256:await digest(file),seed,baseline:stateHash(s),
  changes:[],reloaded:[],pictures:[],errors,warnings,requests};

async function selectBand(){
  await page.waitForFunction(()=>window.__OWB_3D__?.stats()?.frames>0);
  if(await page.evaluate(()=>__OWB_3D__.ui().modal))await page.keyboard.press('Escape');
  await page.keyboard.press('b');
  await page.waitForFunction(()=>__OWB_3D__.figure()?.frames>0);
  assert.equal(await page.evaluate(()=>__OWB_3D__.ui().band),bandId);
}
async function equip(id){
  const old=await page.evaluate(()=>__OWB_3D__.figure().frames);
  await action('outfits');
  await page.waitForFunction(()=>Number(document.querySelector('.wardrobe canvas')?.dataset.frame)>0);
  if(id){
    const group=Object.hasOwn(originals,id)?'Crew':Object.hasOwn(suits,id)?'Armor':'Travelers';
    await page.locator('.wardrobe [data-group="'+group+'"]').click();
    await page.locator('.wardrobe [data-model="'+id+'"]').click();
    await button('metal');
    assert.equal(await page.locator('.wardrobe h2').textContent(),looks[id]);
    await button('wear');
  }else await button('standard');
  await page.waitForFunction(before=>__OWB_3D__.figure().frames>before,old);
  assert(issue(s,{type:'SetLook',bandId,look:id,ink:false}).ok);
  const stored=deserialize(await page.evaluate(()=>localStorage.getItem('owb-3d.save.v1.auto')));
  assert.deepEqual(stored,s);
  const got=await hash();assert.equal(got,stateHash(s));
  const stats=await page.evaluate(()=>__OWB_3D__.figure());
  assert(stats.webgl2&&stats.glError===0&&stats.programsOK&&stats.triangles>10000&&stats.draws>0);
  assert.equal(stats.model.includes('@'),!!id);
  if(id)assert(stats.model.endsWith('@'+id)&&!stats.ink);
  if(['oracle','t51','recon','marshal','warden'].includes(id)){
    const path=join(out,id+'.png');
    await page.mouse.move(1,1);await page.locator('#toasts.show').waitFor({state:'hidden'});
    await page.screenshot({path,animations:'disabled'});report.pictures.push({id,...await nonblank(path)});
  }
  report.changes.push({id,hash:got,model:stats.model,triangles:stats.triangles});
  if(Object.hasOwn(suits,id)||id==='warden'||id==='oracle'){
    await page.reload();await action('continue');await selectBand();
    assert.equal(await hash(),got);
    assert((await page.evaluate(()=>__OWB_3D__.figure().model)).endsWith('@'+id));
    report.reloaded.push({id,hash:got});
  }
  console.log(id||'standard kit',got,stats.triangles);
}
try{
  await action('begin');await selectBand();assert.equal(await hash(),report.baseline);
  for(const id of [...Object.keys(looks),''])await equip(id);
  assert.equal(await hash(),report.baseline);
  for(const check of [warnings,errors,requests])assert.deepEqual(check,[]);
  assert.equal(await digest(file),report.sha256);assert.equal(await digest(source),report.sha256);
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
}catch(e){
  console.error({errors,warnings,requests});await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});throw e;
}finally{
  await browser.close();await rm(dir,{recursive:true,force:true});
}
