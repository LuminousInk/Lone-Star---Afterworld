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
import {checkEmbedded} from './check-art.mjs';
import {showdown} from '../src/ui/endgame.mjs';
import {checkPressure} from './check-campaign.mjs';
import {checkTerminal} from './terminal/verify.mjs';
import {checkAtlas} from './opening/check-atlas.mjs';
import {auditOpening} from './opening/audit.mjs';
import {pathToFileURL} from 'node:url';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export async function checkGame(file='dist/owb-texas-3d.html'){
  const evidence='artifacts/gate3/';
  const report=JSON.parse(await readFile(evidence+'report.json','utf8'));
  const payload=await readFile(file);
  assert.equal(report.pass,true);
  assert.equal(payload.length,report.bytes,'Wrong file size. Download the complete HTML using Download raw file.');
  assert.equal(hash(payload),report.sha256,'This file differs from the tested release.');
  console.log('Verified',payload.length,'bytes with SHA-256',report.sha256);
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

  await checkTerminal(report.sha256);
  await auditOpening(report.sha256);
  await checkAtlas(report.sha256);
  return report;
}

// Read an optional downloaded copy as inert bytes. The replay uses only the
// checked-out engine, never code from the file chosen on the command line.
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.ok(process.argv.length<=3,'Usage: node scripts/check-game.mjs [downloaded.html]');
  await checkGame(process.argv[2]);
}
