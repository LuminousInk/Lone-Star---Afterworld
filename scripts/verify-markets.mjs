// Walk a survey frontier, finance a charter from surplus and send a
// delegation back through the ordinary controls of the shipped file.
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,copyFile,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openBrowser,nonblank} from './browser.mjs';
import {inspectViewport,assertViewport} from './measure.mjs';
import {charterCost} from '../src/sim/markets.mjs';
import {deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {capital} from '../src/sim/world.mjs';
const [out='.work/markets',html='dist/owb-texas-3d.html']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'texas-market-')),file=join(dir,'texas.html');
await mkdir(out,{recursive:true});await copyFile(html,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file);
const report={engine:browser.version(),errors,warnings,requests,frames:[]};
page.setDefaultTimeout(120000);
const read=()=>page.evaluate(()=>__OWB_3D__.state());
const digest=()=>page.evaluate(()=>__OWB_3D__.hash());
const button=k=>'[data-do="'+k+'"]';
const pick=async k=>{
  const el=page.locator('#overlay '+button(k));
  assert.equal(await el.count(),1,'Missing action '+k);await el.click();
};
async function node(){
  await page.locator('#main [data-do="tray:nav"]').click();
  await page.locator('#campaign-menu [data-do="goals"]').click();
  await pick('node:austin');
}
async function shot(name){
  await page.waitForFunction(()=>document.querySelector('.panel')&&getComputedStyle(document.querySelector('.panel')).opacity==='1');
  const check=assertViewport(await page.evaluate(inspectViewport),name);
  const image=join(out,name+'.png');
  await page.screenshot({path:image});
  const s=await read();
  report.frames.push({name,day:s.day,hash:await digest(),...await nonblank(image),problems:check.problems});
  console.log(name,s.day);
}
async function finish(id){
  // Only the game's Next day and council response buttons advance the campaign.
  return page.evaluate(id=>{
    const g=__OWB_3D__,picks=[];
    const click=q=>{
      const el=document.querySelector(q);
      if(!el||el.disabled)throw Error('Blocked control '+q+' at day '+g.state().day);
      el.click();
    };
    for(let n=0;n<=48;n++){
      const s=g.state(),b=s.bands.find(x=>x.id===id);
      if(s.crisis){
        picks.push(s.crisis.id);
        // Siding with Keats grants 25 Austin reputation immediately, so
        // hear Crusher here to exercise an actual trade before signing.
        if(s.crisis.id==='crusher')document.querySelectorAll('.crisis-choice')[1].click();
        else click('#overlay .crisis-choice:not([disabled])');
      }else if(b.order.type==='Idle'&&!s.factions[s.player].research)return picks;
      else click('#main [data-do=day]');
    }
    throw Error('Order did not finish.');
  },id);
}
try{
  await page.locator('#main [data-do=begin]').click();
  // The title shows its pressed state for two frames before mounting the brief.
  await page.waitForFunction(()=>__OWB_3D__.ui().modal==='briefing');
  await pick('dismiss');
  for(const [i,target] of ['waco','austin'].entries()){
    const h=await digest();
    await node();
    if(!i)await shot('survey');
    await pick('plan:route');
    assert.equal(await page.locator('#overlay [data-field=dest]').inputValue(),target);
    assert.equal(await digest(),h);
    await page.locator('#overlay [data-cmd*=Move].primary').click();
    await finish('tex_bos-1');
    const s=await read();
    assert.equal(s.bands[0].regionId,target);
    assert.deepEqual(s.factions.tex_bos.seen,['dallas','waco','austin'].slice(0,i+2));
  }
  await node();
  await page.locator('#overlay [data-field=band]').selectOption('tex_bos-2');
  assert.equal((await read()).history.find(x=>x.id==='crusher')?.choice,1);
  await shot('trade');
  await pick('plan:convoy');
  const proposal=await page.locator('#overlay .primary[data-cmd*=Convoy]').getAttribute('data-cmd');
  const c=report.freight=JSON.parse(proposal);
  assert.equal(c.item,'water');assert.equal(c.amount,25);assert.equal(c.targetRegionId,'austin');
  const stock=capital(await read()).stock.water;
  await page.locator('#overlay .primary[data-cmd*=Convoy]').click();
  assert.equal(capital(await read()).stock.water,stock-250);
  await node();await pick('plan:ideas');
  await page.locator('.ideas-panel [data-cmd*=Research].primary').click();
  assert.equal((await read()).factions.tex_bos.research.id,'convoys');
  await page.keyboard.press('Escape');
  // If the research dialog returns to the node or objectives, dismiss those too.
  for(let i=0;i<3&&await page.locator('.panel').count();i++)await page.keyboard.press('Escape');
  report.crises=await finish('tex_bos-2');
  const before=await read(),f=before.factions.tex_bos;
  assert.ok(f.relations.austin>=25);assert.equal(f.stats.trades,1);
  assert.equal(before.bands[1].regionId,'dallas');assert.equal(before.bands[0].regionId,'austin');
  await node();await page.locator('#overlay [data-field=band]').selectOption('tex_bos-1');
  await shot('delegation');
  report.fee=charterCost(f,'austin');
  await page.locator('.trade-plan [data-cmd*=Charter]').click();
  const now=await read();
  assert.equal(now.factions.tex_bos.charters.austin,'austin');
  assert.equal(capital(before).stock.caps-capital(now).stock.caps,report.fee);
  await page.locator('.trade-plan .button-row [data-do=close]').click();
  await shot('signed');
  const s=deserialize(await page.evaluate(()=>__OWB_3D__.snapshot()));
  report.hash=stateHash(s);assert.equal(report.hash,await digest());
  const stats=await page.evaluate(()=>__OWB_3D__.stats());
  assert.ok(stats.webgl2&&stats.programsOK&&!stats.glError);
  assert.deepEqual([...errors,...warnings,...requests],[]);
  report.pass=true;
}catch(error){
  console.error(error,errors,warnings,await page.evaluate(()=>__OWB_3D__.ui()));
  await page.screenshot({path:join(out,'failure.png')});process.exitCode=1;
}finally{
  await writeFile(join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
  await browser.close();await rm(dir,{recursive:true,force:true});
}
