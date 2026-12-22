import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {parseArgs} from 'node:util';
import {performance} from 'node:perf_hooks';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {CORE,FACTIONS} from '../src/sim/canon_texas.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {tick,observeDay} from '../src/sim/tick.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {bandsOf} from '../src/sim/world.mjs';

const {values}=parseArgs({options:{
  seeds:{type:'string',default:'50'},days:{type:'string',default:'365'},
  first:{type:'string',default:'2077'},roster:{type:'string',default:'core'},out:{type:'string'},
  sample:{type:'boolean',default:false}
}});
const count=Number(values.seeds),days=Number(values.days),first=Number(values.first);
const pool=values.roster==='core'?CORE:values.roster==='all'?FACTIONS:[values.roster];
assert.ok(Number.isInteger(count)&&count>0);
assert.equal(days,365,'The annual benchmark covers every day in a campaign year.');
assert.ok(Number.isInteger(first)&&first>=0&&first+count<=4294967296);
assert.ok(pool.every(id=>FACTIONS.includes(id)));
const output=values.out||'artifacts/sim-sweep-'+count+(values.roster==='core'?'':'-'+values.roster)+'.json';
const round=n=>Math.round(n*1000)/1000;
const sum=arr=>arr.reduce((a,b)=>a+b,0);
const mean=arr=>round(sum(arr)/arr.length);
const tally=arr=>Object.fromEntries([...new Set(arr)].sort().map(key=>[key,arr.filter(x=>x===key).length]));
const stats=arr=>{
  const sorted=arr.slice().sort((a,b)=>a-b);
  return {min:round(sorted[0]),mean:mean(sorted),median:round(sorted[Math.floor((sorted.length-1)/2)]),
    p95:round(sorted[Math.ceil(sorted.length*.95)-1]),max:round(sorted.at(-1))};
};

