import test from 'node:test';
import assert from 'node:assert/strict';
import {playMoment,MOMENTS} from '../src/sim/moments.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {reportedRaid,needWeights} from '../src/sim/bands.mjs';
import {vaultAt} from '../src/sim/vault.mjs';

test('Every campaign moment is a deterministic playable position with independent portable state',()=>{
  assert.equal(MOMENTS.length,10);assert.equal(new Set(MOMENTS.map(m=>m.id)).size,10);
  for(const {id,origin,day,seed} of MOMENTS){
    const s=playMoment(id),copy=deserialize(serialize(s));
    assert.deepEqual([s.player,s.day,s.seed,s.result],[origin,day,seed,null]);
    assert.deepEqual(s,copy);
    const before=stateHash(s);
    for(const x of [s,copy]){
      if(x.crisis)assert.ok(issue(x,{type:'CrisisChoice',choice:0}).ok);
      assert.equal(tick(x),true,id);
    }
    assert.deepEqual(s,copy);
    assert.equal(stateHash(playMoment(id)),before);
  }
  assert.throws(()=>playMoment('__proto__'),/Unknown campaign/);
});
test('The Waco tanker leaves the original cache for the crews in both Dallas moments',()=>{
  const s=playMoment('waco'),truck=bandsOf(s)[1];
  const cache=structuredClone(s.regions.waco.cache);
  assert.ok(cache.scrap>0&&cache.caps>0);
  assert.equal(truck.order.leaveCache,true);
  cache.water+=truck.order.cargo.water;
  const restored=deserialize(serialize(s));
  for(const campaign of [s,restored]){
    assert.ok(tick(campaign)&&tick(campaign));
    assert.ok(bandsOf(campaign)[1].order.returning);
    // Iron Spur eats 1.1 rations before leaving. The Tech-Scribes eat 0.8
    // on arrival. Food is consumed locally even when pickup is disabled.
    assert.deepEqual(campaign.regions.waco.cache,{...cache,rations:cache.rations-11-8});
    assert.equal(bandsOf(campaign)[1].order.cargo.scrap,0);
  }
  assert.equal(stateHash(restored),stateHash(s));
  assert.deepEqual(playMoment('houston').regions.waco.cache,{...cache,rations:0});
});

test('Ten entries lead to the promised decisions and discoveries',()=>{
  const d=playMoment('waco'),[a,b]=bandsOf(d);
  assert.equal(b.order.type,'Convoy');assert.equal(b.order.cargo.water,100);
  assert.ok(tick(d)&&tick(d));assert.equal(a.offers.length,3);
  for(const [id,key] of Object.entries({ambush:'ambush',crusher:'crusher',signal:'signal',calix:'dominion',shale:'coalition'})){
    const s=playMoment(id);assert.equal(s.crisis.id,key);assert.equal(tick(s),false);
    const outcomes=[];
    for(const choice of [0,1]){
      const copy=structuredClone(s);
      assert.ok(issue(copy,{type:'CrisisChoice',choice}).ok,id);
      assert.ok(tick(copy),id);outcomes.push(stateHash(copy));
    }
    assert.notEqual(...outcomes);
  }
  const h=playMoment('houston');
  assert.ok(issue(h,{type:'Attack',bandId:'tex_bos-1',targetRegionId:'houston'}).ok);
  assert.ok(tick(h));assert.equal(h.battles[0].won,true);
  const e=playMoment('eden');
  assert.equal(e.factions.eden.eden,3);assert.ok(tick(e));
  assert.equal(e.factions.eden.eden,4);
  const r=playMoment('needs'),[,band]=bandsOf(r);
  assert.equal(reportedRaid(r,band),'houston');assert.equal(needWeights(r,band).hydration,4);
  const v=playMoment('vault');
  assert.equal(vaultAt(v,bandsOf(v)[0].regionId),'sealed');
});
