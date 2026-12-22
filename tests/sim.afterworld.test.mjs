import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {U,NEEDS,GEAR,level,knows,gear} from '../src/sim/constants.mjs';
import {} from '../src/sim/canon_texas.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {bandsOf,townAt,capital,free,unity} from '../src/sim/world.mjs';
import {sustain,pride,mood,needWeights,socialTargets} from '../src/sim/bands.mjs';
import {advanceOrder} from '../src/sim/orders.mjs';
import {resolveBattle,power} from '../src/sim/combat.mjs';
import {produce,production,intercept} from '../src/sim/economy.mjs';
import {think} from '../src/sim/ideas.mjs';
import {climate,events} from '../src/sim/crises.mjs';
import {advance,tick} from '../src/sim/tick.mjs';
import {aiTurn} from '../src/sim/ai.mjs';

function setup(id='tex_bos',seed=71){
  const s=newGame(seed,id),f=s.factions[id],t=capital(s),[b,b2]=bandsOf(s);
  const act=(type,params={})=>{
    const result=issue(s,{type,bandId:b.id,...params});assert.ok(result.ok,type+' '+result.reason);return result;
  };
  function travel(type,targetRegionId,params={}){
    act(type,{targetRegionId,...params});
    for(let i=0;!free(b)&&i<100;i++)advanceOrder(s,b);
    assert.ok(free(b));
  }
  return {s,b,b2,t,f,act,travel};
}
test('a journey reveals only visited regions and a river idea on arrival, never when queued',()=>{
  const {s,f,b,act}=setup();act('Move',{targetRegionId:'waco'});
  assert.deepEqual(f.seen,['dallas']);assert.ok(!f.ideas.some(i=>i.unlocked));
  advanceOrder(s,b);assert.equal(b.regionId,'dallas');
  advanceOrder(s,b);assert.equal(b.regionId,'waco');assert.ok(f.seen.includes('waco'));
  const i=f.ideas.find(x=>x.id==='irrigation');assert.ok(i.unlocked&&!i.researched);
  assert.equal(i.source,'Brazos River');assert.ok(!f.seen.includes('hood'));
  const before=capital(s).stock.scrap;
  act('Research',{idea:'irrigation'});assert.equal(capital(s).stock.scrap,before-i.cost.scrap);
  for(let n=0;n<i.cost.days;n++)think(s,f);
  assert.ok(knows(f,'irrigation'));assert.equal(f.research,null);
});
test('military salvage opens a prerequisite chain and places loose supplies at the ruin',()=>{
  const {s,f,b,t,act,travel}=setup('lon_star');travel('Move','dyess');
  assert.equal(f.ideas.find(i=>i.id==='armor').unlocked,false);
  const suits=b.gear.powerArmor,stock=t.stock.scrap;travel('Scavenge','dyess');
  assert.ok(b.gear.powerArmor>suits);assert.ok(s.regions.dyess.cache.scrap>0);assert.equal(t.stock.scrap,stock);
  assert.ok(f.ideas.find(i=>i.id==='armor').unlocked);
  assert.match(explain(s,{type:'Research',idea:'armor'}),/Machine Tooling/);
  act('Research',{idea:'tooling'});for(let i=0;i<6;i++)think(s,f);act('Research',{idea:'armor'});
});
test('contact, weather survival and a real mutant engagement produce distinct field reports',()=>{
  const {s,f,b,travel}=setup('alamo');travel('Move','austin');
  assert.ok(f.ideas.find(i=>i.id==='convoys').unlocked);
  assert.ok(!f.ideas.find(i=>i.id==='heavy').unlocked);
  travel('Attack','austin');assert.ok(f.ideas.find(i=>i.id==='heavy').unlocked);
  assert.ok(f.ideas.find(i=>i.id==='integration').unlocked);
  s.weather={type:'Drought',left:1,next:180};climate(s);assert.ok(f.ideas.find(i=>i.id==='rationing').unlocked);
});
test('100 Pride draws three weighted choices. A frequently practiced custom reaches III and is retired',()=>{
  const {s,b,act}=setup();b.traumas.push('Rad-Scarred');
  for(let n=1;n<=3;n++){
    pride(s,b,100,'salvage');assert.equal(new Set(b.offers).size,3);assert.equal(b.offers[0],'scav');
    act('Custom',{custom:'scav'});assert.equal(level(b,'scav'),n);assert.equal(b.pride,0);
  }
  pride(s,b,100,'salvage');assert.ok(!b.offers.includes('scav'));
});
test('all seven needs react to conditions and mood thresholds flip under coercion',()=>{
  const {s,b,t,act}=setup();assert.deepEqual(Object.keys(b.needs),NEEDS);
  const base=needWeights(s,b);
  s.weather.type='Drought';s.regions.dallas.raid=5;b.health=500;
  assert.ok(needWeights(s,b).hydration>base.hydration);assert.ok(needWeights(s,b).security>base.security);
  assert.ok(needWeights(s,b).medicine>base.medicine);
  const standard=['Disgruntled','Discontent','Willing','Inspired'],dominated=['Rebellious','Restive','Coerced','Dominated'];
  for(const [i,n] of [0,25,50,80].entries()){
    b.motivation=U(n);assert.equal(mood(b),standard[i]);act('Coerce');assert.equal(mood(b),dominated[i]);act('Coerce');
  }
  t.stock.water=b.pack.water=0;const h=b.health;sustain(s,b);assert.ok(b.health<h&&b.needs.hydration<760);
  for(let i=0;i<3;i++)sustain(s,b);
  t.stock.water=U(48);sustain(s,b);assert.ok(b.traumas.includes('Survived Famine'));
});
test('Council orders change political needs and direct coercion can provoke armed mutiny',()=>{
  const {s,b,b2,t,f,act}=setup();
  const pre=socialTargets(f,b2,t);act('Law',{slot:1,choice:1});
  const post=socialTargets(f,b2,t);assert.ok(post.trust<pre.trust&&post.standing<pre.standing);
  assert.match(explain(s,{type:'Law',slot:0,choice:1}),/reconvenes/);
  act('Seat',{bandId:b2.id});assert.equal(f.council,b2.id);
  act('Gift');assert.ok(b.privilege>0);
  act('Coerce');b.resentment=999;const health=b2.health;
  sustain(s,b);assert.equal(b.pop,0);assert.equal(f.stats.mutinies,1);assert.ok(b2.health<health);
});
test('workshop and equipment transfers conserve physical items, with finite ammo and fuel',()=>{
  const {s,b,t,act}=setup();const start=t.stock.ammo;
  act('Manufacture',{regionId:'dallas',item:'ammo'});assert.equal(t.stock.scrap,U(48-GEAR.ammo.scrap));
  produce(s,t);assert.equal(t.stock.ammo,start);produce(s,t);assert.equal(t.stock.ammo,start+GEAR.ammo.amount);
  const total=t.stock.ammo+b.gear.ammo;
  act('Equip',{item:'ammo',amount:7});act('Equip',{item:'ammo',amount:-8});assert.equal(t.stock.ammo+b.gear.ammo,total);
  const armed=power(s,b),old=t.stock.powerArmor;b.gear.ammo=b.gear.fuel=0;
  assert.ok(power(s,b)<armed/2);assert.equal(t.stock.powerArmor,old);
  act('Equip',{item:'ammo',amount:4});act('Equip',{item:'fuel',amount:2});
  b.regionId='sweetwater';resolveBattle(s,b,'abilene');
  assert.equal(b.gear.ammo,0);assert.equal(b.gear.fuel,0);assert.equal(s.battles.length,1);
});
test('ten suits of armor decisively improve the same armed 25-person band',()=>{
  const {s,b}=setup();b.pop=25;b.gear=gear([25,0,0,0,10,10,0]);
  const plain=power(s,b);b.gear.powerArmor=10;assert.ok(power(s,b)>plain*2);
});
test('migrating carries a share of real inventory, establishes a new valley capital and enables deliveries',()=>{
  const {s,b,f,t,act,travel}=setup();travel('Move','waco');travel('Move','dallas');
  const food=t.stock.rations,metal=t.stock.scrap;
  travel('Migrate','waco',{makeCapital:true});const newHome=capital(s);
  assert.equal(f.capital,'waco');assert.equal(b.regionId,'waco');
  assert.equal(newHome.stock.rations+t.stock.rations,food);assert.equal(newHome.stock.scrap+t.stock.scrap,metal-200);
  const before=t.stock.water;s.regions.dallas.threat=s.regions.waco.threat=0;
  travel('Convoy','dallas',{item:'water',amount:5});
  assert.equal(t.stock.water,before+50);assert.equal(b.regionId,'waco');
  assert.match(explain(s,{type:'Build',regionId:'waco',item:'cistern'}),/scrap/);
  travel('Scavenge','waco');act('Build',{regionId:'waco',item:'cistern'});const prior=production(s,newHome).water;
  for(let i=0;i<5;i++)produce(s,newHome);assert.equal(production(s,newHome).water,prior+40);
});
test('a caravan buys gear, gains reputation and can be physically intercepted',()=>{
  const {s,f,t,b,travel,act}=setup('lon_star');
  travel('Move','worth');travel('Move','dallas');travel('Move','abilene');
  for(const a of Object.values(s.regions))a.threat=0;
  const before=t.stock.laserRifles;
  act('Convoy',{targetRegionId:'dallas',item:'caps',amount:32,purchase:'laserRifles'});
  assert.equal(t.stock.caps,U(174-32));assert.equal(b.order.cargo.caps,U(32));
  while(!free(b))advanceOrder(s,b);
  assert.ok(t.stock.laserRifles>before);assert.ok(f.relations.tex_bos>35);assert.equal(f.stats.trades,1);
  travel('Move','sweetwater');travel('Move','abilene');
  act('Convoy',{targetRegionId:'sweetwater',item:'ammo',amount:12});b.regionId='sweetwater';
  for(let n=0;!f.stats.intercepts&&n<20;n++)intercept(s,b,b.order);
  assert.ok(b.order.cargo.ammo<12&&s.regions.sweetwater.raid);assert.ok(b.traumas.includes('Ambushed'));
});
test('three signed trade nodes with high trust and motivation require 30 uninterrupted days',()=>{
  const {s,f,b,t,act,travel}=setup('lon_star');
  f.ideas.find(i=>i.id==='convoys').researched=true;t.stock.caps=5000;
  f.relations.tex_bos=50;f.relations.austin=50;
  travel('Move','worth');travel('Move','dallas');act('Charter');
  travel('Move','waco');travel('Move','austin');act('Charter');travel('Move','abilene');
  assert.equal(unity(s).nodes.length,3);
  for(const band of bandsOf(s)){band.motivation=900;band.needs.trust=950;band.loyalty=200}
  tick(s);assert.equal(f.unionDays,1);
  if(s.crisis)act('CrisisChoice',{choice:0});
  b.motivation=100;tick(s);assert.equal(f.unionDays,0);b.motivation=920;
  for(let day=1;day<=30;day++){
    if(s.crisis)act('CrisisChoice',{choice:0});
    tick(s);if(day<30)assert.equal(s.result,null);
  }
  assert.ok(s.result.victory);assert.equal(s.result.cause,'republic');
});
test('Day 6 moral choice pauses time. Different choices yield different follow-up crises',()=>{
  const {s}=setup();assert.equal(advance(s,30),6);assert.equal(s.crisis.id,'orthodoxy');
  const other=deserialize(serialize(s));const day=s.day;
  assert.equal(tick(s),false);assert.equal(s.day,day);
  issue(s,{type:'CrisisChoice',choice:0});issue(other,{type:'CrisisChoice',choice:1});
  assert.notEqual(capital(s).stock.powerArmor,capital(other).stock.powerArmor);
  assert.equal(s.effects[0].type,'inspection');assert.equal(other.effects[0].type,'petition');
  for(const x of [s,other]){x.day=x.effects[0].due;events(x);assert.ok(['inspection','petition'].includes(x.crisis.id))}
});
test('the vault requires on-site scavenging and one branch leads to a quarantine',()=>{
  const {s,b,act,travel}=setup();travel('Move','worth');events(s);assert.equal(s.crisis,null);
  travel('Scavenge','worth');events(s);assert.equal(s.crisis.id,'vault');
  act('CrisisChoice',{choice:1});assert.equal(s.effects[0].type,'quarantine');
});
test('asymmetric demands, real tribute payments, defiance and a legal inbound Dominion march',()=>{
  for(const origin of ['tex_bos','shale']){
    const {s,t,act}=setup(origin);const d=s.dominion;
    assert.ok(d.day>=90&&d.day<=150);s.day=d.day;events(s);
    assert.equal(s.crisis.id,origin==='shale'?'coalition':'dominion');
    act('CrisisChoice',{choice:1});assert.ok(d.tribute);
    s.day=d.next;const start=t.stock.caps;events(s);assert.equal(t.stock.caps,start-200);
    if(s.crisis)act('CrisisChoice',{choice:0});act('Resist');assert.ok(!d.tribute);
    s.day=d.next;aiTurn(s,d.id);
    assert.ok(bandsOf(s,d.id).some(b=>b.order.type==='Attack'&&b.order.targetRegionId===t.regionId));
  }
});
test('the war, year, starvation and total mutiny endings have independent verdicts',()=>{
  const win=setup();win.s.dominion.active=true;townAt(win.s,'stockton').owner=win.f.id;tick(win.s);
  assert.equal(win.s.result.cause,'dominion');
  const year=setup();year.s.day=365;year.f.renown=2000;tick(year.s);assert.equal(year.s.result.cause,'year');assert.ok(year.s.result.victory);
  const lost=setup();for(const b of bandsOf(lost.s)){b.health=1;b.pack.water=0}
  lost.s.weather={type:'Rad-storm',left:4,next:150};tick(lost.s);assert.equal(lost.s.result.cause,'collapse');
  const riot=setup();for(const b of bandsOf(riot.s)){b.isDominated=true;b.resentment=999}
  tick(riot.s);assert.equal(riot.s.result.cause,'mutiny');assert.equal(riot.s.result.victory,false);
});

