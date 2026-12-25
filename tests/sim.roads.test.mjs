import test from 'node:test';
import assert from 'node:assert/strict';
import {camp} from './fixture.mjs';
import {roadOptions} from '../src/sim/roads.mjs';
import {explain,issue} from '../src/sim/commands.mjs';
import {advanceOrder} from '../src/sim/orders.mjs';
import {REGIONS,REGION_IDS} from '../src/sim/canon_texas.mjs';
import {ambushRisk} from '../src/sim/economy.mjs';
import {itinerary} from '../src/sim/journey.mjs';
import {serialize,deserialize} from '../src/sim/state.mjs';

test('a surveyed bypass avoids Waco and survives reload, including return legs',()=>{
  const {s,b,f}=camp();
  f.seen=[...REGION_IDS];s.regions.waco.threat=95;s.regions.waco.raid=4;
  const initial=serialize(s);
  const [fast,safe]=roadOptions(s,b,'austin','Convoy');
  assert.deepEqual(fast.path,['waco','austin']);
  assert.equal(safe.label,'Lowest risk');
  assert(!safe.path.includes('waco'));assert(parseInt(safe.risk)<parseInt(fast.risk));
  assert.equal(serialize(s),initial);
  const path=safe.path.slice();
  const c={type:'Convoy',bandId:b.id,item:'water',amount:1,targetRegionId:'austin',road:path.slice()};
  assert(issue(s,c).ok);
  c.road.pop();
  assert.deepEqual(b.order.route,path);
  const copy=deserialize(serialize(s)),crew=copy.bands.find(x=>x.id===b.id);
  const arrivals=[];
  for(let i=0;crew.order.type!=='Idle'&&i<200;i++){
    const prev=crew.regionId;
    advanceOrder(copy,crew);
    if(crew.regionId!==prev)arrivals.push(crew.regionId);
  }
  assert.deepEqual(arrivals,[...path,...path.slice(0,-1).reverse(),'dallas']);
});
test('no discovery by itineraries, no shortcuts, cycles or forged endpoints',()=>{
  const {s,b,f}=camp();
  const move=road=>explain(s,{type:'Move',bandId:b.id,road,targetRegionId:'austin'});
  assert.equal(roadOptions(s,b,'austin','Move').length,0);
  assert(move(['waco','austin']));
  f.seen.push('waco');
  assert.equal(move(['waco','austin']),'');
  assert.deepEqual(roadOptions(s,b,'austin','Convoy'),[]);
  assert.equal(roadOptions(s,b,'austin','Move').length,1);
  for(const road of [null,[],['austin'],['waco'],['waco','dallas','waco','austin'],['constructor','austin']])assert(move(road));
});

test('every surveyed destination has a legal best road and correct round-trip odds',()=>{
  const {s,b,f}=camp();
  f.seen=[...REGION_IDS];
  const start=b.regionId,keep={},best={[start]:1};
  for(const id of REGION_IDS)keep[id]=1-ambushRisk(s,b,id)/100;
  // Independent reference by repeated edge relaxation, with each edge
  // accounting for one stop in each direction of the round trip.
  for(let pass=0;pass<REGION_IDS.length;pass++){
    let changed=false;
    for(const from of REGION_IDS)for(const to of REGIONS[from].links){
      const chance=(best[from]||0)*keep[to]*keep[from];
      if(chance>(best[to]||0)){best[to]=chance;changed=true}
    }
    if(!changed)break;
  }
  for(const id of REGION_IDS){
    if(id===start)continue;
    const options=roadOptions(s,b,id,'Convoy');
    assert(options.length,id);
    let optimal=0;
    for(const o of options){
      assert.equal(o.path.at(-1),id);
      assert(o.days>=options[0].days);
      assert.equal(new Set([start,...o.path]).size,o.path.length+1);
      const {legs}=itinerary(b,o.path,'Convoy');
      let safe=1;
      for(const leg of legs){
        assert(REGIONS[leg.from].links.includes(leg.to));
        safe*=keep[leg.to];
      }
      if(o.label==='Fastest'||o.label==='Lowest risk')optimal=Math.max(safe,optimal);
      const pct=Math.floor((1-safe)*100+.500000001);
      assert.equal(o.risk,pct===100?'>99%':pct===0&&safe<1?'<1%':pct+'%');
    }
    assert(Math.abs(best[id]-optimal)<1e-10,id);
  }
});
