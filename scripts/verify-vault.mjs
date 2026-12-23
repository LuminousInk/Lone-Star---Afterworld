import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,copyFile,rm,writeFile,readFile} from 'node:fs/promises';
import {join,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {openBrowser} from './browser.mjs';
import {assertRenderer} from './measure.mjs';
import {controls} from './pilot.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';

const [out='.work/vault',html='dist/owb-texas-3d.html']=process.argv.slice(2);
const tmp=await mkdtemp(join(tmpdir(),'texas-shelter-')),file=join(tmp,'texas.html');
await mkdir(out,{recursive:true});await copyFile(html,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file);
page.setDefaultTimeout(120000);
const report={browser:browser.version(),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),
  errors,warnings,requests,visits:[],results:[]};
const {wait,stats,hash,click,act,order,picture,route,next}=controls(page,out+sep,report);
const marker=async()=> (await stats()).models.sites.find(m=>m.id==='bigbend');
const button=page.locator('[data-do=stormVault]');
async function capture(name,mode,actual){
  await wait(m=>{const v=__OWB_3D__.site();return v?.visible&&v.status===m&&v.frames>1},'vault-'+mode);
  await picture(name);
  const view=await page.evaluate(()=>__OWB_3D__.site()),place=await marker();
  assert.equal(view.glError,0);assert.ok(view.programsOK&&view.triangles>1500);
  assert.equal(place.kind,'vault');assert.equal(place.condition,actual);
  report.visits.push({name,view,place,hash:await hash()});
  console.log(name,view.status,view.triangles,place.condition);
}
try{
  let s=newGame(2077,'shale');
  const id='shale-1';
  await act('nations');await act('nationList');await click('[data-preview="shale"]');await act('select:shale');
  await act('begin');await wait(()=>__OWB_3D__.ui().modal==='briefing');await act('dismiss');
  await wait(()=>__OWB_3D__.stats().frames>=2);
  assert.equal(await hash(),stateHash(s));
  assert.ok(issue(s,await route(id,'bigbend')).ok);
  assert.equal(await button.count(),0);assert.equal(await marker(),undefined);
  assert.equal(await hash(),stateHash(s));
  for(let day=2;day<=3;day++){
    await next(1);assert.ok(tick(s));assert.equal(await hash(),stateHash(s));
    if(day===2){assert.equal(await marker(),undefined);assert.equal(await button.count(),0)}
  }
  const original=serialize(s);
  const b=s.bands.find(b=>b.id===id);
  assert.equal(b.regionId,'bigbend');
  await act('stormVault');await capture('sealed','sealed','sealed');
  await act('rotateSite:right');await click('[data-tab="emptied"]');
  await capture('collapse-preview','emptied','sealed');
  await click('[data-tab="refuge"]');await capture('shelter-preview','refuge','sealed');
  assert.equal(await hash(),stateHash(s));
  for(const plan of ['refuge','emptied']){
    if(plan==='emptied'){
      s=deserialize(original);
      await page.locator('#upload').setInputFiles({name:'sealed.owb-save.json',mimeType:'application/json',buffer:Buffer.from(original)});
      await wait(h=>__OWB_3D__.hash()===h,stateHash(s));
      await click('[data-band="'+id+'"]');await act('stormVault');
      await click('[data-tab="emptied"]');
    }
    assert.ok(issue(s,await order('OpenVault',{plan})).ok);
    assert.equal(await hash(),stateHash(s));
    await capture(plan,plan,plan);
    assert.equal(await page.locator('.panel [data-cmd*=OpenVault]').count(),0);
    const saved=await page.evaluate(()=>__OWB_3D__.snapshot());
    const copy=deserialize(saved);
    assert.equal(stateHash(copy),stateHash(s));
    assert.ok(!issue(copy,{type:'OpenVault',bandId:id,targetRegionId:'bigbend',plan}).ok);
    report.results.push({plan,hash:stateHash(s),gear:s.bands.find(b=>b.id===id).gear});
    await act('locate');
    await wait(()=>__OWB_3D__.stats().models.sites.some(x=>x.id==='bigbend'&&x.close));
    assert.equal((await marker()).condition,plan);
    assertRenderer(await stats());
  }
  assert.deepEqual([...errors,...warnings,...requests],[]);
  report.pass=true;
}catch(err){
  console.error(err,errors,warnings,await page.evaluate(()=>__OWB_3D__.ui()));
  await page.screenshot({path:join(out,'failure.png')});process.exitCode=1;
}finally{
  await writeFile(join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
  await browser.close();await rm(tmp,{recursive:true,force:true});
}
