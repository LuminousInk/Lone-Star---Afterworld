// These trials use Chromium's file chooser. Compare every choice against
// an independent simulation and check that alternative decisions diverge.
import {inventory} from '../src/sim/constants.mjs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {openBrowser} from './browser.mjs';
import {controls} from './pilot.mjs';
import {assertRenderer} from './measure.mjs';
const root='.work/councils/';
const manifest=JSON.parse(await readFile(root+'manifest.json'));
const sha=data=>createHash('sha256').update(data).digest('hex');
const file=root+'play/owb-texas-3d.html';
assert.equal(sha(await readFile(file)),manifest.game);
const {browser,page,errors,warnings,requests}=await openBrowser(file);
const report={game:manifest.game,sha256:manifest.game,browser:browser.version(),errors,warnings,requests,trials:[]};
const {check,act,order,click,stats,wait,hash,next,picture}=controls(page,root,report);
const files=manifest.saves;
try{
  for(let n=0;n<files.length;n++){
   const info=files[n], path=resolve(root+'saves',info.file),raw=await readFile(path);
   assert.equal(sha(raw),info.sha256);
   for(const branch of info.council?[0,1]:[null]){
     const s=deserialize(raw.toString());
     assert.equal(stateHash(s),info.hash);
     await page.getByRole('button',{name:'Load campaign'}).click();
     const opener=page.waitForEvent('filechooser');
     await page.getByRole('button',{name:'Import file'}).click();
     const picker=await opener;await picker.setFiles(path);
     await wait(h=>__OWB_3D__.hash()===h, info.hash);
     await wait(()=>__OWB_3D__.stats().frames>1);
     await check(info.file+' imported');
     assertRenderer(await stats());
     const trial={file:info.file,imported:await hash(),branch};
     assert.equal(trial.imported,info.hash);
     if(branch!==null){
       assert.equal(s.crisis.title,info.council);
       const cmd=await order('CrisisChoice',{choice:branch});assert.ok(issue(s,cmd).ok);
       assert.equal(await hash(),stateHash(s));assert.equal(s.crisis,null);
       if(n>=6&&branch===1){
         await act('goals');await check(info.file+' payment terms');
         const text=await page.locator('#overlay').innerText();
         const shale=s.player==='shale';
         trial.due=s.dominion.next;
         assert.ok(text.includes('20 caps are due to '+(shale?'Texan Brotherhood':"Shale's Army")+' on day '+trial.due));
         const action=await page.locator('#overlay [data-cmd]').allInnerTexts();
         trial.resist=shale?'Stop paying Rusk':'Renounce tribute';
         assert.ok(action.some(label=>label.toLowerCase().includes(trial.resist.toLowerCase())));
         await act('close');
         assert.equal(await hash(),stateHash(s));
       }
     }else if(n===0){
       trial.cache={before:await page.evaluate(()=>__OWB_3D__.state().regions.waco.cache)};
       assert.deepEqual(trial.cache.before,s.regions.waco.cache);
       await click('[data-band="tex_bos-2"]');await page.keyboard.press('f');await page.keyboard.press('v');
       await wait(()=>{const v=__OWB_3D__.stats();return v.camera.distance<.617&&v.pixelRatio>=1});
       const st=assertRenderer(await stats());assert.equal(st.models.vehicles[0].load,'water');
       await picture('01-convoy');await page.keyboard.press('v');
     }else if(n===4){
       await click('[data-band="tex_bos-1"]');await act('attack');await check('Houston war council');
       const cmd=await order('Attack',{targetRegionId:'houston'});assert.ok(issue(s,cmd).ok);
       assert.equal(await hash(),stateHash(s));
     }
     await next();assert.ok(tick(s));trial.after=await hash();assert.equal(trial.after,stateHash(s));
     if(n===0){
       await next();assert.ok(tick(s));trial.offers=await hash();assert.equal(trial.offers,stateHash(s));
       trial.cache.after=await page.evaluate(()=>__OWB_3D__.state().regions.waco.cache);
       assert.deepEqual(trial.cache.after,s.regions.waco.cache);
       assert.deepEqual(trial.cache.after,inventory([1.3,34,56,34]));
       await click('[data-inspect="tex_bos-1"]');await check('Iron Spur customs');
       assert.equal(await page.locator('.custom-choices button').count(),3);
       await act('close');
     }
     if(n===4)assert.ok(s.battles[0].won);
     if(n===5){
      assert.equal(trial.after,'65b7fd9bb89318e6');await wait(()=>__OWB_3D__.stats().eden===4);
      await page.keyboard.press('f');await page.keyboard.press('v');
      await wait(()=>{const v=__OWB_3D__.stats();return v.camera.distance<.15&&v.pixelRatio>=1});await picture('06-paradise');
      await page.keyboard.press('v');
     }
     await check(info.file+' next day');report.trials.push(trial);console.log(n+1,branch,trial.after,s.crisis?.id||'');
     if(s.crisis)await order('CrisisChoice',{choice:0});
     await act('settings');await act('menu');
   }
  }
  assert.equal(report.trials.length,13);
  for(const list of [errors,warnings,requests])assert.deepEqual(list,[]);
  for(const save of files){
    const runs=report.trials.filter(r=>r.file===save.file);
    assert.equal(new Set(runs.map(r=>r.after)).size,save.council?2:1);
  }
  const out=process.argv[2]||'artifacts/phases/p7/';
  await mkdir(out,{recursive:true});
  const text=JSON.stringify(report,null,2)+'\n';
  await writeFile(root+'verified.json',text);
  await writeFile(out+'examples.json',text);
  console.log(report.screens.length,'screens verified');
}finally{await browser.close()}