test('starting needs reflect the seed, equipment and seat. Luxury effects follow norms and decay gradually',()=>{
  const {s,b,b2,f,t,act}=setup();
  assert.ok(new Set(Object.values(b.needs)).size>4);
  assert.notEqual(b.needs.medicine,b2.needs.medicine);
  assert.equal(b.needs.standing,socialTargets(f,b,t).standing);
  assert.equal(b.needs.trust,socialTargets(f,b,t).trust);
  const caps=t.stock.caps;
  act('Gift');act('Gift',{bandId:b2.id});
  assert.equal(t.stock.caps,caps-U(20));
  assert.ok(b.loyalty>0&&b.privilege>0);
  const unity=setup('austin');unity.act('Gift');
  assert.ok(unity.b.loyalty>b.loyalty&&unity.b.privilege<b.privilege);
  b.privilege=-95;sustain(s,b);assert.equal(b.privilege,-92);
});

test('trade payments and purchases debit a physical market. An exhausted vendor cannot sell again',()=>{
  const {s,t,travel,b}=setup('lon_star');
  travel('Move','worth');travel('Move','dallas');travel('Move','abilene');
  for(const a of Object.values(s.regions))a.threat=0;
  const shop=townAt(s,'dallas').market;
  shop.powerArmor=1;
  const caps=shop.caps+t.stock.caps,armor=shop.powerArmor+t.stock.powerArmor;
  travel('Convoy','dallas',{item:'caps',amount:52,purchase:'powerArmor'});
  assert.equal(shop.powerArmor,0);assert.equal(t.stock.powerArmor,armor);
  assert.equal(shop.caps+t.stock.caps,caps);
  assert.match(explain(s,{type:'Convoy',bandId:b.id,targetRegionId:'dallas',item:'caps',amount:52,purchase:'powerArmor'}),/sold out/);
  travel('Convoy','dallas',{item:'water',amount:10});
  assert.equal(shop.caps+t.stock.caps,caps);
});
