// Independent read-only checks suitable for a fresh clone or extracted source
// archive. Uses only Node.js standard modules and the pure simulation.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {stateHash} from '../src/sim/hash.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick,observeDay} from '../src/sim/tick.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {EDEN_STAGES} from '../src/sim/origins.mjs';
import {FACTIONS,ORIGINS} from '../src/sim/canon_texas.mjs';
import {checkArt,checkExamples,checkEmbedded} from './check-art.mjs';
import {showdown} from '../src/ui/endgame.mjs';
import {checkInterface} from './check-interface.mjs';
import {checkCampaign,checkPressure} from './check-campaign.mjs';
import {checkFieldplay} from './check-fieldplay.mjs';
import {checkAdvisors} from './check-advisors.mjs';
import {checkRegister} from './register/check.mjs';
import {checkTerminal} from './terminal/verify.mjs';
import {checkAtlas} from './opening/check-atlas.mjs';
import {auditOpening} from './opening/audit.mjs';
import {checkPromises} from './promises.mjs';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const evidence='artifacts/gate3/';
const report=JSON.parse(await readFile(evidence+'report.json','utf8'));
const payload=await readFile('dist/owb-texas-3d.html');
assert.equal(report.pass,true);
assert.equal(report.sha256,hash(payload));
assert.equal(report.bytes,payload.length);
await checkEmbedded(payload);
assert.equal(report.transport,'file:');
assert.equal(report.offline,true);
assert.deepEqual(report.files,['owb-texas-3d.html']);
assert.equal(report.required.length,6);
for(const name of report.required)assert.ok(report.pictures[name.replace(/\.png$/,'')]);
for(const [name,info] of Object.entries(report.pictures)){
  const image=await readFile(evidence+name+'.png');
  assert.equal(hash(image),info.sha256,name);
  assert.equal(image.toString('hex',0,8),'89504e470d0a1a0a');
  assert.equal(image.readUInt32BE(16),1366);assert.equal(image.readUInt32BE(20),768);
  assert.ok(info.colors>500);
}
for(const run of [report,report.storage]){
  assert.deepEqual(run.errors,[]);assert.deepEqual(run.warnings,[]);assert.deepEqual(run.requests,[]);
  assert.ok(run.screens.length);
  for(const screen of run.screens){
    assert.deepEqual(screen.document,[1366,768]);
    assert.ok(screen.minContrast>=4.5);
  }
}
for(const gl of [...report.gl,report.turntable,report.figure]){
  assert.ok(gl.webgl2&&gl.programsOK&&gl.triangles>10000);assert.equal(gl.glError,0);
}
const manual=report.reload;
assert.ok([manual.restored,manual.manual,manual.file].every(h=>h===manual.before));
assert.equal(new Set(Object.values(report.storage.hashes)).size,1);
assert.ok(report.storage.rejectedDamagedSave);
console.log('Bundle and',Object.keys(report.pictures).length,'PNG checksums match.');

// Replay every UI command and compare at every clock stop, including the
// verdict at the end of day 50, which does not increment the date.
let s=newGame(2077,'tex_bos'),i=0,storm=false;
for(const {label,day,hash:expected} of report.checks){
  if(label==='clock'){
    do{assert.ok(tick(s))}while(s.day<day);
  }else if(label==='restored'){
    s=deserialize(serialize(s));assert.equal(stateHash(s),manual.before);
  }else if(label!=='begin'){
    const {day:sent,...cmd}=report.commands[i++];
    assert.equal(cmd.type,label);assert.equal(sent,day);assert.ok(issue(s,cmd).ok);
  }
  assert.equal(s.day,day);assert.equal(stateHash(s),expected,'Day '+day+' '+label);
  if(expected===report.pressure.hash){checkPressure(s,report.pressure,'Rad-storm');storm=true}
}
assert.ok(storm,'Storm hash absent from the Dallas replay');
assert.equal(i,report.commands.length);assert.equal(stateHash(s),report.dallas.hash);
assert.ok(s.result.victory&&s.result.cause==='republic'&&s.factions.tex_bos.unionDays===30);
assert.equal(report.checkpoints.length,6);
for(const entry of report.checkpoints){
  const x=newGame(entry.seed,entry.origin);
  while(x.day<entry.day){playBot(x);assert.ok(tick(x))}
  if(!entry.crisis)playBot(x);
  assert.equal(stateHash(x),entry.hash);
  for(const {cmd,hash:expected} of entry.commands){
    assert.ok(issue(x,cmd).ok);assert.equal(stateHash(x),expected);
  }
  if(entry.crisis==='coalition')assert.equal(entry.target,showdown(x).seat);
  if(entry.outcome){
    assert.ok(tick(x));assert.equal(stateHash(x),entry.outcome.hash);
    if(x.result.cause==='dominion')assert.equal(entry.caption,showdown(x).victory);
  }
}
console.log('Replayed',i,'orders,',report.checks.length,'Dallas checkpoints and',report.checkpoints.length,'late-game imports.');

