import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {SEATS,REGIONS} from '../src/sim/canon_texas.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {bandsOf,addTown} from '../src/sim/world.mjs';
import {sustain} from '../src/sim/bands.mjs';
import {inventory} from '../src/sim/constants.mjs';
import {vaultAt,vaultOffer,vaultPlan,LOCKERS,PUMP_COST} from '../src/sim/vault.mjs';
import {tick} from '../src/sim/tick.mjs';

const vault=s=>SEATS.find(k=>vaultAt(s,k));
const order=(b,plan='refuge',targetRegionId=b.regionId)=>({type:'OpenVault',bandId:b.id,targetRegionId,plan});
function arrive(){
  const s=newGame(2077,'shale'),[b]=bandsOf(s),k=vault(s);
  assert.equal(k,'bigbend');
  assert.equal(issue(s,{type:'Move',bandId:b.id,targetRegionId:k}).ok,true);
  for(let i=0;b.order.type!=='Idle'&&i<7;i++){
    if(s.crisis)assert.ok(issue(s,{type:'CrisisChoice',choice:0}).ok);
    assert.ok(tick(s));
  }
  if(s.crisis)assert.ok(issue(s,{type:'CrisisChoice',choice:0}).ok);
  assert.equal(b.regionId,k);
  assert.match(s.log.find(e=>/surveyed Big Bend/.test(e.text))?.text||'',/Sealed storm vault/);
  return {s,b,k};
}
test('One unmarked storm vault moves with the seed and never changes the eight named ruins',()=>{
  const places=new Set();
  for(let seed=2077;seed<2127;seed++){
    const s=newGame(seed),before=serialize(s),k=vault(s);
    assert.equal(SEATS.filter(id=>vaultAt(s,id)).length,1);
    assert.equal(s.regions[k].wreck,true);
    assert.ok(!REGIONS[k].ruin);
    assert.equal(SEATS.filter(key=>REGIONS[key].ruin).length,8);
    assert.equal(vault(deserialize(before)),k);
    assert.equal(s.factions.tex_bos.seen.includes(k),false);
    assert.equal(s.log.some(e=>e.text.includes('storm vault')),false);
    const [b]=bandsOf(s);
    assert.equal(explain(s,order(b,'refuge',k)),explain(s,order(b,'refuge','waco')));
    assert.equal(serialize(s),before);
    places.add(k);
  }
  assert.ok(places.size>=8);
});
test('The lockers move whole pieces to one crew, leave ordinary salvage intact and can never pay again',()=>{
  const {s,b,k}=arrive(),before={...b.gear},a=s.regions[k],old=a.salvage;
  const trust=b.needs.trust,offer=vaultOffer(b,'emptied');
  assert.equal(vaultPlan(s,b),'emptied');
  assert.ok(issue(s,order(b,'emptied')).ok);
  assert.equal(vaultAt(s,k),'emptied');
  for(const item of Object.keys(b.gear))assert.equal(b.gear[item],before[item]+(LOCKERS[item]||0));
  assert.equal(b.needs.trust-trust,offer.trust);assert.equal(a.salvage,old);
  const saved=serialize(s),copy=deserialize(saved);
  for(const plan of ['emptied','refuge'])assert.equal(issue(copy,order(b,plan)).ok,false);
  assert.equal(serialize(copy),saved);
});
test('Draining the vault spends carried fuel, reduces injuries and protects only a crew at rest',()=>{
  const {s,b,k}=arrive(),fuel=b.gear.fuel;
  const other=deserialize(serialize(s)),[outside]=bandsOf(other);
  const traveling=deserialize(serialize(s)),[moving]=bandsOf(traveling);
  s.weather.type=other.weather.type=traveling.weather.type='Rad-storm';
  assert.equal(vaultPlan(s,b),'refuge');
  assert.ok(issue(s,order(b)).ok);assert.ok(issue(traveling,order(moving)).ok);
  assert.equal(vaultAt(s,k),'refuge');assert.equal(b.gear.fuel,fuel-PUMP_COST);
  assert.ok(issue(traveling,{type:'Move',bandId:moving.id,targetRegionId:'stockton'}).ok);
  for(const [state,crew] of [[s,b],[other,outside],[traveling,moving]]){
    crew.health=900;crew.needs.shelter=555;sustain(state,crew);
  }
  assert.ok(b.health>outside.health);
  assert.ok(b.needs.shelter>outside.needs.shelter);
  assert.equal(moving.health,outside.health);
  assert.equal(b.traumas.includes('Rad-Scarred'),false);
  assert.equal(outside.traumas.includes('Rad-Scarred'),true);
  assert.equal(vaultAt(deserialize(serialize(s)),k),'refuge');
});
test('A remote band, insufficient fuel, foreign garrison or invalid plan cannot consume a sealed vault',()=>{
  const {s,b,k}=arrive(),other=bandsOf(s)[1];
  assert.ok(!issue(s,order(other,'refuge',k)).ok);
  b.gear.fuel=PUMP_COST-1;
  assert.match(explain(s,order(b)),/fuel/);
  assert.equal(vaultPlan(s,b),'emptied');
  assert.ok(!issue(s,order(b,'unknown')).ok);
  const copy=structuredClone(s);copy.regions[k].vault='always';
  assert.throws(()=>deserialize(serialize(copy)),/terrain/);
  delete copy.regions[k].vault;copy.regions.dallas.vault='refuge';
  assert.throws(()=>deserialize(serialize(copy)),/terrain/);
  addTown(s,'austin',k,inventory());
  assert.match(explain(s,order(b,'emptied')),/foreign/i);
  assert.equal(vaultAt(s,k),'sealed');
});
