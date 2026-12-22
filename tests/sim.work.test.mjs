import {test} from 'node:test';
import assert from 'node:assert/strict';
import {camp} from './fixture.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {REGIONS,BACKCOUNTRY} from '../src/sim/canon_texas.mjs';
import {inventory,STOCK,U,RES} from '../src/sim/constants.mjs';
import {tick} from '../src/sim/tick.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {sustain} from '../src/sim/bands.mjs';
import {addTown,declareWar} from '../src/sim/world.mjs';
import {advanceOrder} from '../src/sim/orders.mjs';
import {ambushRisk,production,produce,deposit} from '../src/sim/economy.mjs';
import {think,discover} from '../src/sim/ideas.mjs';
import {FIELD,workOffer,fieldOutput,fieldAt,advanceField,patrol} from '../src/sim/field.mjs';
import {stateHash} from '../src/sim/hash.mjs';

const reload=s=>deserialize(serialize(s));
const keys=Object.keys(FIELD);
const byType=type=>BACKCOUNTRY.find(id=>REGIONS[id].site===type);
const at=(ctx,id,b=ctx.b)=>{
  b.regionId=id;discover(ctx.s,b,id);return ctx.s.regions[id];
};
function cost(ctx,b,type){
  const start=structuredClone(ctx.s);
  const preview=workOffer(ctx.s,b,type);
  assert.deepEqual(ctx.s,start,'Quoting work changed the save');
  return preview;
}
function rejected(ctx,cmd,why){
  const {s}=ctx,before=serialize(s);
  assert.match(explain(s,cmd),why);assert.equal(issue(s,cmd).ok,false);
  assert.equal(serialize(s),before);
}
function units(a,b,k){return a.cache[k]+(b.pack[k]||0)+(b.gear[k]||0)}