// Recreate the annual trajectories without overwriting any timing evidence.
const sweep=JSON.parse(await readFile('artifacts/sim-sweep-50.json','utf8'));
assert.ok(sweep.pass&&Object.values(sweep.checks).every(Boolean));
assert.equal(sweep.runs.length,50);
assert.equal(new Set(sweep.runs.map(r=>r.seed)).size,50);
// A second, isolated annual benchmark of the release must reproduce P6
// even when timing varies. Neither run shares a process with the browser.
const annual=JSON.parse(await readFile('artifacts/phases/p7/annual.json','utf8'));
assert.ok(annual.pass&&Object.values(annual.checks).every(Boolean));
assert.equal(annual.runs.length,sweep.runs.length);
for(const [index,row] of annual.runs.entries()){
  const {ms,...simulated}=row;
  const {ms:originalTime,...expected}=sweep.runs[index];
  assert.ok(ms<300&&originalTime<300);
  assert.deepEqual(simulated,expected,'Annual observation '+row.seed);
}
// Preserve slower measurements alongside the isolated run. The wall clock
// can vary on a shared runner, but the simulated decisions must not.
const samples=JSON.parse(await readFile('artifacts/phases/p7/timing-samples.json','utf8'));
const expectedRows=hash(JSON.stringify(annual.runs.map(({ms,...r})=>r)));
assert.deepEqual(samples.seeds,annual.runs.map(r=>r.seed));
for(const sample of samples.samples){
  assert.equal(sample.simulationSha256,expectedRows);
  assert.equal(sample.ms.length,samples.seeds.length);
  assert.ok(sample.ms.every(x=>Number.isFinite(x)&&x>0));
  assert.equal(sample.outsideBudget,sample.ms.filter(ms=>ms>=300).length);
}
assert.deepEqual(samples.samples.at(-1).ms,annual.runs.map(r=>r.ms));
let days=0;
for(const run of sweep.runs){
  assert.ok(run.ms<300&&run.stats.customs>=2&&run.stats.ideas&&run.stats.crises);
  const x=newGame(run.seed,run.origin);
  let first=null;
  for(let day=1;day<=365;day++){
    assert.equal(x.day,day);
    playBot(x);const result=observeDay(x);days++;
    if(result&&!first){
      first=result;
      assert.equal(stateHash({...x,result,day,crisis:null}),run.verdictHash);
      assert.equal(result.winner,run.winner);
    }
  }
  assert.ok(first);
  assert.equal(stateHash(x),run.yearHash,'Annual mismatch '+run.seed);
}
assert.ok(sweep.roster.every(id=>sweep.runs.filter(r=>r.winner===id).length<=25));
console.log('Replayed',days,'days and all first-verdict and year-end hashes.');

// Each selectable opening must reach the corresponding first council and
// preserve its chosen policy. Eden also has an independent restoration route.
async function supplement(name){
  const data=JSON.parse(await readFile('artifacts/phases/p7/'+name+'.json','utf8'));
  assert.equal(data.sha256,report.sha256,'Release changed since '+name+' verification');
  return data;
}
const origins=await supplement('origins'),eden=await supplement('eden'),portable=await supplement('portable');
for(const r of [origins,eden])assert.deepEqual([...r.errors,...r.warnings,...r.requests],[]);
assert.equal(origins.selections.length,39);
assert.deepEqual(origins.titles,FACTIONS);
assert.deepEqual(new Set(origins.selections.map(p=>p.id)),new Set(FACTIONS));
assert.ok(origins.minContrast>=4.5);
assert.ok(origins.bird.model.startsWith('feast/')&&origins.bird.triangles>50000);
for(const scene of [origins.renderer,eden.renderer,origins.bird,...origins.figures]){
  assert.ok(scene.webgl2&&scene.programsOK&&!scene.glError);
}
for(const pick of origins.selections){
  assert.equal(pick.home,ORIGINS[pick.id].home);
  const x=newGame(2077,pick.id);
  while(x.day<=6&&!x.crisis)assert.ok(tick(x));
  assert.equal(x.crisis.id,pick.decision);
  assert.ok(issue(x,{type:'CrisisChoice',choice:pick.index}).ok);
  assert.equal(stateHash(x),pick.hash);
  assert.equal(x.factions[pick.id].legacy,pick.legacy);
}
const vault=newGame(eden.seed,'eden');
assert.equal(eden.origin,'eden');
assert.deepEqual(eden.stages.map(stage=>stage.day),[1,3,4,6,39]);
assert.deepEqual(eden.stages.map(stage=>stage.name),EDEN_STAGES);
let stage=0,order=0;
for(let day=1;day<=39;day++){
  // The browser recorded each discovery on arrival, before any orders that day.
  if(day>1)assert.ok(tick(vault));
  assert.equal(vault.day,day);
  if(eden.stages[stage]?.day===day){
    const record=eden.stages[stage];
    assert.equal(record.index,stage++);
    assert.deepEqual(record.seen,vault.factions.eden.seen);
    assert.equal(stateHash(vault),record.hash);
    assert.equal(stateHash(deserialize(serialize(vault))),record.hash);
  }
  assert.equal(vault.factions.eden.eden,stage-1);
  while(eden.commands[order]?.day===day){
    const {day:issued,...cmd}=eden.commands[order++];
    assert.ok(issue(vault,cmd).ok,'Invalid Eden order on day '+issued);
  }
}
assert.equal(stage,5);
assert.equal(order,eden.commands.length);
assert.equal(stateHash(vault),eden.stages.at(-1).hash);
assert.ok(portable.pass&&portable.restores>portable.days&&portable.crises&&portable.travel);
assert.deepEqual(portable.verdicts.map(r=>r.id),origins.titles);
for(const record of portable.verdicts){
  const x=newGame(record.seed,record.id);
  while(!x.result&&x.day<=365){playBot(x);assert.ok(tick(x))}
  assert.equal(stateHash(x),record.hash);
}
console.log('Confirmed all 39 opening decisions, all five Eden stages and the 39 portable-save verdicts.');

await checkArt(report,origins,eden);
await checkExamples(report,eden);
await checkCampaign(report);
await checkInterface(report.sha256);
await checkFieldplay(report.sha256);
await checkAdvisors(report.sha256);
await checkRegister(report.sha256);
await checkPromises(report.sha256);
await checkTerminal(report.sha256);
await auditOpening(report.sha256);
await checkAtlas(report.sha256);
