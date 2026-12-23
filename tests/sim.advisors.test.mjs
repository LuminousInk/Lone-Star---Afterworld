import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {validate} from '../src/sim/validate.mjs';
import {bandsOf,capital,assetsAt} from '../src/sim/world.mjs';
import {power} from '../src/sim/combat.mjs';
import {tick,advance} from '../src/sim/tick.mjs';
import {pride,socialTargets,sustain} from '../src/sim/bands.mjs';
import {scavenge,production,forecast,ambushRisk} from '../src/sim/economy.mjs';
import {LEGENDS,legendIds,contactReady,OFFICES,TASKS,rank,service,objective,bonus,researchFee,appointed} from '../src/sim/legends.mjs';
import {advisorDay,amends} from '../src/sim/advisors.mjs';
import {looks} from '../src/sim/appearances.mjs';
import {U} from '../src/sim/constants.mjs';
import {trigger} from '../src/sim/ideas.mjs';
import {FACTIONS} from '../src/sim/canon_texas.mjs';

const action=(id,task,options={})=>({type:'Advisor',advisor:id,task,...options});
const run=(s,c)=>{
  const original=serialize(s);
  assert.equal(explain(s,c),'',JSON.stringify(c)+' '+explain(s,c));
  assert.equal(serialize(s),original);
  assert.deepEqual(issue(s,c),{ok:true,reason:''});
};
const hire=(s,id,terms='paid')=>run(s,action(id,'hire',{terms}));
const post=(s,id)=>run(s,action(id,'appoint'));
const employ=(s,id,terms='paid')=>{hire(s,id,terms);post(s,id)};
const invalid=(s,c,why,actor=s.player)=>{
  const original=serialize(s);
  assert.match(explain(s,c,actor),why);
  assert.equal(issue(s,c,actor).ok,false);
  assert.equal(serialize(s),original);
};
function fallback(id,terms){
  const s=newGame(2077,'tex_bos');
  s.day=41;
  capital(s).stock.caps=U(500);
  if(id)employ(s,id,terms);
  return s;
}
function restore(s){
  const fresh=deserialize(serialize(s));
  assert.equal(stateHash(s),stateHash(fresh));
  assert.deepEqual(fresh,s);
  return fresh;
}
function day(s){
  if(s.crisis){
    const choice=s.crisis.choices.findIndex((_,i)=>!explain(s,{type:'CrisisChoice',choice:i}));
    run(s,{type:'CrisisChoice',choice});
  }
  assert.equal(tick(s),true);
}
test('every launch preserves its leaders, starting equipment and hash when the radio is only read',()=>{
  assert.equal(legendIds.length,13);
  assert.equal(new Set(legendIds.map(id=>LEGENDS[id].name)).size,13);
  assert.deepEqual(new Set(legendIds),new Set(Object.keys(looks).filter(id=>!['patrol','recon','foundry'].includes(id))));
  for(const player of FACTIONS){
    const s=newGame(2077,player),before=serialize(s);
    for(const id of legendIds){
      const p=LEGENDS[id];assert(OFFICES[p.post]);assert(TASKS[p.contract]);
      assert.equal(contactReady(s,id),false);
      assert.equal(bonus(s,id),0);
      assert.equal(objective(s,id).progress,0);
      assert(explain(s,action(id,'hire',{terms:'paid'})));
    }
    assert.equal(Object.hasOwn(s,'advisors'),false);
    assert.equal(serialize(s),before);
  }
});

