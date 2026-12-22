import {test} from 'node:test';
import assert from 'node:assert/strict';
import {camp} from './fixture.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {newGame,deserialize,serialize} from '../src/sim/state.mjs';
import {FACTIONS,REGIONS} from '../src/sim/canon_texas.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {tick} from '../src/sim/tick.mjs';
import {explain,issue} from '../src/sim/commands.mjs';
import {proposals,pledgeTerms,settlePledge} from '../src/sim/pledges.mjs';
import {advanceOrder} from '../src/sim/orders.mjs';
const reload=s=>deserialize(serialize(s));
const request=(b,x)=>({type:'Pledge',bandId:b.id,request:x});
function step(s,n){
  for(let i=0;i<n;i++){
    if(s.crisis)assert.ok(issue(s,{type:'CrisisChoice',choice:0}).ok);
    assert.ok(tick(s));
  }
}
function refuse(s,b,k,why){
  const cmd=request(b,k),txt=serialize(s);
  assert.match(explain(s,cmd),why);assert.equal(issue(s,cmd).ok,false);
  assert.equal(serialize(s),txt);
}
function accept(s,b,k){
  const r=issue(s,request(b,k));assert.ok(r.ok,r.reason+': '+k);
  assert.equal(b.pledge.key,k);assert.equal(b.pledge.count,0);
}
test('all 78 opening bands have two distinct requests and only free bands negotiate, with no side effects',()=>{
  const topics=new Set();
  for(const id of FACTIONS){
    const s=newGame(2077,id),before=serialize(s);
    for(const b of bandsOf(s)){
      const list=proposals(s,b);
      assert.equal(new Set(list.map(x=>x.key)).size,2);
      for(const x of list){
        topics.add(x.key);
        assert.deepEqual(pledgeTerms(x.key).task,x.task);
        if(b.isDominated)assert.match(explain(s,request(b,x.key)),/Release/);
        else assert.equal(explain(s,request(b,x.key)),'');
      }
    }
    assert.equal(serialize(s),before);
  }
  assert.ok(topics.size>=10);
});
test('leader, needs, equipment, site, norms and traumatic experience change proposals without looking through dust',()=>{
  const {s,b,b2,move}=camp();
  const keys=x=>proposals(s,x).map(a=>a.key);
  assert.deepEqual(keys(b),['watch','arm']);assert.notDeepEqual(keys(b),keys(b2));
  s.regions.greenville.field={day:1,sponsor:s.player,status:'stripped'};
  assert.deepEqual(keys(b),['watch','arm']);delete s.regions.greenville.field;
  refuse(s,b,'repair',/current/);
  move('greenville');assert.equal(keys(b)[0],'repair');
  move('dallas');b.traumas.push('Ambushed');assert.ok(keys(b).includes('freight'));
  b.hunger=1;assert.equal(keys(b)[0],'relief');
  b.hunger=0;b.gear.ammo=0;assert.equal(keys(b)[0],'arm');
  b.gear.ammo=10;b.prominentLeader.trait='Medic';b.health=500;assert.equal(keys(b)[0],'relief');
});
test('the watch must be consecutive and a reload halfway through has the same result',()=>{
  const {s,b,b2,order}=camp();
  accept(s,b,'watch');refuse(s,b,'arm',/already/);
  step(s,2);assert.equal(b.pledge.count,2);
  order('Scavenge');step(s,1);assert.equal(b.pledge.count,0);
  const twin=reload(s);
  step(s,8);step(twin,8);
  assert.deepEqual(b.lastPledge,{key:'watch',kept:true,day:11});
  assert.ok(!b.pledge&&!b2.lastPledge);
  assert.equal(stateHash(s),stateHash(twin));assert.ok(b.loyalty>0);
  refuse(s,b,'watch',/day 25/);assert.deepEqual(reload(s),s);
});
test('going out on the road resets watch even before the model arrives at the next site',()=>{
  const {s,b,order}=camp();
  accept(s,b,'watch');step(s,2);assert.equal(b.pledge.count,2);
  order('Move',{targetRegionId:'waco'});step(s,1);
  assert.equal(b.regionId,'dallas');assert.equal(b.pledge.count,0);
});
test('timed promises can be kept on the final day or broken by coercion, with memories and enforceable consequences',()=>{
  const {s,b,order}=camp();
  accept(s,b,'arm');const due=b.pledge.due;
  s.day=due-3;order('Equip',{item:'scrapRifles',amount:2});
  for(let i=0;i<4;i++){settlePledge(s,b);s.day++}
  assert.ok(b.lastPledge.kept);
  const c=camp();accept(c.s,c.b,'watch');const trust=c.b.needs.trust;
  c.order('Coerce');
  assert.equal(c.b.lastPledge.kept,false);assert.ok(c.b.traumas.includes('Broken Promise'));
  assert.equal(c.b.needs.trust,Math.max(0,trust-240));assert.equal(c.b.resentment,130);
  refuse(c.s,c.b,'watch',/Release/);assert.deepEqual(reload(c.s),c.s);
  const d=camp();accept(d.s,d.b,'arm');
  d.s.day=d.b.pledge.due;settlePledge(d.s,d.b);
  assert.equal(d.b.lastPledge.kept,false);assert.equal(d.b.resentment,130);
});
test('pledges count real work and never award discoveries made by another band or on a return journey',()=>{
  const {s,b,b2,move}=camp('lon_star');accept(s,b,'survey');
  move('sweetwater');assert.equal(b.pledge.count,1);move('abilene');assert.equal(b.pledge.count,1);
  const next=REGIONS.abilene.links.filter(k=>k!=='sweetwater');
  move(next[0]);
  settlePledge(s,b);assert.ok(b.lastPledge.kept);
  const t=camp('lon_star');accept(t.s,t.b,'survey');
  t.order('Move',{bandId:b2.id,targetRegionId:next[1]});t.finish(t.b2);
  assert.equal(t.b.pledge.count,0);
  const c=camp();c.move('greenville');accept(c.s,c.b,'repair');c.s.regions.greenville.cache.scrap=110;
  c.order('Restore');c.finish();settlePledge(c.s,c.b);assert.ok(c.b.lastPledge.kept);
  const d=camp();accept(d.s,d.b2,'salvage');d.s.regions.dallas.salvage=2;
  for(let n=0;n<2;n++){d.order('Scavenge',{bandId:d.b2.id});d.finish(d.b2);settlePledge(d.s,d.b2)}
  assert.ok(d.b2.lastPledge.kept);
});
test('a freight pledge requires a successful exchange and the return trip, and survives packing a mid-trip save',()=>{
  for(const valid of [true,false]){
    const {s,b,order,finish,move}=camp('lon_star');
    move('sweetwater');move('abilene');accept(s,b,'freight');
    s.regions.sweetwater.threat=0;s.regions.abilene.threat=0;
    const cache=s.regions.sweetwater.cache;cache.ammo=12;
    order('Convoy',{targetRegionId:'sweetwater',collect:true});
    if(!valid)for(const k in cache)cache[k]=0;
    while(!b.order.returning)advanceOrder(s,b);
    assert.equal(b.pledge.count,0);assert.equal(!!b.order.receipt,valid);assert.deepEqual(reload(s),s);
    finish();settlePledge(s,b);assert.equal(!!b.lastPledge?.kept,valid);
  }
});
test('a law or treatment pledge only advances on days the relevant conditions hold',()=>{
  const c=camp();accept(c.s,c.b2,'law-0-1');
  step(c.s,1);assert.equal(c.b2.pledge.count,0);
  c.order('Law',{slot:0,choice:1});step(c.s,5);assert.equal(c.b2.pledge.count,5);
  assert.equal(c.s.crisis.id,'orthodoxy');
  assert.match(explain(c.s,{type:'Law',slot:0,choice:0}),/crisis/);
  c.order('CrisisChoice',{choice:0});
  c.order('Law',{slot:0,choice:0});step(c.s,1);assert.equal(c.b2.pledge.count,0);
  const d=camp('austin');accept(d.s,d.b,'relief');
  d.b.gear.medStims=0;step(d.s,2);assert.equal(d.b.pledge.count,0);
  d.order('Equip',{item:'medStims',amount:2});step(d.s,5);assert.ok(d.b.lastPledge.kept);
});
test('load validation rejects fabricated rewards, impossible days, and fulfilled or coerced obligations',()=>{
  const {s,b}=camp();accept(s,b,'arm');
  for(const set of [x=>x.pledge.key='unknown',x=>x.pledge.day=99,x=>x.pledge.due=380,x=>x.pledge.count=4,
    x=>x.isDominated=true,x=>x.lastPledge={key:'arm',kept:true,day:1}]){
    const copy=structuredClone(s);set(copy.bands[0]);
    assert.throws(()=>reload(copy),/Inconsistent/);
  }
})
