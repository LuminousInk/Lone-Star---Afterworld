import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize,deserialize,VERSION} from '../src/sim/state.mjs';
import {CORE,FACTIONS,REGIONS,REGION_IDS,NODES,RUINS,ORIGINS} from '../src/sim/canon_texas.mjs';
import {stateHash,fnv1a,canonical} from '../src/sim/hash.mjs';
import {roll,STREAMS} from '../src/sim/rng.mjs';
import {pathTo,bandsOf,townsOf,capital} from '../src/sim/world.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {tick,PHASES} from '../src/sim/tick.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {STOCK,NEEDS,GEAR_KEYS} from '../src/sim/constants.mjs';
import {readFileSync,readdirSync} from 'node:fs';

test('canonical FNV-1a 64 matches published vectors and ignores object key insertion order',()=>{
  assert.equal(fnv1a(''),'cbf29ce484222325');assert.equal(fnv1a('hello'),'a430d84680aabd0b');
  assert.equal(stateHash({b:1,a:[1,2]}),stateHash({a:[1,2],b:1}));
  assert.notEqual(stateHash([1,2]),stateHash([2,1]));
});
test('four independent sfc32 streams reproduce and preserve the other three',()=>{
  const a=newGame(402),b=newGame(402),c=newGame(401);
  assert.equal(STREAMS.length,4);assert.equal(PHASES.length,10);
  assert.equal(stateHash(a),stateHash(b));assert.notEqual(stateHash(a),stateHash(c));
  assert.notDeepEqual(a.regions,c.regions);
  for(let i=0;i<123;i++)roll(a,'world',99);
  for(const k of ['battle','events','ai'])assert.equal(roll(a,k,100000),roll(b,k,100000));
  assert.notDeepEqual(a.rng.world,b.rng.world);
});
test('all origins start small in the connected, partially unknown Texas graph',()=>{
  assert.deepEqual(CORE,['tex_bos','lon_star','alamo','austin','shale']);
  assert.equal(FACTIONS.length,39);assert.equal(Object.keys(RUINS).length,8);
  assert.equal(Object.keys(NODES).length,5);assert.equal(REGION_IDS.length,126);
  for(const id of REGION_IDS){
    assert.ok(pathTo('dallas',id));assert.equal(new Set(REGIONS[id].links).size,REGIONS[id].links.length);
    for(const k of REGIONS[id].links)assert.ok(REGIONS[k].links.includes(id));
  }
  for(const id of FACTIONS){
    const s=newGame(42,id),f=s.factions[id];
    assert.equal(capital(s).regionId,ORIGINS[id].home);assert.equal(townsOf(s).length,1);
    assert.equal(bandsOf(s).length,2);assert.equal(f.seen.length,1);
    assert.ok(!f.ideas.some(i=>i.unlocked));assert.equal(f.laws.length,4);
    for(const b of bandsOf(s)){assert.equal(b.coreNorms.length,2);assert.ok(b.prominentLeader.name&&b.prominentLeader.trait)}
  }
});
test('invalid commands never mutate the state or its random streams',()=>{
  const s=newGame(),hash=stateHash(s);
  for(const cmd of [null,{}, {type:'Law',slot:-1,choice:1},{type:'Research',idea:'armor'},
    {type:'CrisisChoice',choice:0},{type:'Equip',bandId:'tex_bos-1',item:'ammo',amount:Infinity},
    {type:'Equip',bandId:'tex_bos-1',item:'constructor',amount:1},{type:'Move',bandId:'alamo-1',targetRegionId:'austin'},
    {type:'Move',bandId:'tex_bos-1',targetRegionId:'el_paso'},{type:'Build',regionId:'dallas',item:'__proto__'}]){
    assert.ok(explain(s,cmd));assert.equal(issue(s,cmd).ok,false);
  }
  assert.equal(stateHash(s),hash);
});
test('owb-3d.save.v1 round trip and continuation through choice, travel and combat',()=>{
  const s=newGame(2103,'alamo');let iterations=0;
  for(let i=0;i<6;i++){playBot(s);tick(s)}
  assert.ok(s.crisis);assert.equal(tick(s),false);
  const json=serialize(s);assert.equal(JSON.parse(json).format,VERSION);
  const replay=deserialize(json);assert.deepEqual(replay,s);
  for(;!s.result&&iterations<365;iterations++){
    playBot(s);playBot(replay);assert.equal(tick(s),tick(replay));
    if(iterations%25===0)assert.equal(stateHash(s),stateHash(replay));
  }
  assert.ok(iterations>50);assert.ok(s.result);assert.equal(stateHash(s),stateHash(replay));assert.equal(tick(s),false);
  assert.throws(()=>deserialize(json.replace('"seed":2103','"seed":2104')),/checksum/);
  assert.throws(()=>deserialize('{"format":"bad"}'),/Expected/);
  assert.throws(()=>deserialize('{"__proto__":4}'),/Illegal/);
});
test('at day boundaries all simulation state numbers are finite integers and stores are nonnegative',()=>{
  const s=newGame(444);
  const walk=x=>{if(typeof x==='number')assert.ok(Number.isSafeInteger(x));else if(x&&typeof x==='object')Object.values(x).forEach(walk)};
  for(let i=0;i<180&&!s.result;i++){
    playBot(s);tick(s);
    if(i%10===0)walk(s);
    for(const t of s.towns)for(const k of STOCK)assert.ok(t.stock[k]>=0);
    for(const b of s.bands){
      for(const k of NEEDS)assert.ok(b.needs[k]>=0&&b.needs[k]<=1000);
      for(const k of GEAR_KEYS)assert.ok(b.gear[k]>=0);
    }
  }
});
test('simulation is independent of renderers, browser globals, wall time and random globals',()=>{
  for(const file of readdirSync('src/sim'))assert.doesNotMatch(readFileSync('src/sim/'+file,'utf8'),/\b(?:window|document|localStorage|Date|performance|THREE)\b|Math\.random|from ['"]\.\.\//);
});

test('portable imports reject impossible campaigns even when a checksum is present',()=>{
  for(const change of [
    s=>s.bands[0].needs.trust=1001,s=>s.bands[0].customs.push({id:'drill',level:4}),
    s=>s.bands[0].order={type:'Move',targetRegionId:'waco',daysLeft:2,route:['el_paso'],legDays:2,origin:'dallas',travelled:[]},
    s=>s.towns.push({...s.towns[0]}),s=>s.towns[0].market.ammo=-1,s=>s.factions[s.player].ideas[0].cost.caps=-1,
    s=>s.bands[0].prominentLeader.trait='<bad>',s=>s.bands[0].id='invalid',s=>s.factions[s.player].capital='austin'
  ]){
    const s=newGame(93);change(s);assert.throws(()=>deserialize(serialize(s)),/Inconsistent|Illegal/);
  }
  const s=newGame(29);
  for(let i=0;i<6;i++)tick(s);
  assert.ok(s.crisis);s.crisis.choices[0].effects.scrap=9000;
  assert.throws(()=>deserialize(serialize(s)),/crisis/);
});
