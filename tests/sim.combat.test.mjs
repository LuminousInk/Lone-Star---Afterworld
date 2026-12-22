import test from 'node:test';
import assert from 'node:assert/strict';
import {camp} from './fixture.mjs';
import {power,shortages,resolveBattle} from '../src/sim/combat.mjs';
import {bandsOf,townAt} from '../src/sim/world.mjs';
import {aiTurn} from '../src/sim/ai.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {events} from '../src/sim/crises.mjs';
import {tick} from '../src/sim/tick.mjs';
import {surveyUtility} from '../src/sim/utility.mjs';

test('a supply line at zero costs exactly 45% per relevant supply. Unequipped units avoid a spurious penalty',()=>{
  const {s,b}=camp();const full=power(s,b),one=Math.floor(full*.55),two=Math.floor(one*.55);
  b.gear.ammo=0;assert.deepEqual(shortages(b),['ammo']);assert.equal(power(s,b),one);
  b.gear.fuel=0;assert.equal(power(s,b),two);
  b.gear.ammo=4;assert.deepEqual(shortages(b),['fuel']);assert.equal(power(s,b),one);
  b.gear.powerArmor=b.gear.scrapBikes=0;assert.deepEqual(shortages(b),[]);
  b.gear.ammo=b.gear.scrapRifles=b.gear.laserRifles=0;
  assert.deepEqual(shortages(b),[]);assert.ok(power(s,b)>0);
});
test('fighting expends every participating band’s ammunition and fuel while doctrine reduces consumption',()=>{
  const {s,f,b,move}=camp('alamo');move('austin');
  f.ideas.find(k=>k.id==='armor').researched=true;
  const opponents=bandsOf(s,'austin'),snap=[b,...opponents].map(x=>({...x.gear}));
  resolveBattle(s,b,'san_antonio');
  [b,...opponents].forEach((x,i)=>{
    assert.equal(x.gear.ammo,snap[i].ammo-4);assert.equal(x.gear.fuel,snap[i].fuel-(i?2:1));
    assert.ok(x.health<930);assert.ok(x.inCombat>0);
  });
  assert.equal(s.battles.length,1);assert.ok(f.wars.includes('austin'));assert.ok(s.factions.austin.wars.includes('alamo'));
  assert.ok(f.ideas.find(i=>i.id==='heavy').unlocked);
});
test('motivation, rank and physical suits change the same band’s strength independently',()=>{
  const {s,b}=camp();const base=power(s,b);
  b.gear.powerArmor+=9;const armored=power(s,b);assert.ok(armored>base);
  b.customs.push({id:'drill',level:3});const drilled=power(s,b);assert.ok(drilled>armored);
  b.motivation=100;assert.ok(power(s,b)<drilled);
});
test('a scout evaluates an unexplored road without reading secrets under the fog',()=>{
  const {s,b}=camp(),a=surveyUtility(s,b,'waco');
  s.regions.waco.threat=400;s.regions.waco.wanderer='unknown';s.regions.waco.raid=9;
  assert.equal(surveyUtility(s,b,'waco'),a);
  assert.equal(surveyUtility(s,b,'el_paso'),-Infinity);
});
test('the ultimatum grants the adversary a legal route to the capital without revealing Texas to the player',()=>{
  for(const origin of ['eden','tex_bos','shale']){
    const {s,f,t,order}=camp(origin);
    const d=s.dominion;assert.equal(d.id,origin==='shale'?'tex_bos':'shale');
    s.day=d.day;events(s);order('CrisisChoice',{choice:0});
    s.day=d.next;aiTurn(s,d.id);
    const unit=bandsOf(s,d.id).find(b=>b.order.type==='Attack');
    assert.equal(unit.order.targetRegionId,t.regionId);assert.equal(f.seen.length,1);
    assert.equal(d.attacks,1);
  }
});
test('capturing the opposing seat after mobilization ends the war in either direction',()=>{
  for(const id of ['lon_star','shale']){
    const {s}=camp(id);const d=s.dominion;s.day=d.day;events(s);
    assert.ok(issue(s,{type:'CrisisChoice',choice:0}).ok);
    townAt(s,id==='shale'?'dallas':'stockton').owner=id;
    tick(s);assert.equal(s.result.winner,id);assert.equal(s.result.cause,'dominion');
    assert.equal(tick(s),false);assert.ok(explain(s,{type:'Law',slot:1,choice:1}));
  }
});

test('mobilization converts finite scrap into defenses once and tribute protects the rival seat',()=>{
  for(const [id,target] of [['eden','stockton'],['shale','dallas']]){
    const {s,b,f,order}=camp(id);
    const d=s.dominion,t=townAt(s,target);
    f.seen.push(target);b.regionId=target;t.stock.scrap=734;
    const before=t.guard;s.day=d.day;events(s);
    assert.equal(t.stock.scrap,4);assert.equal(t.guard,before+55+4*73);
    const now=t.guard;events(s);assert.equal(t.guard,now);
    order('CrisisChoice',{choice:1});
    const c={type:'Attack',bandId:b.id,targetRegionId:target};
    assert.match(explain(s,c),/Renounce tribute/);
    order('Resist');assert.ok(issue(s,c).ok);
  }
});
test('a foreign band that takes the last player town wins even if a third party led the score',()=>{
  const {s,f,t,b,b2}=camp();
  s.factions.lon_star.renown=10000;t.guard=0;f.seen.push('waco');
  b.regionId='waco';b2.regionId='waco';
  const intruder=bandsOf(s,'shale')[0];intruder.regionId='dallas';
  s.factions.shale.seen.push('dallas');
  assert.ok(issue(s,{type:'Attack',targetRegionId:'dallas',bandId:intruder.id},'shale').ok);
  tick(s);
  assert.equal(s.result.cause,'collapse');assert.equal(s.result.winner,'shale');
  assert.equal(s.result.ranking[0].id,'lon_star');
});