test('Eden to Brady to Ballinger is an actual opening with a promise, two office days, a new Idea and intact medics',()=>{
  const s=newGame(2077,'eden'),[watch,medics]=bandsOf(s);
  const go=targetRegionId=>run(s,{type:'Move',bandId:watch.id,targetRegionId});
  const oldFuel=watch.gear.fuel;
  go('brady');assert.equal(advance(s,2),2);
  assert.equal(watch.gear.fuel,oldFuel-1);assert.equal(watch.regionId,'brady');
  assert.equal(stateHash(s),'f916b1605d79fe02');
  assert.equal(watch.needs.shelter,555);
  assert(contactReady(s,'scout'));assert.equal(watch.pride,U(35));
  const capitalCaps=capital(s).stock.caps,streams={...s.rng};
  employ(s,'scout','oath');
  assert.equal(capital(s).stock.caps,capitalCaps);assert.deepEqual(s.rng,streams);
  assert.equal(s.advisors.roster.scout.due,16);
  assert.equal(s.factions.eden.council,watch.id);
  const before=restore(s);
  go('ballinger');advance(s,2);
  assert.equal(medics.regionId,'junction');assert.equal(watch.gear.fuel,6);
  assert.equal(watch.pride,U(79));assert(s.factions.eden.ideas.find(i=>i.id==='irrigation').unlocked);
  assert.equal(s.advisors.roster.scout.terms,'kept');assert.equal(service(s.advisors.roster.scout),9);
  run(before,{type:'Move',bandId:watch.id,targetRegionId:'ballinger'});advance(before,2);
  assert.equal(stateHash(s),stateHash(before));restore(s);
  assert.equal(tick(s),true);assert.equal(rank(s.advisors.roster.scout),1);
});

test('all paid retainers cost the listed local caps exactly once and never grant armor or displace a canon leader',()=>{
  for(const id of legendIds){
    const s=fallback(),town=capital(s),f=s.factions[s.player],copies=structuredClone(s.bands);
    const money=town.stock.caps,store=structuredClone(town.stock),seat=f.council,streams={...s.rng};
    hire(s,id);assert.equal(bonus(s,id),0);
    invalid(s,action(id,'hire',{terms:'oath'}),/Already/);
    post(s,id);
    assert.equal(bonus(s,id),LEGENDS[id].values[0]);
    assert.equal(bonus(s,id,'alamo'),0);
    assert.deepEqual(town.stock,{...store,caps:money-U(LEGENDS[id].fee)});
    assert.equal(f.council,seat);assert.deepEqual(s.bands,copies);assert.deepEqual(s.rng,streams);
    restore(s);
  }
});

test('appointments rotate by portfolio, keep XP, never stack and cannot cycle for free actions',()=>{
  const s=fallback('scout');
  for(const id of ['t51','marshal','flint'])hire(s,id);
  post(s,'t51');post(s,'marshal');
  invalid(s,action('flint','appoint'),/day 44/);
  invalid(s,action('scout','relieve'),/day 44/);
  for(let i=0;i<3;i++){advisorDay(s);s.day++}
  post(s,'flint');assert.equal(bonus(s,'scout'),0);
  assert.equal(bonus(s,'flint'),7);assert(appointed(s,'t51')&&appointed(s,'marshal'));
  assert.equal(s.advisors.roster.scout.days,3);
  for(let i=0;i<3;i++){advisorDay(s);s.day++}
  run(s,action('flint','relieve'));assert.equal(bonus(s,'flint'),0);
  post(s,'scout');
  assert.equal(s.advisors.roster.scout.days,3);
  restore(s);
});

test('a promise can be kept on its last day, missed promises suspend service, restitution never grants a second lesson',()=>{
  for(const kept of [false,true]){
    const s=fallback('scout','oath'),r=s.advisors.roster.scout,stock=capital(s).stock;
    for(let i=0;i<13;i++){advisorDay(s);s.day++;assert.equal(r.terms,'oath')}
    const b=bandsOf(s)[0],lesson=action('scout','teach',{bandId:b.id});
    run(s,lesson);assert.equal(b.pride,U(25));assert.equal(b.loyalty,U(5));assert.equal(b.recent.explore,25);
    if(kept)s.factions.tex_bos.seen.push('waco');
    advisorDay(s);s.day++;assert.equal(r.terms,kept?'kept':'broken');
    assert.equal(service(r),kept?21:14);
    if(!kept){
      assert(!appointed(s,'scout'));invalid(s,action('scout','appoint'),/amends/);
      const before=stock.caps;run(s,action('scout','settle'));
      assert.equal(stock.caps,before-U(amends('scout')));post(s,'scout');
      invalid(s,action('scout','settle'),/no broken/);
    }
    invalid(s,lesson,/already taught/);restore(s);
  }
});

