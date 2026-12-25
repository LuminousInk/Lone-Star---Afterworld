// Independent read-only checks suitable for a fresh clone or extracted source
// archive. Uses only Node.js standard modules and the pure simulation.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stateHash} from '../src/sim/hash.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {EDEN_STAGES} from '../src/sim/origins.mjs';
import {FACTIONS,ORIGINS} from '../src/sim/canon_texas.mjs';
import {checkArt,checkExamples} from './check-art.mjs';
import {checkInterface} from './check-interface.mjs';
import {checkCampaign} from './check-campaign.mjs';
import {checkFieldplay} from './check-fieldplay.mjs';
import {checkAdvisors} from './check-advisors.mjs';
import {checkRegister} from './register/check.mjs';
import {checkPromises} from './promises.mjs';
import {checkGame} from './check-game.mjs';
import {checkPreviousSaves} from './check-previous-saves.mjs';

const report=await checkGame();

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
await checkPreviousSaves(report.sha256);
await checkRegister(report.sha256);
await checkPromises(report.sha256);
