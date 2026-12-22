import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {issue} from '../src/sim/commands.mjs';
import {advanceOrder} from '../src/sim/orders.mjs';
import {bandsOf,declareWar} from '../src/sim/world.mjs';
import {NEEDS} from '../src/sim/constants.mjs';
import {motivationTerms,needWeights,reportedRaid,revoltChance,sustain} from '../src/sim/bands.mjs';

test('Recent attacks raise Security priority one surveyed road away, without leaking shrouded activity',()=>{
  const s=newGame(),f=s.factions.tex_bos,[b]=bandsOf(s);
  s.regions.waco.raid=4;s.regions.hood.raid=6;
  assert.equal(reportedRaid(s,b),null);assert.equal(needWeights(s,b).security,1);
  f.seen.push('hood');assert.equal(reportedRaid(s,b),null);
  f.seen.push('waco');assert.equal(reportedRaid(s,b),'waco');
  assert.equal(needWeights(s,b).security,2);
  const copy=deserialize(serialize(s));
  copy.regions.waco.raid=0;
  assert.equal(needWeights(copy,bandsOf(copy)[0]).security,1);
  s.regions.dallas.raid=1;assert.equal(reportedRaid(s,b),'dallas');
  s.regions.dallas.raid=0;
  s.regions.worth.raid=5;f.seen.push('worth');
  assert.equal(reportedRaid(s,b),'worth');
});
test('The crisis weight changes motivation in the direction of the weak need',()=>{
  const s=newGame(),f=s.factions.tex_bos,[b]=bandsOf(s);
  for(const k of NEEDS)b.needs[k]=800;
  b.needs.security=100;f.seen.push('waco');
  const plain=motivationTerms(b,needWeights(s,b));
  s.regions.waco.raid=3;
  assert.ok(motivationTerms(b,needWeights(s,b)).target<plain.target);
  s.weather.type='Drought';assert.equal(needWeights(s,b).hydration,4);
  b.health=563;b.loyalty=-13;b.needs.trust=456;b.motivation=467;
  const terms=motivationTerms(b,needWeights(s,b));
  assert.equal(terms.total,16);
  assert.equal(terms.health,-60);assert.equal(terms.loyalty,-5);
  assert.equal(terms.trust,-48);
  assert.equal(terms.target,terms.mean-113);
  assert.ok(Math.abs(terms.step)<=30);
  assert.equal(revoltChance(699),0);assert.equal(revoltChance(700),7);
  assert.equal(revoltChance(999),7);assert.equal(revoltChance(1000),100);
});
test('Daily motivation applies the same fixed-point result as the player breakdown',()=>{
  const s=newGame(),[b]=bandsOf(s);
  b.health=850;b.motivation=852;
  const m=b.motivation;
  sustain(s,b);
  const actual={...b,motivation:m};
  assert.equal(b.motivation-m,motivationTerms(actual,needWeights(s,actual)).step);
});
function arrive(s,b,id){
  const r=issue(s,{type:'Move',bandId:b.id,targetRegionId:id},b.factionId);
  assert.equal(r.ok,true,r.reason);
  for(let i=0;b.order.type!=='Idle'&&i<8;i++)advanceOrder(s,b);
  assert.equal(b.regionId,id);
}
const contacts=f=>f.ideas.filter(i=>i.unlocked&&i.triggerType==='contact');
test('Friendly parties meeting at an unoccupied ruin share discoveries and retain separate maps',()=>{
  const s=newGame(),[a]=bandsOf(s),[b]=bandsOf(s,'lon_star');
  arrive(s,b,'worth');
  assert.equal(contacts(s.factions.lon_star).length,0);
  arrive(s,a,'worth');
  for(const id of ['tex_bos','lon_star']){
    const f=s.factions[id];
    assert.equal(contacts(f).length,2);
    assert.deepEqual(contacts(f).map(i=>i.id),['convoys','doctrine']);
    assert.equal(contacts(f)[0].source.endsWith(id==='tex_bos'?b.name:a.name),true);
    assert.equal(f.seen.length,2);
    assert.ok(f.seen.includes('worth'));
  }
  assert.deepEqual(deserialize(serialize(s)),s);
});
test('An empty campsite, an enemy and an unacquainted party do not share plans',()=>{
  for(const condition of ['moving','war','stranger']){
    const s=newGame(),[a]=bandsOf(s),[b]=bandsOf(s,'lon_star');
    arrive(s,b,'worth');
    if(condition==='moving')assert.ok(issue(s,{type:'Move',bandId:b.id,targetRegionId:'abilene'},b.factionId).ok);
    if(condition==='war')declareWar(s,'tex_bos','lon_star');
    if(condition==='stranger'){
      s.factions.tex_bos.relations.lon_star=0;
      s.factions.lon_star.relations.tex_bos=0;
    }
    arrive(s,a,'worth');
    assert.equal(contacts(s.factions.tex_bos).length,0,condition);
    assert.equal(contacts(s.factions.lon_star).length,0,condition);
  }
});