test('all thirteen oaths measure new work and each falls back to a dated radio appearance',()=>{
  for(const id of legendIds){
    const s=fallback(),f=s.factions[s.player],info=LEGENDS[id],task=TASKS[info.contract];
    s.day=info.radio-1;assert(!contactReady(s,id));s.day++;assert(contactReady(s,id));
    employ(s,id,'oath');
    const r=s.advisors.roster[id];
    assert.equal(objective(s,id).progress,0);
    if(task.metric){
      if(info.contract==='trail'||info.contract==='longTrail')f.seen.push(...['waco','austin'].slice(0,task.need));
      else if(info.contract==='research'){trigger(s,s.player,'river','test');f.ideas.find(i=>i.unlocked).researched=true}
      else f.stats[({custom:'customs',trade:'trades',salvage:'scavenges'})[info.contract]]++;
      advisorDay(s);s.day++;
    }else{
      for(let j=0;j<task.need;j++){advisorDay(s);s.day++}
    }
    assert.equal(r.terms,'kept',id);assert.equal(objective(s,id).progress,task.need);
    restore(s);
  }
});

test('an oath can fail while the traveler is off duty and the last 13 days only allow paid offers',()=>{
  const s=fallback();hire(s,'witch','oath');
  for(const b of bandsOf(s))b.hunger=1;
  for(let i=0;i<14;i++){advisorDay(s);s.day++}
  assert.equal(s.advisors.roster.witch.terms,'broken');assert.equal(service(s.advisors.roster.witch),0);
  s.day=353;invalid(s,action('halo','hire',{terms:'oath'}),/remain/);hire(s,'halo');
  restore(s);
});

test('rank progression is based on service. A single capital lesson triggers a real choice of three Customs',()=>{
  const s=fallback('warden'),r=s.advisors.roster.warden,[b]=bandsOf(s);
  const teach=action('warden','teach',{bandId:b.id});
  invalid(s,teach,/Veteran/);
  for(let i=0;i<30;i++){
    assert.equal(rank(r),i<10?0:1);advisorDay(s);s.day++;
  }
  assert.equal(rank(r),2);assert.equal(bonus(s,'warden'),8);
  b.regionId='waco';invalid(s,teach,/idle/);b.regionId=s.factions[s.player].capital;
  pride(s,b,82,'guard');run(s,teach);assert.equal(b.pride,1000);assert.equal(b.offers.length,3);
  restore(s);invalid(s,teach,/already/);
});

test('Field posts affect only their claimed task and do not cancel ammunition or fuel rules',()=>{
  const s=fallback(),[b]=bandsOf(s);
  const prior=[power(s,b),power(s,b,true)];
  employ(s,'mohawk');
  assert(power(s,b)>prior[0]);assert.equal(power(s,b,true),prior[1]);
  b.gear.ammo=0;const empty=power(s,b);
  s.day+=3;run(s,action('mohawk','relieve'));assert.equal(power(s,b),empty);
  b.gear.ammo=8;employ(s,'duelist');assert(power(s,b,true)>prior[1]);assert.equal(power(s,b),prior[0]);
  const r=fallback(),q=bandsOf(r)[0],loc=q.regionId;
  r.regions[loc].raid=5;
  const risk=ambushRisk(r,q,loc);employ(r,'ribbon');
  assert.equal(ambushRisk(r,q,loc),Math.max(0,risk-6));
  const t=fallback('flint'),[a]=bandsOf(t);
  a.regionId='brady';a.needs.shelter=555;sustain(t,a);assert.equal(a.needs.shelter,625);
});

test('People posts affect health and social targets only under their stated conditions',()=>{
  const s=fallback('warden'),f=s.factions.tex_bos,[b]=bandsOf(s),t=capital(s);
  const trust=()=>socialTargets(f,b,t,s).trust-socialTargets(f,b,t).trust;
  assert.equal(trust(),40);b.isDominated=true;assert.equal(trust(),0);b.isDominated=false;
  s.day+=3;employ(s,'halo');b.order.type='Scavenge';
  assert.equal(socialTargets(f,b,t,s).standing-socialTargets(f,b,t).standing,50);
  for(const id of ['witch','marshal']){
    const game=fallback(),g=bandsOf(game)[0];
    g.health=620;g.resentment=122;
    const twin=structuredClone(game);employ(game,id);
    sustain(game,g);sustain(twin,bandsOf(twin)[0]);
    const other=bandsOf(twin)[0];
    assert.equal(g.health-other.health,id==='witch'?5:0);
    assert.equal(other.resentment-g.resentment,id==='marshal'?7:0);
  }
});