test('all 84 places support both irreversible decisions with the correct site and physical inventory',()=>{
  assert.deepEqual(new Set(BACKCOUNTRY.map(id=>REGIONS[id].site)),new Set(keys));
  for(const id of BACKCOUNTRY){
    for(const type of ['Restore','Strip']){
      const ctx=camp(),{s,b,f,t,order,finish}=ctx,a=at(ctx,id);
      a.cache.scrap=U(35);
      const start=structuredClone(t.stock),before=Object.fromEntries(STOCK.map(k=>[k,units(a,b,k)]));
      const {days,cost:price,share,points}=cost(ctx,b,type);
      order(type);
      assert.equal(a.cache.scrap,before.scrap-price);assert.equal(b.order.daysLeft,days);
      assert.equal(a.field,undefined);assert.ok(!f.ideas.some(i=>i.triggerType==='field'));
      finish();
      const restoring=type==='Restore';
      assert.equal(a.field.status,restoring?'restored':'stripped');
      assert.equal(a.field.sponsor,s.player);assert.equal(a.field.day,s.day);
      if(!restoring)assert.equal(a.salvage,0);
      assert.equal(b.pride,points*10);assert.equal(f.ideas.at(-1).triggerType,'field');
      assert.equal(f.ideas.at(-1).id,restoring?'depots':'reclamation');
      assert.ok(f.ideas.at(-1).source.includes(fieldAt(id).name));assert.deepEqual(start,t.stock);
      for(const k of STOCK)assert.equal(units(a,b,k),before[k]+share[k]-(k==='scrap'?price:0),id+' '+type+' '+k);
      for(const again of ['Restore','Strip'])assert.ok(explain(s,{type:again,bandId:b.id}));
    }
  }
});
test('work consumes local scrap and locks competition without pre-spending a distant treasury',()=>{
  const c=camp(),{s,b,b2,t,order,finish}=c,cmd={type:'Restore',bandId:b.id};
  rejected(c,cmd,/rural/);const a=at(c,'greenville');
  assert.ok(t.stock.scrap>110);rejected(c,cmd,/local scrap/);
  at(c,'greenville',b2);a.cache.scrap=U(11);
  rejected(c,{...cmd,targetRegionId:'tyler'},/crew/);
  assert.equal(workOffer(s,b,'Restore').days,6);assert.equal(workOffer(s,b2,'Restore').days,5);
  order('Restore');assert.equal(a.cache.scrap,0);
  for(const type of ['Restore','Strip','Scavenge'])rejected(c,{type,bandId:b2.id},/crew/);
  advanceOrder(s,b);assert.equal(b.order.daysLeft,5);
  assert.deepEqual(reload(s),s);
  const saved=reload(s),copy=saved.bands.find(x=>x.id===b.id);
  finish();for(let i=0;i<5;i++)advanceOrder(saved,copy);
  assert.equal(stateHash(saved),stateHash(s));
  assert.equal(patrol(s,'dallas'),14);
  s.regions.dallas.raid=4;const guarded=ambushRisk(s,b2,'dallas');
  delete a.field;assert.equal(ambushRisk(s,b2,'dallas')-guarded,14);
  order('Scavenge');rejected(c,{type:'Strip',bandId:b2.id},/crew/);
});
test('a normal Dallas campaign builds a relay during a crisis and discovers its first field Idea only on completion',()=>{
  let a=newGame(2077),b=reload(a);
  const act=(x,c)=>{
    const r=issue(x,{bandId:'tex_bos-1',...c});assert.ok(r.ok,r.reason);
  };
  for(const type of ['Move','Scavenge','Restore']){
    for(const s of [a,b])act(s,{type,targetRegionId:'greenville'});
    while(a.bands[0].order.type!=='Idle'){
      if(a.crisis)for(const s of [a,b])act(s,{type:'CrisisChoice',choice:0});
      assert.ok(tick(a));assert.ok(tick(b));b=reload(b);
      assert.equal(stateHash(a),stateHash(b));
    }
  }
  const f=a.factions.tex_bos;
  assert.ok(a.history.some(h=>h.id==='orthodoxy'));assert.ok(a.regions.greenville.field);
  assert.equal(a.bands[0].offers.length,3);
  assert.equal(f.ideas.at(-1).id,'depots');assert.equal(f.ideas.at(-1).day,11);
  assert.equal(f.ideas.at(-1).researched,false);
  act(a,{type:'Research',idea:'depots'});for(let d=0;d<5;d++)think(a,f);
  assert.equal(f.ideas.at(-1).researched,true);assert.deepEqual(reload(a),a);
});
test('production of every restored site follows weather and time and never consumes an existing hoard',()=>{
  for(const key of keys){
    const ctx=camp(),{s,b,f,order,finish}=ctx,id=byType(key),type=FIELD[key],a=at(ctx,id);
    a.cache.scrap=type.cost;order('Restore');finish();
    const base=structuredClone(a.cache);
    s.day=2;advanceField(s,a);
    for(const k in type.output)assert.equal(a.cache[k],base[k]+type.output[k]);
    s.weather.type='Drought';
    const dry=fieldOutput(s,type);
    if(key==='spring')assert.deepEqual(dry,type.output);
    if(key==='grain')assert.ok(dry.rations<type.output.rations);
    for(s.day=3;s.day<211;s.day++)advanceField(s,a);
    for(const k in type.output)assert.ok(a.cache[k]<=300);
    if(type.batch)assert.equal(a.cache[type.batch[0]],12);
    f.ideas.find(i=>i.id==='depots').researched=true;
    const upgraded=structuredClone(a.cache);advanceField(s,a);
    for(const k in type.output)assert.ok(a.cache[k]>upgraded[k]);
    for(const k of STOCK)a.cache[k]=800;
    advanceField(s,a);for(const k of STOCK)assert.equal(a.cache[k],800);
    const home=addTown(s,b.factionId,id,inventory());deposit(a.cache,home.stock);
    const gain=production(s,home);const before=structuredClone(home.stock);
    s.day++;produce(s,home);advanceField(s,a);
    for(const k of RES)assert.equal(home.stock[k]-before[k],gain[k]);
    assert.deepEqual(a.cache,inventory());
  }
});
test('remote shelter protects the same real band in a rad-storm and disappears if a hostile town takes it',()=>{
  const c=camp(),{s,b,order,finish}=c,a=at(c,'greenville');
  a.cache.scrap=U(12);order('Restore');finish();
  s.weather.type='Rad-storm';const bare=reload(s);
  delete bare.regions.greenville.field;
  sustain(s,b);sustain(bare,bare.bands[0]);
  assert.ok(b.health>bare.bands[0].health);
  // Both bands start with town shelter, which can fall by at most
  // 14 points per day. Their targets diverge on the second day.
  assert.equal(b.needs.shelter,690);assert.equal(bare.bands[0].needs.shelter,690);
  s.day++;bare.day++;sustain(s,b);sustain(bare,bare.bands[0]);
  assert.equal(b.needs.shelter,670);assert.equal(bare.bands[0].needs.shelter,550);
  assert.ok(!b.traumas.includes('Rad-Scarred')&&bare.bands[0].traumas.includes('Rad-Scarred'));
  addTown(s,'shale',b.regionId);declareWar(s,'shale',s.player);sustain(s,b);
  assert.ok(b.traumas.includes('Rad-Scarred'));
});
test('collection needs a real cache and all return goods remain in the convoy until it reaches home',()=>{
  const c=camp(),{s,b,b2,t,order,finish}=c,id='greenville',a=at(c,id);
  s.regions.dallas.threat=a.threat=0;
  const collect={type:'Convoy',collect:true,targetRegionId:id,bandId:b2.id};
  rejected(c,collect,/No cargo/);
  rejected(c,{...collect,item:'water',amount:1},/without/);
  const cash=t.stock.scrap;order('Convoy',{bandId:b2.id,targetRegionId:id,item:'scrap',amount:11});
  assert.equal(t.stock.scrap,cash-110);finish(b2);assert.equal(a.cache.scrap,110);
  order('Restore');finish();assert.equal(a.cache.scrap,0);
  s.day=2;advanceField(s,a);a.cache.scrap=112;a.cache.laserRifles=2;
  const before=structuredClone(t.stock),local=structuredClone(a.cache);
  assert.ok(issue(s,collect).ok);
  assert.deepEqual(b2.order.cargo,inventory());assert.deepEqual(reload(s),s);
  while(!b2.order.returning)advanceOrder(s,b2);
  assert.deepEqual(a.cache,inventory());assert.deepEqual(b2.order.cargo,local);assert.deepEqual(t.stock,before);
  assert.deepEqual(reload(s),s);finish(b2);
  for(const k of STOCK)assert.equal(t.stock[k],before[k]+local[k]);
  assert.equal(b.regionId,id);
});
test('scrap deliveries accumulate and a deliberate exchange takes the previous contents home',()=>{
  const c=camp(),{s,b2,t,order,finish}=c,id='greenville',a=at(c,id);
  s.regions.dallas.threat=a.threat=0;
  a.cache.scrap=U(5);a.cache.water=U(3);
  const send={bandId:b2.id,targetRegionId:id,item:'scrap',amount:6};
  order('Convoy',send);
  assert.deepEqual(reload(s),s);finish(b2);
  assert.equal(a.cache.scrap,U(11));assert.equal(a.cache.water,U(3));
  order('Convoy',{...send,leaveCache:false});
  const scrap=t.stock.scrap;finish(b2);
  assert.equal(a.cache.scrap,U(6));assert.equal(a.cache.water,0);
  assert.equal(t.stock.scrap,scrap+U(11));
  rejected(c,{...send,type:'Convoy',leaveCache:1},/collect/);
  rejected(c,{type:'Convoy',targetRegionId:id,bandId:b2.id,collect:true,leaveCache:true},/without/);
});
test('coercion shortens work at a cost, local beliefs matter and false work saves are rejected',()=>{
  const c=camp(),{s,b,b2,order,finish}=c;
  const a=at(c,'greenville',b2);at(c,'greenville');a.cache.scrap=U(19);
  assert.ok(workOffer(s,b2,'Strip').trust<0);assert.ok(workOffer(s,b2,'Restore').trust>0);
  b.motivation=150;rejected(c,{type:'Strip',bandId:b.id},/motivation/);
  order('Coerce');const trust=b.needs.trust;order('Strip');assert.equal(b.order.daysLeft,1);
  assert.ok(b.needs.trust<trust&&b.resentment===100);finish();
  const tech=s.factions.tex_bos.ideas.at(-1);assert.equal(tech.id,'reclamation');
  assert.deepEqual(reload(s),s);
  const alter=fn=>{const x=structuredClone(s);fn(x);assert.throws(()=>reload(x),/Inconsistent/)};
  alter(x=>x.regions.greenville.field.sponsor='fake');
  alter(x=>x.regions.greenville.field.day=364);
  alter(x=>x.regions.greenville.field.status='taken');
  alter(x=>x.regions.dallas.field=x.regions.greenville.field);
  alter(x=>x.factions.tex_bos.ideas.at(-1).cost.scrap=0);
  alter(x=>x.bands[0].order={type:'Restore',targetRegionId:'greenville',legDays:2,daysLeft:1});
});