function observe(seed,origin){
  const start=performance.now();
  const state=newGame(seed,origin);
  const f=state.factions[origin];
  let firstEnd=null,executed=0;
  for(let day=1;day<=days;day++){
    if(state.day!==day)throw Error('Clock diverged on day '+day+' of '+seed);
    playBot(state);
    const outcome=observeDay(state);
    executed++;
    if(outcome&&!firstEnd){
      // Freeze the exact state the player would see before any later turns.
      firstEnd=structuredClone({...state,result:outcome,day:outcome.day,crisis:null});
    }
  }
  const ms=performance.now()-start;
  assert.equal(executed,days);
  assert.ok(firstEnd?.result,'No terminal result for seed '+seed);
  const p=firstEnd.factions[origin],r=firstEnd.result;
  const sites=Object.values(firstEnd.regions).filter(a=>a.field).map(a=>a.field);
  const agreements=firstEnd.bands.filter(b=>b.lastPledge);
  const frontier={restored:sites.filter(x=>x.status==='restored').length,stripped:sites.filter(x=>x.status==='stripped').length,
    sponsored:sites.filter(x=>x.sponsor===origin).length,bySociety:tally(sites.map(x=>x.sponsor)),
    latestKept:agreements.filter(b=>b.lastPledge.kept).length,latestBroken:agreements.filter(b=>!b.lastPledge.kept).length};
  return {seed,origin,days:executed,ms:round(ms),winner:r.winner,victory:r.victory,cause:r.cause,verdictDay:r.day,
    frontier,stats:p.stats,ideas:p.ideas.filter(i=>i.unlocked).map(i=>i.id),research:p.ideas.filter(i=>i.researched).length,
    crises:firstEnd.history.map(h=>h.id),regions:p.seen.length,bands:bandsOf(firstEnd).length,
    dominionDay:state.dominion.day,dominionActive:state.dominion.active,dominionAttacks:state.dominion.attacks,
    verdictHash:stateHash(firstEnd),yearHash:stateHash(state),yearStats:f.stats};
}
// Resolve the same commands in a regular, stopping game. Interpose a portable
// save/load to check all four random streams across a real campaign boundary.
function verify(record){
  let s=newGame(record.seed,record.origin);
  let loaded=false;
  const reloadAt=Math.max(1,Math.min(42,record.verdictDay-1));
  for(let d=1;!s.result&&d<=days;d++){
    if(d===reloadAt){
      const before=stateHash(s);s=deserialize(serialize(s));assert.equal(stateHash(s),before);loaded=true;
    }
    playBot(s);assert.equal(tick(s),true);
  }
  assert.ok(loaded);
  assert.equal(stateHash(s),record.verdictHash,'Observer and ordinary save/reload diverged in seed '+record.seed);
  assert.equal(stateHash(deserialize(serialize(s))),record.verdictHash);
  assert.equal(tick(s),false);
}
// Exclude JIT startup with a fixed set of disjoint warm-up campaigns.
for(let i=0;i<CORE.length;i++)observe(0xead000+i,CORE[i]);
const runs=[];
for(let i=0;i<count;i++){
  const r=observe(first+i,pool[i%pool.length]);
  runs.push(r);
  if((i+1)%25===0)console.log('Observed',i+1,'of',count,'campaign years');
}
const wins=tally(runs.map(r=>r.winner)),outcomes=tally(runs.map(r=>r.cause));
const winnerShares=Object.fromEntries(Object.entries(wins).map(([k,n])=>[k,round(100*n/count)]));
const byOrigin=Object.fromEntries(pool.map(id=>{
  const list=runs.filter(r=>r.origin===id);
  return [id,{played:list.length,playerWins:list.filter(x=>x.victory).length,results:tally(list.map(x=>x.cause))}];
}));
const summary={wins,winnerShares,outcomes,playerWins:runs.filter(r=>r.victory).length,byOrigin,
  timingsMs:stats(runs.map(r=>r.ms)),verdictDays:stats(runs.map(r=>r.verdictDay)),
  customs:stats(runs.map(r=>r.stats.customs)),discoveries:stats(runs.map(r=>r.stats.ideas)),
  crises:stats(runs.map(r=>r.stats.crises)),researched:stats(runs.map(r=>r.research)),
  traded:stats(runs.map(r=>r.stats.trades)),battlesWon:stats(runs.map(r=>r.stats.victories)),
  frontierAtVerdict:Object.fromEntries(['restored','stripped','sponsored','latestKept','latestBroken'].map(k=>[k,stats(runs.map(r=>r.frontier[k]))])),
  sampledDays:sum(runs.map(r=>r.days))};
const checks={
  completed:runs.length===count&&runs.every(r=>r.days===365&&r.verdictDay<=365&&r.winner),
  speed:runs.every(r=>r.ms<300),customs:runs.every(r=>r.stats.customs>=2),
  ideas:runs.every(r=>r.stats.ideas>0&&r.ideas.length===r.stats.ideas),
  crises:runs.every(r=>r.stats.crises>0&&r.crises.length>0),
  balanced:Math.max(...Object.values(wins))*2<=count,
  dominionWindow:runs.every(r=>r.dominionDay>=90&&r.dominionDay<=150),
  normalReplay:false
};
if(!values.sample){
  for(const record of runs)verify(record);
  checks.normalReplay=true;
}
const pass=Object.values(checks).every(Boolean);
const report={pass,checks,engine:process.version,seeds:count,days,first,roster:pool,
  method:'One complete observation per seed. The same daily phases continue through day 365. Wins and progression are scored at the first normal verdict. Each ordinary game is separately replayed across a portable save boundary.',
  timing:'Milliseconds per 365-day observation including creation, player and rival decisions, all phases and a copy of the first ending. Five JIT warmups. Serialization, replay, checksums and output measured separately from the simulation.',
  summary,runs};
console.log(JSON.stringify({pass,checks,...summary}));
await mkdir('artifacts',{recursive:true});
await writeFile(output,JSON.stringify(report,null,2)+'\n');
if(!values.sample&&!pass)process.exitCode=1;
