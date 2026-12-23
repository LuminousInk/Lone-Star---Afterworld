// Paired counterfactuals. The bot gets the same seed and nation in each run.
// Vary contacts deterministically without spending any simulation RNG draws.
import assert from 'node:assert/strict';
import {writeFile,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {tick,observeDay} from '../src/sim/tick.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {OFFICES,LEGENDS,legendIds,rank,contactReady} from '../src/sim/legends.mjs';
import {validAdvisors} from '../src/sim/advisors.mjs';

const [out='artifacts/frontier/advisors-sweep.json',size='50']=process.argv.slice(2);
const seats=Object.keys(OFFICES).map(post=>legendIds.filter(k=>LEGENDS[k].post===post));
const recruiting=(s,i)=>{
  if(!s.factions[s.player].alive)return;
  for(const [j,pool] of seats.entries()){
    const id=pool[(i+2*j)%pool.length],seat=s.advisors?.posts[LEGENDS[id].post];
    const tryOrder=(task,more={})=>{
      const c={type:'Advisor',advisor:id,task,...more};
      if(explain(s,c))return false;
      assert(issue(s,c).ok);
      return true;
    };
    if(!s.advisors?.roster[id]){
      if(!contactReady(s,id))continue;
      const terms=(i+j)%3?'oath':'paid';
      if(!tryOrder('hire',{terms}))continue;
    }
    const r=s.advisors.roster[id];
    if(r.terms==='broken'&&!tryOrder('settle'))continue;
    if(!seat?.id)tryOrder('appoint');
    if(rank(r)&&!r.taught)for(const b of bandsOf(s)){
      if(tryOrder('teach',{bandId:b.id}))break;
    }
  }
};
const readback=s=>{
  const before=stateHash(s),copy=deserialize(serialize(s));
  assert.equal(stateHash(copy),before);return copy;
};
function simulate(i,enabled,stopping=false){
  let s=newGame(2077+i,FACTIONS[i%FACTIONS.length]),first,reloaded=false;
  for(let day=1;day<=365;day++){
    assert.equal(s.day,day);
    if(stopping&&[6,22,45,143,249,340].includes(day)){s=readback(s);reloaded=true}
    playBot(s);
    if(enabled&&!first)recruiting(s,i);
    if(stopping){
      assert(tick(s));assert(validAdvisors(s));
      if(s.result){assert(reloaded);return stateHash(readback(s))}
    }else{
      const verdict=observeDay(s);
      if(verdict&&!first){
        const terminal={...s,result:verdict,day:verdict.day,crisis:null};
        const roster=Object.entries(s.advisors?.roster||{});
        first={winner:verdict.winner,won:verdict.victory,cause:verdict.cause,day:verdict.day,hash:stateHash(terminal),
          posts:roster.map(([id,r])=>({id,days:r.days,terms:r.terms,rank:rank(r),taught:r.taught})),
          ideas:s.factions[s.player].stats.ideas,customs:s.factions[s.player].stats.customs,crises:s.history.length};
      }
    }
  }
  assert(first);return {...first,yearHash:stateHash(s)};
}
const runs=[];
for(let i=0;i<Number(size);i++){
  const advisers=simulate(i,true),baseline=simulate(i,false);
  const restored=simulate(i,true,true);
  assert.equal(restored,advisers.hash);
  runs.push({seed:i+2077,nation:FACTIONS[i%FACTIONS.length],advisers,baseline,restored});
  if(i===0||(i+1)%5===0)console.log('Replayed',i+1,'of',size);
}
const all=runs.flatMap(r=>r.advisers.posts),count=fn=>all.filter(fn).length;
const report={seeds:runs.length,daysPerWorld:365,pairedWorldDays:2*365*runs.length,
  nations:new Set(runs.map(r=>r.nation)).size,restored:runs.length,
  withAdvisors:runs.filter(r=>r.advisers.won).length,withoutAdvisors:runs.filter(r=>r.baseline.won).length,
  changedWinners:runs.filter(r=>r.advisers.winner!==r.baseline.winner).length,
  hired:all.length,taught:count(r=>r.taught),legends:count(r=>r.rank===2),
  contracts:Object.fromEntries(['paid','oath','kept','broken','settled'].map(k=>[k,count(r=>r.terms===k)])),
  recruits:Object.fromEntries(legendIds.map(id=>[id,count(r=>r.id===id)]))};
console.log(report);
if(runs.length>=50){
  assert.equal(report.nations,FACTIONS.length);
  assert(Object.values(report.recruits).every(n=>n>0));
  assert(report.contracts.paid&&report.contracts.kept&&report.contracts.broken+report.contracts.settled);
  assert(report.taught&&report.legends&&report.hired>runs.length);
}
await mkdir(dirname(out),{recursive:true});
await writeFile(out,JSON.stringify({report,runs},null,2)+'\n');
