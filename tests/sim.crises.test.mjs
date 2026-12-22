import test from 'node:test';
import assert from 'node:assert/strict';
import {camp} from './fixture.mjs';
import {deserialize,serialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {LAW_DEFS,makeSlot,clamp} from '../src/sim/constants.mjs';
import {capital,bandsOf} from '../src/sim/world.mjs';
import {events,crisisFor,EVENTS} from '../src/sim/crises.mjs';
import {advance,qualifies,tick} from '../src/sim/tick.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {legalOpinion} from '../src/sim/bands.mjs';

test('all 12 legal options apply signed, norm-sensitive trust and standing changes with a cooldown',()=>{
  assert.equal(LAW_DEFS.length,4);
  for(let slot=0;slot<4;slot++)for(let choice=0;choice<3;choice++){
    const {s,f,b,b2,order}=camp();
    f.laws[slot]=makeSlot(slot,(choice+1)%3);const next=makeSlot(slot,choice);
    const estimates=[b,b2].map(x=>{
      const delta=legalOpinion(x,[next])[0]-legalOpinion(x,[f.laws[slot]])[0];
      return [clamp(x.needs.trust+delta),clamp(x.needs.standing+Math.floor(delta/2))];
    });
    order('Law',{slot,choice});assert.deepEqual(f.laws[slot],next);
    assert.deepEqual([b,b2].map(x=>[x.needs.trust,x.needs.standing]),estimates);
    assert.match(explain(s,{type:'Law',slot,choice:(choice+2)%3}),/reconvenes/);
  }
});
test('canonical schism, mutiny, I-20 and CALIX openings interrupt time with real alternatives',()=>{
  for(const [id,opening] of Object.entries({tex_bos:'orthodoxy',alamo:'orthodoxy',lon_star:'ambush',austin:'crusher',shale:'calix'})){
    const {s}=camp(id);assert.equal(advance(s,20),6);
    assert.equal(s.crisis.id,opening);assert.equal(tick(s),false);
    const hashes=[0,1].map(choice=>{
      const fork=deserialize(serialize(s));assert.ok(issue(fork,{type:'CrisisChoice',choice}).ok);
      assert.equal(fork.crisis,null);assert.equal(fork.history[0].choice,choice);
      return stateHash(fork);
    });
    assert.notEqual(...hashes);
  }
});
test('Dallas–Abilene contact opens the Economic Union. Each path has a different delayed political cost',()=>{
  const {s,move}=camp('lon_star');move('worth');move('dallas');events(s);
  assert.equal(s.crisis.id,'union');
  for(const [choice,next] of ['board','boycott'].entries()){
    const x=deserialize(serialize(s)),before=capital(x).stock.caps;
    assert.ok(issue(x,{type:'CrisisChoice',choice}).ok);
    assert.equal(capital(x).stock.caps-before,choice?160:-180);
    x.day=x.effects[0].due;events(x);
    if(x.crisis.id==='ambush'){issue(x,{type:'CrisisChoice',choice:0});events(x)}
    assert.equal(x.crisis.id,next);
    assert.ok(issue(x,{type:'CrisisChoice',choice:1}).ok);
  }
});
test('Vault salvage leads to a second medical decision and can leave a lasting trauma',()=>{
  const {s,move,travel,order}=camp();move('worth');travel('Scavenge','worth');events(s);
  assert.equal(s.crisis.id,'vault');order('CrisisChoice',{choice:1});
  s.day=s.effects[0].due;events(s);order('CrisisChoice',{choice:0});events(s);
  assert.equal(s.crisis.id,'quarantine');order('CrisisChoice',{choice:1});
  assert.ok(bandsOf(s).every(b=>b.traumas.includes('Rad-Scarred')));
});
test('an empty treasury cannot deadlock any crisis',()=>{
  for(const id of Object.keys(EVENTS)){
    const {s,t}=camp();for(const k in t.stock)t.stock[k]=0;
    s.crisis=crisisFor(s,id);const n=s.crisis.choices.findIndex((_,choice)=>!explain(s,{type:'CrisisChoice',choice}));
    assert.ok(n>=0,id);
    assert.ok(issue(s,{type:'CrisisChoice',choice:n}).ok);
    assert.ok(Object.values(t.stock).every(v=>v>=0));
  }
});
test('tribute blocks a Republic. A missed payment restores war with a six-day warning',()=>{
  const {s,t,f,order}=camp();const d=s.dominion;s.day=d.day;
  assert.ok(s.day>=90&&s.day<=150);events(s);assert.equal(s.crisis.id,'dominion');
  order('CrisisChoice',{choice:1});assert.ok(d.tribute);s.day=d.next;
  const caps=t.stock.caps;events(s);assert.equal(t.stock.caps,caps-200);
  if(s.crisis)order('CrisisChoice',{choice:0});
  s.day=d.next;t.stock.caps=0;events(s);assert.equal(d.tribute,false);
  assert.equal(d.next,s.day+6);assert.ok(f.wars.includes('shale'));
});
test('independent three-node Republic qualification begins at exactly 60 motivation',()=>{
  const u={nodes:['dallas','abilene','houston'],motivation:600,trust:120};
  assert.ok(qualifies(u));assert.ok(!qualifies(u,true));assert.ok(!qualifies({...u,motivation:599}));
  assert.ok(!qualifies({...u,nodes:u.nodes.slice(0,2)}));
});
