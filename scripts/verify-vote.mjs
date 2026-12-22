// Touch-only walkthrough from the shipping file. Check projected deltas,
// cancellation, approval, cooldown and a five-rifle equipment round trip.
import assert from 'node:assert/strict';
import {mkdtemp,copyFile,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openBrowser,nonblank} from './browser.mjs';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {issue} from '../src/sim/commands.mjs';
import {stateHash} from '../src/sim/hash.mjs';
const [out='.work/vote',src='dist/owb-texas-3d.html']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'texas-council-')),file=join(dir,'texas.html');
await mkdir(out,{recursive:true});await copyFile(src,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file,{view:{width:390,height:844},touch:true});
const report={sha256:createHash('sha256').update(await readFile(file)).digest('hex'),errors,warnings,requests};
const s=newGame(2077,'tex_bos'),first=bandsOf(s)[0],loc=q=>page.locator(q).first();
const act=id=>loc('[data-do="'+id+'"]:visible').tap();
const close=()=>loc('#overlay [data-do="close"]:visible').tap();
const press=selector=>page.locator(selector+':visible').tap();
const hash=async()=>{
  const result=await page.evaluate(()=>__OWB_3D__.hash());
  assert.equal(result,stateHash(s));return result;
};
async function capture(id){
  await page.evaluate(()=>document.fonts.ready);
  await page.locator('#toasts.show').waitFor({state:'hidden',timeout:15000});
  const shot=join(out,id+'.png');
  await page.screenshot({path:shot,animations:'disabled'});await nonblank(shot);
}
page.setDefaultTimeout(120000);
try{
  await act('begin');await act('dismiss');
  await page.waitForFunction(()=>__OWB_3D__.stats()?.frames>=1);
  await act('tray:nav');await act('laws');
  report.entry=await hash();
  await press('.law-pick[data-tab="1"]');
  await capture('governance');
  await act('consider:1:1');
  assert.equal(await hash(),report.entry);
  const read=()=>page.locator('[data-affected]').evaluateAll(rows=>rows.map(row=>({
    id:row.dataset.affected,values:[...row.querySelectorAll('td')].map(td=>Math.round(10*Number(td.textContent)))
  })));
  report.voters=await read();
  await capture('effects');await close();
  assert.equal(await hash(),report.entry);
  assert.equal(await page.evaluate(()=>__OWB_3D__.ui().tab),'1');
  await act('consider:1:1');
  const prev=bandsOf(s).map(b=>({...b.needs}));
  assert.ok(issue(s,{type:'Law',slot:1,choice:1}).ok);
  const effects=bandsOf(s).map((b,i)=>({id:b.id,values:['trust','standing'].map(k=>b.needs[k]-prev[i][k])}));
  assert.deepEqual(report.voters,effects);
  await press('.ballot [data-cmd]');
  report.enacted=await hash();
  assert.notEqual(report.entry,report.enacted);
  await act('consider:1:0');
  assert.equal(await loc('.ballot [data-cmd]').isDisabled(),true);
  assert.match(await loc('.vote-window').textContent(),/day 6/);
  await close();await close();
  await act('tray:nav');await act('equipment');
  assert.equal(await page.locator('.gear-row button').count(),14);
  assert.equal(await loc('[data-do="lot:1"]').getAttribute('aria-pressed'),'true');
  await act('lot:5');assert.equal(await hash(),report.enacted);
  await capture('equipment');
  for(const amount of [5,-5]){
    const cmd={type:'Equip',item:'scrapRifles',bandId:first.id,amount};
    assert.ok(issue(s,cmd).ok);
    const label=amount>0?'Give band 5 Scrap Rifles':'Return to stock · 5 Scrap Rifles';
    await page.getByRole('button',{name:label,exact:true}).tap();
    const result=await hash();
    if(amount>0)report.equipped=result;else report.returned=result;
  }
  assert.equal(report.returned,report.enacted);
  assert.notEqual(report.equipped,report.enacted);
  const stats=await page.evaluate(()=>__OWB_3D__.stats());
  assert.ok(stats.webgl2&&stats.programsOK&&!stats.glError);
  assert.deepEqual([...errors,...warnings,...requests],[]);
  report.pass=true;
  console.log(report);
}finally{
  await writeFile(join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
  await browser.close();await rm(dir,{recursive:true,force:true});
}
