import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {FACTIONS,ORIGINS,CORE,REGIONS} from '../src/sim/canon_texas.mjs';
import {EXTRAS,LEGACIES} from '../src/sim/origins.mjs';
import {RECORDS} from '../src/sim/registry.mjs';
import {capital,bandsOf,townsOf} from '../src/sim/world.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {restoreEden} from '../src/sim/legacy.mjs';
import {production} from '../src/sim/economy.mjs';

test('the Texas scenario, regional registry and breakaways are playable from unique tags',()=>{
  const tags=FACTIONS.map(id=>ORIGINS[id].tag);
  assert.equal(FACTIONS.length,39);
  assert.deepEqual(tags.slice().sort(),Object.keys(RECORDS).sort());
  for(const tag of ['TBH','LNS','SHA','CHC','CMC','TAA','EXE','IMO','UOA','EDN','TLP','TPM','GAM','BAM'])assert.ok(tags.includes(tag));
  for(const id of FACTIONS){
    const o=ORIGINS[id],s=newGame(14,id);
    assert.ok(o.leader&&o.capital&&o.page&&o.rev&&REGIONS[o.home]);
    for(const b of bandsOf(s)){
      assert.equal(b.health,850,id+' health');assert.equal(b.motivation,700,id+' motivation');
      assert.equal(b.pride,0,id+' pride');assert.equal(new Set(b.coreNorms).size,2,id+' norms');
      assert.ok(b.prominentLeader.name&&b.prominentLeader.trait,id+' leader');
    }
    assert.equal(townsOf(s).length,1);assert.equal(bandsOf(s).length,2);assert.equal(capital(s).regionId,o.home);
    assert.equal(new Set(s.towns.map(t=>t.regionId)).size,s.towns.length);
    assert.deepEqual(s.factions[id].seen,[o.home]);assert.equal(s.factions[id].stats.ideas,0);
  }
});
test('each extra origin gets two distinct continuing policies, with save replay after the decision',()=>{
  for(const id of Object.keys(EXTRAS)){
    const s=newGame(2077,id);
    for(let i=0;i<6;i++)assert.ok(tick(s),id);
    assert.equal(s.crisis.id,'opening_'+id);
    const outcomes=new Set();
    for(let choice=0;choice<2;choice++){
      const fork=deserialize(serialize(s));
      assert.ok(issue(fork,{type:'CrisisChoice',choice}).ok,id);
      assert.ok(LEGACIES[fork.factions[id].legacy]);
      outcomes.add(fork.factions[id].legacy);
      const replay=deserialize(serialize(fork));
      for(const trial of [fork,replay])for(let j=0;j<6;j++){playBot(trial);assert.ok(tick(trial))}
      assert.equal(stateHash(replay),stateHash(fork),id);
    }
    assert.equal(outcomes.size,2,id);
  }
});
test('Eden needs all three field reports, clean water and a researched clinic for Paradise',()=>{
  const s=newGame(1776,'eden'),t=capital(s),f=s.factions.eden;
  let last=production(s,t).rations;
  for(const loc of ['stockton','austin','odessa']){
    f.seen.push(loc);restoreEden(s);
    assert.equal(f.eden,f.seen.length-1);
    const food=production(s,t).rations;assert.ok(food>last);last=food;
  }
  t.buildings.push('cistern');restoreEden(s);assert.equal(f.eden,3);
  f.ideas.find(i=>i.id==='clinics').researched=true;
  restoreEden(s);assert.equal(f.eden,4);assert.ok(production(s,t).rations>last);
  assert.ok(bandsOf(s).every(b=>b.traumas.includes('G.E.C.K. Restored')));
  const hash=stateHash(s);restoreEden(s);assert.equal(stateHash(s),hash);
});
test('each origin completes a legal campaign and can recover its end record',()=>{
  for(const [index,id] of FACTIONS.entries()){
    const s=newGame(5100+index,id);
    for(let n=1;!s.result&&n<=365;n++){playBot(s);assert.ok(tick(s),id)}
    assert.ok(s.result,id);assert.ok(s.result.winner,id);assert.ok(s.factions[id].stats.crises>0,id);
    assert.equal(stateHash(deserialize(serialize(s))),stateHash(s),id);
  }
});
