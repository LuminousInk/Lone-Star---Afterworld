// Replay the unmodified early Dallas campaign in Node, then open its
// portable save in an isolated copy of the single-file release.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,copyFile,readFile,rm,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
import {openBrowser,nonblank} from './browser.mjs';
import {inspectViewport,assertViewport,assertRenderer} from './measure.mjs';
import {NEEDS,fmt} from '../src/sim/constants.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {bandsOf,capital} from '../src/sim/world.mjs';
import {motivationTerms,reportedRaid,needWeights} from '../src/sim/bands.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';

export async function checkNeeds(page,s,picture){
  const [,b]=bandsOf(s);
  const w=needWeights(s,b),m=motivationTerms(b,w);
  assert.equal(b.regionId,'austin');assert.equal(b.inCombat,0);
  assert.equal(reportedRaid(s,b),'houston');
  assert.equal(s.weather.type,'Drought');
  assert.equal(w.security,2);assert.equal(w.hydration,4);
  const h=stateHash(s);
  const q=sel=>page.locator('#overlay '+sel);
  await page.locator('#main [data-inspect="'+b.id+'"]').click();
  await q('[data-do="need:security"]').click();
  assert.equal(await q('.need-pick').count(),NEEDS.length);
  assert.match(await q('.need-detail').innerText(),/Houston/);
  await picture('austin-raid');
  await q('[data-do="advice:equipment"]').click();
  assert.equal(await page.evaluate(()=>__OWB_3D__.ui().modal),'equipment');
  await page.keyboard.press('Escape');
  assert.equal(await q('.need-pick[aria-pressed=true]').getAttribute('data-tab'),'security');
  const expected=[m.mean,m.health,m.trust,m.loyalty,m.target,m.step].map(n=>Number(fmt(n)));
  for(const k of NEEDS){
    await q('[data-tab="'+k+'"]').click();
    assert.equal(await q('.pressure-name small').innerText(),'Weight '+w[k]+' of '+m.total);
    assert.equal(await q('.need-pick[aria-pressed=true] b').innerText(),fmt(b.needs[k]));
    assert.deepEqual((await q('.outlook-math b').allTextContents()).map(Number),expected);
    assert.equal(await page.evaluate(()=>__OWB_3D__.hash()),h);
    if(k==='hydration'){
      assert.match(await q('.need-detail').innerText(),/Drought/);
      await picture('drought-hydration');
    }
  }
  return {id:b.id,day:s.day,site:b.regionId,alert:reportedRaid(s,b),weather:s.weather.type,
    weights:w,terms:m,hash:h};
}

async function main(){
  const [out='.work/conditions',html='dist/owb-texas-3d.html']=process.argv.slice(2);
  const game=JSON.parse(await readFile('artifacts/gate3/report.json','utf8'));
  const s=newGame(2077,'tex_bos');
  for(const {day,...cmd} of game.commands){
    if(day>21||cmd.type==='Charter')break;
    while(s.day<day)assert.ok(tick(s),'Unexpected pause before day '+day);
    const result=issue(s,cmd);assert.ok(result.ok,result.reason);
  }
  const dir=await mkdtemp(join(tmpdir(),'texas-pressure-')),file=join(dir,'texas.html');
  await mkdir(out,{recursive:true});await copyFile(html,file);
  const {page,browser,errors,warnings,requests}=await openBrowser(file);
  const report={engine:browser.version(),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),
    errors,warnings,requests,frames:[]};
  page.setDefaultTimeout(120000);
  const shot=async name=>{
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.panel')).opacity==='1');
    const check=assertViewport(await page.evaluate(inspectViewport),name);
    const path=join(out,name+'.png');
    await page.screenshot({path,animations:'disabled'});
    report.frames.push({name,...await nonblank(path),problems:check.problems});
    console.log(name,s.day);
  };
  try{
    await page.locator('#upload').setInputFiles({name:'austin.owb-save.json',mimeType:'application/json',buffer:Buffer.from(serialize(s))});
    await page.waitForFunction(h=>__OWB_3D__.hash()===h&&__OWB_3D__.stats().frames>=2,stateHash(s));
    report.pressure=await checkNeeds(page,s,shot);
    const bandId=report.pressure.id;
    await page.locator('.need-pick[data-tab="standing"]').click();
    const before=capital(s).stock.caps;
    await page.locator('.need-detail [data-cmd*=Gift]').click();
    assert.ok(issue(s,{type:'Gift',bandId}).ok);
    assert.equal(before-capital(s).stock.caps,100);
    assert.equal(await page.evaluate(()=>__OWB_3D__.hash()),stateHash(s));
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>__OWB_3D__.ui().modal),'band');
    await page.locator('.panel [data-cmd*=Coerce]').click();
    assert.ok(issue(s,{type:'Coerce',bandId}).ok);
    await page.locator('.panel [data-do="need:trust"]').click();
    assert.equal(await page.locator('.need-pick[aria-pressed=true] small').innerText(),'×4');
    assert.match(await page.locator('.condition-panel .mood-label').innerText(),/Dominated/i);
    await shot('trust-under-coercion');
    await page.locator('.need-detail [data-cmd*=Coerce]').click();
    assert.ok(issue(s,{type:'Coerce',bandId}).ok);
    assert.equal(await page.locator('.need-pick[aria-pressed=true] small').innerText(),'×2');
    const copy=deserialize(await page.evaluate(()=>__OWB_3D__.snapshot()));
    report.hash=stateHash(copy);assert.equal(report.hash,stateHash(s));
    assertRenderer(await page.evaluate(()=>__OWB_3D__.stats()));
    assert.deepEqual([...errors,...warnings,...requests],[]);
    report.pass=true;
  }catch(error){
    console.error(error,errors,warnings,await page.evaluate(()=>__OWB_3D__.ui()));
    await page.screenshot({path:join(out,'failure.png')});process.exitCode=1;
  }finally{
    await writeFile(join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
    await browser.close();await rm(dir,{recursive:true,force:true});
  }
}
if(import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await main();