test('Works posts agree with production previews, market stock and the exact research debit',()=>{
  for(const id of ['t51','ranger']){
    const s=fallback(),t=capital(s),base=production(s,t),before=forecast(s,t),stock={...t.stock};
    employ(s,id);const now=production(s,t);
    assert.equal(now.scrap-base.scrap,id==='t51'?5:0);
    assert.equal(now.water-base.water,id==='ranger'?4:0);
    assert.equal(now.rations-base.rations,id==='ranger'?4:0);
    assert.notDeepEqual(forecast(s,t),before);assert.equal(t.stock.powerArmor,stock.powerArmor);
  }
  const s=fallback('oracle'),t=capital(s),f=s.factions[s.player];
  trigger(s,s.player,'river','Brazos');
  const item=f.ideas.find(i=>i.id==='irrigation'),cost=researchFee(s,f,item);
  assert.equal(item.cost.caps-cost,U(2));t.stock.caps=cost;
  run(s,{type:'Research',idea:'irrigation'});assert.equal(t.stock.caps,0);restore(s);
  const base=fallback(),other=structuredClone(base);employ(other,'rose');
  for(const v of [base,other])scavenge(v,bandsOf(v)[0]);
  assert.equal(capital(other).stock.scrap-capital(base).stock.scrap,U(2));
  const b=bandsOf(other)[0];other.regions[b.regionId].salvage=0;
  const old=assetsAt(other,b.regionId,other.player).scrap;scavenge(other,b);assert.equal(capital(other).stock.scrap,old);
});

test('malformed orders, unaffordable offers and rehashed impossible appointments cannot change the campaign',()=>{
  const s=fallback('t51');
  for(const id of ['toString','__proto__','constructor','recon','',{id:'rose'},null]){
    invalid(s,action(id,'hire',{terms:'paid'}),/Unknown advisor/);
  }
  invalid(s,action('rose','hire',{terms:'paid'}),/player/,'shale');
  invalid(s,action('rose','hire',{terms:'other'}),/Choose/);
  capital(s).stock.caps=1;invalid(s,action('rose','hire',{terms:'paid'}),/caps/);
  const modify=[
    a=>a.posts.field.id='t51',a=>a.posts.works.id='rose',a=>a.posts.works.opens=1000,
    a=>a.roster.t51.days+=55,a=>a.roster.t51.terms='kept',a=>a.roster.t51.taught=true,
    a=>a.roster.t51.terms='broken',a=>a.roster.t51.joined=.5,a=>a.roster.t51.extra=1,
    a=>a.roster.fake={...a.roster.t51},a=>a.posts.people=null
  ];
  for(const edit of modify){
    const b=structuredClone(s);edit(b.advisors);
    assert.throws(()=>validate(b));
    assert.throws(()=>deserialize(serialize(b)));
  }
});

test('crises interrupt office service. Full days and hash-based saves agree after 40 days with three active posts',()=>{
  const s=newGame(2077,'eden');
  for(let n=0;n<15;n++)day(s);
  const resolveNow=()=>{if(s.crisis)run(s,{type:'CrisisChoice',choice:s.crisis.choices.findIndex((_,i)=>!explain(s,{type:'CrisisChoice',choice:i}))})};
  resolveNow();employ(s,'scout','oath');employ(s,'witch','oath');employ(s,'rose','paid');
  let twin=restore(s);
  for(let n=0;n<40;n++){
    if(s.crisis){
      const before=serialize(s);assert.equal(tick(s),false);
      invalid(s,action('scout','relieve'),/crisis/);assert.equal(serialize(s),before);
    }
    day(s);day(twin);
    assert.equal(stateHash(twin),stateHash(s));twin=restore(twin);
  }
  assert.equal(s.advisors.roster.scout.terms,'broken');
  assert.equal(s.advisors.roster.witch.terms,'kept');assert.equal(rank(s.advisors.roster.witch),2);
});
