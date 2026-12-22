import test from 'node:test';
import assert from 'node:assert/strict';
import {camp} from './fixture.mjs';
import {newGame,deserialize,serialize} from '../src/sim/state.mjs';
import {RIVER_IDEAS,REGIONS,NODES,RUINS,VISITORS} from '../src/sim/canon_texas.mjs';
import {advanceOrder} from '../src/sim/orders.mjs';
import {climate} from '../src/sim/crises.mjs';
import {explain} from '../src/sim/commands.mjs';
import {discover,think} from '../src/sim/ideas.mjs';
import {townAt} from '../src/sim/world.mjs';
import {stateHash} from '../src/sim/hash.mjs';

test('canonical landmarks stay fixed while seeds change hidden ruins, caravans and visiting traders',()=>{
  const groups=[new Set(),new Set(),new Set()];
  for(let seed=0;seed<80;seed++){
    const s=newGame(seed),f=s.factions[s.player];
    assert.deepEqual(f.seen,['dallas']);assert.ok(f.ideas.every(i=>!i.unlocked));
    assert.deepEqual(Object.keys(REGIONS).filter(k=>REGIONS[k].ruin).sort(),Object.keys(RUINS).sort());
    assert.ok(Object.keys(NODES).every(k=>townAt(s,k)));
    const depots=Object.values(s.regions).filter(a=>a.wreck);
    const wanderers=Object.values(s.regions).filter(a=>a.wanderer);
    assert.equal(depots.length,3);assert.equal(wanderers.length,3);
    assert.ok(depots.every(a=>a.cache.scrap>0&&a.cache.ammo>0&&!townAt(s,a.site)));
    groups[0].add(depots.map(a=>a.site).join());
    groups[1].add(wanderers.map(a=>a.site).join());
    groups[2].add(s.towns.filter(t=>VISITORS[t.owner]).map(t=>t.regionId).join());
  }
  for(const g of groups)assert.ok(g.size>3);
});
test('Brazos, Colorado, Trinity and Rio Grande reports arrive after travel. Proposals alone reveal nothing',()=>{
  const routes=[['tex_bos','waco'],['alamo','austin'],['tex_bos','worth'],['alamo','laredo']];
  assert.deepEqual(routes.map(([,k])=>REGIONS[k].river).sort(),RIVER_IDEAS.slice().sort());
  for(const [id,place] of routes){
    const {s,b,f,order,finish}=camp(id);
    const item=f.ideas.find(i=>i.id==='irrigation');
    order('Move',{targetRegionId:place});
    advanceOrder(s,b);assert.ok(!item.unlocked);assert.equal(f.seen.length,1);
    finish();assert.equal(item.source,REGIONS[place].river+' River');
    assert.deepEqual(f.seen,[b.order.origin??f.capital,place]);
    assert.equal(f.stats.ideas,f.ideas.filter(i=>i.unlocked).length);
  }
});
test('a friendly wandering band reveals the two contact ideas and can be recruited into the council',()=>{
  const {s,b,f,order}=camp();
  const x=Object.values(s.regions).find(a=>a.wanderer),name=x.wanderer;
  b.regionId=x.site;discover(s,b,x.site);
  for(const id of ['convoys','doctrine'])assert.ok(f.ideas.find(i=>i.id===id).unlocked);
  order('Enlist');
  assert.equal(s.bands.at(-1).name,name);assert.equal(x.wanderer,null);
  const before=f.stats.ideas;discover(s,b,x.site);assert.equal(f.stats.ideas,before);
});
test('Fort Hood, Fort Sam and Dyess require successful salvage for the two-step production branch',()=>{
  for(const [id,where] of [['austin','hood'],['alamo','sam'],['lon_star','dyess']]){
    const {s,b,f,order,travel,move}=camp(id);move(where);
    assert.ok(!f.ideas.find(i=>i.id==='tooling').unlocked);
    const before=b.gear.powerArmor;travel('Scavenge',where);assert.ok(b.gear.powerArmor>before);
    assert.match(explain(s,{type:'Research',idea:'armor'}),/Machine Tooling/);
    order('Research',{idea:'tooling'});
    for(let i=0;i<6;i++)think(s,f);
    order('Research',{idea:'armor'});assert.equal(f.research.id,'armor');
  }
});
test('drought and rad-storm reports require surviving to the final day',()=>{
  for(const type of ['Drought','Rad-storm']){
    const {s,f}=camp();s.weather={type,left:2,next:200};
    climate(s);assert.equal(f.stats.ideas,0);climate(s);
    assert.deepEqual(f.ideas.filter(i=>i.unlocked).map(i=>i.id),['rationing','clinics']);
    assert.ok(f.ideas.filter(i=>i.unlocked).every(i=>i.source===type));
  }
});
test('an Austin parley exchanges real water, unlocks integration without assault and cannot be farmed',()=>{
  const {s,b,f,order,move}=camp('alamo');
  move('austin');
  const tx=townAt(s,'austin').stock,water=b.pack.water,stored=tx.water;
  assert.ok(!f.ideas.find(i=>i.id==='integration').unlocked);
  const cmd=order('Parley');assert.ok(explain(s,cmd));
  assert.equal(tx.water,stored+30);assert.equal(b.pack.water,water-30);
  assert.equal(f.relations.austin,15);assert.equal(s.battles.length,0);
  assert.ok(f.ideas.find(i=>i.id==='integration').unlocked);
  assert.ok(!f.ideas.find(i=>i.id==='heavy').unlocked);
  order('Research',{idea:'integration'});for(let i=0;i<5;i++)think(s,f);
  assert.equal(stateHash(deserialize(serialize(s))),stateHash(s));
  assert.match(explain(s,{type:'Law',slot:2,choice:2}),/Integration/);
});
