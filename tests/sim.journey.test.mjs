import {test} from 'node:test';
import assert from 'node:assert/strict';
import {camp} from './fixture.mjs';
import {FACTIONS,REGIONS,REGION_IDS} from '../src/sim/canon_texas.mjs';
import {discover} from '../src/sim/ideas.mjs';
import {advanceOrder} from '../src/sim/orders.mjs';
import {sustain} from '../src/sim/bands.mjs';
import {planJourney,itinerary} from '../src/sim/journey.mjs';
import {free,townAt,pathTo} from '../src/sim/world.mjs';
import {explain} from '../src/sim/commands.mjs';
import {inventory} from '../src/sim/constants.mjs';

function follow(c,target,cmd){
  const {s,b,f,order}=c,path=pathTo(b.regionId,target,f);
  const before=structuredClone(s);
  const forecast=planJourney(s,b,path,cmd);
  assert.deepEqual(s,before);
  const fuel=b.gear.fuel;
  order(cmd.type,{...cmd,targetRegionId:target});
  let days=0;
  while(!free(b)&&days<200){
    advanceOrder(s,b);
    if(!free(b)||townAt(s,b.regionId)?.owner!==b.factionId)sustain(s,b);
    s.day++;days++;
    assert.ok(b.pop);
  }
  assert.equal(days,forecast.days);
  assert.equal(b.gear.fuel,fuel-forecast.fuel);
  assert.deepEqual(b.pack,forecast.pack);
  return forecast;
}
test('every opening crew can forecast a known road without changing a pack, store or random stream',()=>{
  for(const id of FACTIONS)for(const n of [0,1]){
    const c=camp(id);if(n)c.b=c.b2;
    const {s,b}=c,dest=REGIONS[b.regionId].links[0];
    discover(s,b,dest);
    s.regions[dest].cache.water=12;
    follow(c,dest,{type:'Move',bandId:b.id});
  }
});
test('simulating a dry last leg does not read an unseen cache or disclose places, weapons or river water',()=>{
  const {s,b}=camp(),path=['waco'],cmd={type:'Move'};
  assert.ok(REGIONS.waco.river);
  const a=planJourney(s,b,path,cmd);
  Object.assign(s.regions.waco,{cache:inventory([110,500,0,0]),raid:10,threat:200});
  assert.deepEqual(planJourney(s,b,path,cmd),a);assert.equal(a.known,false);
  discover(s,b,'waco');
  const surveyed=planJourney(s,b,path,cmd);
  assert.ok(surveyed.pack.water>a.pack.water);
  assert.ok(surveyed.pack.rations>a.pack.rations);
});
test('round trip projections include the last bike fuel, walking, drop-off, exchange, caches and an empty backhaul',()=>{
  for(const collect of [false,true])for(const item of ['rations','water','scrap'])for(const leaveCache of [true,false]){
    const c=camp(),{s,b}=c;
    const place='greenville';discover(s,b,place);
    b.gear.fuel=1;
    s.regions.dallas.threat=s.regions[place].threat=0;
    s.regions[place].cache=inventory([2,4,5]);
    const cmd=collect?{type:'Convoy',collect:true}:{type:'Convoy',item,amount:10,leaveCache};
    const trip=follow(c,place,cmd);
    assert.equal(trip.outbound,3);assert.equal(trip.days,7);
    assert.equal(trip.fuel,1);assert.equal(trip.foot,1);
    assert.equal(trip.highest,0);
  }
});
test('long convoys list a real risk on the return leg and project the first incomplete meal and dangerous day',()=>{
  const {s,b,f}=camp();f.seen=REGION_IDS;
  const path=pathTo('dallas','fort_hancock',f);
  b.gear.fuel=2;b.pack={rations:16,water:6};
  s.regions.dallas.threat=160;
  const c={type:'Convoy',item:'scrap',amount:1,leaveCache:true};
  assert.equal(explain(s,{...c,bandId:b.id,targetRegionId:'fort_hancock'}),'');
  const t=planJourney(s,b,path,c);
  assert.equal(t.legs.length,path.length*2);assert.equal(t.fuel,2);
  assert.equal(t.legs.at(-1).to,'dallas');assert.ok(t.legs.at(-1).returning);
  assert.equal(t.atRisk,'dallas');assert.equal(t.highest,80);
  assert.equal(t.short.rations,2);assert.equal(t.danger.rations,3);
  assert.ok(t.danger.water>1);
  assert.deepEqual(t.pack,{water:0,rations:0});
});
test('Customs, research and carried equipment change the journey forecast as they do in play',()=>{
  const c=camp(),{s,b}=c;
  discover(s,b,'greenville');const path=['greenville'];
  const raw=planJourney(s,b,path,{type:'Move'});
  b.customs.push({id:'scout',level:3});
  const idea=s.factions.tex_bos.ideas.find(i=>i.id==='rationing');
  idea.unlocked=true;idea.researched=true;
  const plan=follow(c,'greenville',{type:'Move'});
  assert.ok(raw.pack.rations<plan.pack.rations&&raw.pack.water<plan.pack.water);
  b.gear.scrapBikes=0;
  const migration=itinerary(b,['dallas','waco'],'Migrate');
  assert.equal(migration.fuel,0);assert.equal(migration.days,10);
});
test('migration accounts for settlement on arrival and a cache en route',()=>{
  const c=camp(),{s}=c;
  for(const r of ['greenville','sulphur_springs'])discover(s,c.b,r);
  s.regions.greenville.cache.water=32;
  assert.deepEqual(pathTo('dallas','sulphur_springs',c.f),['greenville','sulphur_springs']);
  follow(c,'sulphur_springs',{type:'Migrate'});
});
