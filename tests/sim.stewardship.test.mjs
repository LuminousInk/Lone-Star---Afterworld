import {test} from 'node:test';
import assert from 'node:assert/strict';
import {camp} from './fixture.mjs';
import {fieldPlan,collection,recoverStock,standWatch} from '../src/sim/stewardship.mjs';
import {settlePledge} from '../src/sim/pledges.mjs';
import {aiTurn,playBot} from '../src/sim/ai.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {capital,bandsOf} from '../src/sim/world.mjs';
import {REGIONS,CORE} from '../src/sim/canon_texas.mjs';

test('a civic expedition must find the missing scrap before accepting a real repair request',()=>{
  const {s,b,f,t,move,finish}=camp();
  move('greenville');
  const a=s.regions[b.regionId];
  const hash=stateHash(s);
  assert.equal(fieldPlan(s,b,t),'Scavenge');assert.equal(stateHash(s),hash);
  aiTurn(s,f.id);assert.equal(b.order.type,'Scavenge');assert.ok(!b.pledge);
  assert.equal(a.cache.scrap,0);
  finish();s.day+=3;
  const cash=a.cache.scrap;
  assert.equal(fieldPlan(s,b,t),'Restore');
  aiTurn(s,f.id);assert.equal(b.order.type,'Restore');assert.equal(b.pledge?.key,'repair');
  assert.equal(cash-a.cache.scrap,110);assert.ok(!a.field);
  const mid=deserialize(serialize(s));
  assert.equal(stateHash(mid),stateHash(s));
  s.day+=b.order.daysLeft;finish();settlePledge(s,b);
  assert.equal(b.lastPledge.kept,true);assert.equal(a.field.status,'restored');assert.equal(a.field.sponsor,f.id);
  assert.ok(f.ideas.find(i=>i.id==='depots')?.unlocked);
});
test('a raider takes parts promptly and cannot collect the equipment twice',()=>{
  const {s,b,f,t,move,finish}=camp('shale');
  move('balmorhea');
  const a=s.regions[b.regionId],old=b.gear.medStims;
  assert.equal(fieldPlan(s,b,t),'Strip');aiTurn(s,f.id);
  assert.equal(b.order.type,'Strip');finish();
  assert.equal(a.field.status,'stripped');assert.equal(a.salvage,0);assert.ok(b.gear.medStims>=old);
  assert.ok(f.ideas.find(i=>i.id==='reclamation')?.unlocked);
  assert.equal(fieldPlan(s,b,t),'');
  assert.equal(issue(s,{type:'Strip',bandId:b.id}).ok,false);
});
test('exhaustion, concurrent work or a spent site can veto a field order',()=>{
  const {s,b,b2,t,move}=camp();move('greenville');const a=s.regions.greenville;
  a.cache.scrap=120;b.health=530;assert.equal(fieldPlan(s,b,t),'');
  b.health=910;b.pack.water=0;b.pack.rations=0;assert.equal(fieldPlan(s,b,t),'Scavenge');
  b.pack.water=b.pack.rations=200;b2.regionId=b.regionId;
  assert.ok(issue(s,{type:'Scavenge',bandId:b2.id}).ok);assert.equal(fieldPlan(s,b,t),'');
  a.field={sponsor:s.player,status:'stripped',day:1};assert.equal(fieldPlan(s,b,t),'');
});
test('supply recovery uses known sites and a real two-way convoy with finite stock',()=>{
  const {s,b,b2,t,f,move,order,finish}=camp();
  move('tyler');order('Strip');finish();move('dallas');
  const a=s.regions.tyler;
  t.stock.scrap=0;
  const hash=stateHash(s);assert.equal(collection(s,b,t),'tyler');assert.equal(stateHash(s),hash);
  const old=f.seen.splice(f.seen.indexOf('tyler'),1);
  assert.equal(collection(s,b,t),null);f.seen.push(...old);
  const sponsor=a.field.sponsor;a.field.sponsor='austin';assert.equal(collection(s,b,t),null);
  a.field.sponsor=sponsor;
  const sent=[],act=(type,p)=>{sent.push(type);return issue(s,{type,...p}).ok};
  const load=a.cache.scrap;
  assert.ok(load>100&&recoverStock(s,b,t,act));
  assert.equal(b.order.type,'Convoy');assert.ok(b.order.collect);assert.equal(t.stock.scrap,0);
  assert.ok(sent.includes('Convoy'));assert.equal(collection(s,b2,t),null);
  finish();assert.equal(t.stock.scrap,load);assert.equal(a.cache.scrap,0);assert.equal(collection(s,b,t),null);
});
test('an unprepared guard cannot make a free promise',()=>{
  const {s,b,t}=camp();s.day=35-b.pop;
  const act=(type,p)=>issue(s,{type,...p}).ok;
  b.gear.ammo=3;standWatch(s,b,t,act);assert.equal(b.pledge,undefined);
  b.gear.ammo=8;standWatch(s,b,t,act);assert.equal(b.pledge?.key,'watch');
  for(let i=0;i<7;i++){settlePledge(s,b);s.day++}
  assert.equal(b.lastPledge.kept,true);
  s.day+=14;b.motivation=900;standWatch(s,b,t,act);assert.equal(b.pledge,undefined);
});
test('a field outcome beyond the frontier cannot leak to the player',()=>{
  for(const visible of [false,true]){
    const s=newGame(2077,'tex_bos'),[raider]=bandsOf(s,'shale');
    const r=REGIONS[capital(s,'shale').regionId].links.find(k=>REGIONS[k].site);
    if(visible)s.factions.tex_bos.seen.push(r);
    assert.ok(issue(s,{type:'Move',targetRegionId:r,bandId:raider.id},'shale').ok);
    for(let i=0;i<5&&!s.regions[r].field;i++){
      if(s.crisis)assert.ok(issue(s,{type:'CrisisChoice',choice:0}).ok);
      tick(s);
    }
    assert.equal(s.regions[r].field?.status,'stripped');
    assert.equal(s.log.some(q=>q.regionId===r&&q.kind==='salvage'),visible);
  }
});
test('every core society can act on the expanded map and replay after rival work',()=>{
  const actions=new Set(),actors=new Set();
  for(const [i,id] of CORE.entries()){
    const s=newGame(2307+i,id);
    for(let day=1;day<=72&&!s.result;day++){
      playBot(s);assert.ok(tick(s));
      for(const b of s.bands)actions.add(b.order.type);
      if(day===57)assert.equal(stateHash(deserialize(serialize(s))),stateHash(s));
    }
    for(const a of Object.values(s.regions))if(a.field)actors.add(a.field.sponsor);
  }
  assert.ok(actions.has('Restore')&&actions.has('Strip'));
  for(const id of CORE)assert.ok(actors.has(id),id);
});
