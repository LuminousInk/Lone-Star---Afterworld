import test from 'node:test';
import assert from 'node:assert/strict';
import {REGIONS,REGION_IDS,SEATS,BACKCOUNTRY} from '../src/sim/canon_texas.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {pathTo,routesFrom,bandsOf,frontier} from '../src/sim/world.mjs';
import {issue} from '../src/sim/commands.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {tick} from '../src/sim/tick.mjs';

test('every old seat has a road into the new network, with real choices at every stop',()=>{
  assert.equal(SEATS.length,42);
  assert.equal(BACKCOUNTRY.length,84);
  assert.equal(new Set(REGION_IDS).size,126);
  assert.equal(REGION_IDS.reduce((a,k)=>a+REGIONS[k].links.length,0),332*2);
  for(const key of SEATS)assert.ok(REGIONS[key].links.some(n=>BACKCOUNTRY.includes(n)),key);
  for(const key of BACKCOUNTRY){
    const r=REGIONS[key];
    assert.ok(r.links.length>=3&&r.site);
    assert.ok(r.lat>25&&r.lat<37&&r.lon<-93&&r.lon>-107);
  }
  const s=newGame(),f=s.factions[s.player];
  assert.ok(frontier(f,'greenville'));
  assert.deepEqual(pathTo('dallas','greenville',f),['greenville']);
  assert.equal(pathTo('dallas','sulphur_springs',f),null);
  assert.ok(!f.seen.some(k=>BACKCOUNTRY.includes(k)));
});
test('a shared search preserves authored route ties and never extends an unknown road',()=>{
  // Compare all pairs against an independent breadth-first walk. Reach a
  // closed node at the fringe, but never use it as a shortcut in a route.
  for(const from of REGION_IDS)for(const fog of [false,true]){
    const f=fog?{seen:REGION_IDS.filter((r,i)=>r===from||i%3!==2)}:null;
    const tree=routesFrom(from,f),q=[[from,[]]],routes=new Map(q);
    for(const [here,path] of q)for(const to of REGIONS[here].links){
      if(routes.has(to))continue;
      const route=[...path,to];
      routes.set(to,route);
      if(!fog||f.seen.includes(to))q.push([to,route]);
    }
    for(const to of REGION_IDS){
      const expected=routes.get(to)??null;
      assert.deepEqual(tree.path(to),expected);
      if(from==='dallas'||from==='stockton')assert.deepEqual(pathTo(from,to,f),expected);
    }
    assert.equal(tree.path('__proto__'),null);
  }
});
test('older 42-place saves gain unseen ground only after checksum verification, without consuming a live stream',()=>{
  const s=newGame(368);
  const band=bandsOf(s)[0];
  assert.ok(issue(s,{type:'Move',bandId:band.id,targetRegionId:'waco'}).ok);
  tick(s);
  const old=structuredClone(s);delete old.mapRevision;
  for(const key of BACKCOUNTRY)delete old.regions[key];
  const csv=serialize(old);
  assert.throws(()=>deserialize(csv.replace('"seed":368','"seed":321')),/checksum/);
  const r=deserialize(csv);assert.deepEqual(r,s);
  assert.deepEqual(r.rng,old.rng);
  assert.deepEqual(r.bands[0].order,band.order);
  assert.deepEqual(r.factions.tex_bos.seen,['dallas']);
  assert.equal(stateHash(deserialize(serialize(r))),stateHash(s));
  delete old.regions.waco;
  assert.throws(()=>deserialize(serialize(old)),/terrain/);
  const broken=structuredClone(s);delete broken.regions.muleshoe;
  assert.throws(()=>deserialize(serialize(broken)),/terrain/);
});
