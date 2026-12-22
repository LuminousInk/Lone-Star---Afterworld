import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {bandsOf,capital,townAt,pathTo,unity} from '../src/sim/world.mjs';
import {NODES,FACTIONS} from '../src/sim/canon_texas.mjs';
import {knows,U} from '../src/sim/constants.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {charterCost,charterHolder,prospects,proposeCargo} from '../src/sim/markets.mjs';
import {marketOrder,extendSurvey} from '../src/sim/market-order.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {tick} from '../src/sim/tick.mjs';
import {stateHash} from '../src/sim/hash.mjs';

function setup(id='eden'){
  const s=newGame(2077,id),f=s.factions[id],home=capital(s);
  const [b,guard]=bandsOf(s);
  const card=k=>prospects(s,f,b.regionId).find(p=>p.id===k);
  const order=(type,targetRegionId,other={})=>({type,targetRegionId,bandId:b.id,...other});
  const go=(...args)=>issue(s,order(...args)).ok;
  return {s,f,home,b,guard,card,order,go};
}

test('trade surveys expose only the first unsurveyed stop from each of 39 starts',()=>{
  for(const id of FACTIONS){
    const {s,f,b,home,order}=setup(id),hash=stateHash(s);
    const cards=prospects(s,f,b.regionId);
    assert.equal(cards.length,5);
    for(const p of cards){
      if(home.regionId===p.id){assert.equal(p.stage,'held');continue}
      assert.equal(p.stage,'survey');
      assert.equal(p.route.length,1);
      assert.equal(explain(s,order('Move',p.step)),'');
      assert.equal(p.legs,pathTo(b.regionId,p.id).length);
      assert.ok(!('owner' in p)&&!('fee' in p));
      assert.equal(proposeCargo(s,f,home.regionId,p.id),null);
    }
    assert.equal(stateHash(s),hash);
  }
});

test('changing an unseen market, charter and owner cannot change a recommendation',()=>{
  const {s,f}=setup('rose');
  const opening=prospects(s,f);
  for(const k of Object.keys(NODES)){
    const t=townAt(s,k);
    t.market=null;t.owner='shale';s.factions.austin.charters[k]='shale';
  }
  assert.deepEqual(prospects(s,f),opening);
});

test('a remote council can advance one visible road at a time without scouting through fog',()=>{
  const {s,f,b,card,go}=setup('rose');s.day=35;
  assert.equal(card('abilene').step,'amarillo');
  // A legal stand-in for a band that has just surveyed Amarillo.
  b.regionId='amarillo';f.seen.push('amarillo');
  assert.equal(card('abilene').step,'childress');
  assert.equal(extendSurvey(s,b,f,true,go),true);
  assert.deepEqual(b.order.route,['childress']);
  assert.equal(f.seen.includes('childress'),false);
});

test('route planning accounts for the rival charter, hostile council and actual fee',()=>{
  const {s,f,home,b,card,order}=setup();
  f.seen.push('austin');
  assert.equal(card('austin').stage,'trade');
  f.relations.austin=25;
  assert.equal(card('austin').stage,'study');
  const commerce=f.ideas.find(i=>i.id==='convoys');
  commerce.unlocked=commerce.researched=true;
  assert.ok(knows(f,'convoys'));
  assert.equal(card('austin').stage,'visit');
  assert.equal(card('austin').fee,charterCost(f,'austin'));
  f.wars.push('austin');assert.equal(card('austin').stage,'hostile');f.wars.pop();
  b.regionId='austin';s.factions.lon_star.charters.austin='austin';
  assert.equal(card('austin').stage,'rival');assert.equal(charterHolder(s,'austin'),'lon_star');
  assert.match(explain(s,order('Charter','austin')),/rival charter/);
  delete s.factions.lon_star.charters.austin;
  const before=home.stock.caps;
  assert.ok(issue(s,order('Charter','austin')).ok);
  assert.equal(before-home.stock.caps,charterCost(f,'austin'));
  assert.equal(card('austin').stage,'signed');
  assert.deepEqual(unity(s).nodes,['austin']);
});

test('proposed trade uses real surplus, switches cargo in a drought and keeps a reserve',()=>{
  const {s,f,home,order}=setup();
  f.seen.push('austin');
  const offer=()=>proposeCargo(s,f,home.regionId,'austin');
  assert.deepEqual(offer(),{item:'water',amount:25});
  s.weather.type='Drought';
  assert.deepEqual(offer(),{item:'rations',amount:25});
  home.stock.rations=U(57);
  assert.equal(offer().amount,12);assert.equal(offer().item,'rations');
  assert.equal(explain(s,order('Convoy','austin',offer())),'');
  home.stock.rations=U(49);home.stock.caps=U(10);
  assert.equal(offer(),null);
  home.stock.caps=U(65);assert.equal(offer().item,'caps');
  f.wars.push('austin');assert.equal(offer(),null);
});

test('a market trip commits goods, respects other delegations and reloads mid-journey',()=>{
  const {s,f,home,b,guard,go}=setup();
  f.seen.push('austin');s.day=15;
  const before=home.stock.water;
  assert.ok(marketOrder(s,f,home,true,false,go));
  assert.equal(b.order.type,'Convoy');
  assert.equal(b.order.cargo.water,U(25));assert.equal(home.stock.water,before-U(25));
  assert.equal(marketOrder(s,f,home,true,false,()=>assert.fail('duplicate offer')),false);
  assert.equal(guard.order.type,'Idle');
  // Exercise the ordinary campaign boundary with no synthetic recordings.
  const normal=newGame(2083,'rose');
  let travelled=false;
  while(!normal.result&&normal.day<=170){
    playBot(normal);
    if(bandsOf(normal).some(x=>x.order.type==='Convoy')){
      const copy=deserialize(serialize(normal));
      for(let i=0;i<10&&!normal.result;i++){
        if(i){playBot(normal);playBot(copy)}
        tick(normal);tick(copy);assert.equal(stateHash(copy),stateHash(normal));
      }
      travelled=true;break;
    }
    tick(normal);
  }
  assert.ok(travelled);
});
