import test from 'node:test';
import assert from 'node:assert/strict';
import {camp} from './fixture.mjs';
import {GEAR,GEAR_KEYS,STOCK} from '../src/sim/constants.mjs';
import {produce,production,intercept} from '../src/sim/economy.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {bandsOf,capital,townAt,townsOf} from '../src/sim/world.mjs';
import {advanceOrder} from '../src/sim/orders.mjs';
import {serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';

test('every equipment line consumes scrap once, arrives on time and transfers in whole units',()=>{
  const {s,b,t,f,order}=camp();t.stock.scrap=4000;
  assert.equal(GEAR_KEYS.length,7);
  for(const k of GEAR_KEYS){
    const plan=GEAR[k],before=t.stock[k],scrap=t.stock.scrap;
    const cmd={type:'Manufacture',regionId:t.regionId,item:k};
    if(plan.idea){
      assert.match(explain(s,cmd),/Research/);
      f.ideas.find(i=>i.id===plan.idea).researched=true;
    }
    assert.ok(issue(s,cmd).ok);assert.equal(t.stock.scrap,scrap-plan.scrap*10);
    for(let step=1;step<plan.days;step++){produce(s,t);assert.equal(t.stock[k],before)}
    produce(s,t);assert.equal(t.stock[k],before+plan.amount);
    const count=t.stock[k]+b.gear[k];
    order('Equip',{item:k,amount:plan.amount});order('Equip',{item:k,amount:-1});
    assert.equal(count,t.stock[k]+b.gear[k]);
    assert.ok(explain(s,{type:'Equip',bandId:b.id,item:k,amount:.5}));
  }
});
test('coercion at a staffed workshop increases daily output and lowers immediate trust',()=>{
  const {s,b,t,order}=camp(),before=production(s,t),start=b.needs.trust;
  order('Coerce');const during=production(s,t);
  assert.ok(during.rations>before.rations&&during.scrap>before.scrap);
  assert.ok(b.needs.trust<start);order('Coerce');assert.deepEqual(production(s,t),before);
});
test('each convoy commodity is debited on departure. A reload midway preserves both legs and all cargo',()=>{
  for(const item of ['rations','water','caps','ammo']){
    const {s,b,t,order,finish,move}=camp();
    move('waco');move('dallas');s.regions.waco.threat=s.regions.dallas.threat=0;
    const before=t.stock[item],units=item==='ammo'?5:50;
    const back=s.regions.waco.cache;back.scrap+=130;
    const scrap=t.stock.scrap;
    order('Convoy',{targetRegionId:'waco',item,amount:5});
    assert.equal(b.order.cargo[item],units);assert.equal(t.stock[item],before-units);
    advanceOrder(s,b);const copy=deserialize(serialize(s)),replica=bandsOf(copy)[0];
    finish();for(let n=0;n<10&&replica.order.type!=='Idle';n++)advanceOrder(copy,replica);
    assert.equal(back[item],units);assert.equal(t.stock.scrap,scrap+130);
    assert.equal(b.regionId,'dallas');assert.equal(stateHash(s),stateHash(copy));
  }
});
test('an I-20 ambush expends fuel and ammo, destroys cargo and leaves a band memory',()=>{
  const {s,b,order,move}=camp('lon_star');
  move('sweetwater');move('abilene');order('Convoy',{targetRegionId:'sweetwater',item:'water',amount:10});
  b.regionId='sweetwater';const {ammo,fuel}=b.gear;
  for(let i=0;i<24&&!b.traumas.includes('Ambushed');i++)intercept(s,b,b.order);
  assert.ok(b.traumas.includes('Ambushed'));assert.equal(b.gear.ammo,ammo-3);assert.equal(b.gear.fuel,fuel-1);
  assert.equal(b.order.cargo.water,75);assert.equal(s.regions.sweetwater.raid,6);assert.equal(s.effects[0].type,'ambush');
});
test('evacuating a capital transports all stores, retains the old seat until arrival and leaves it independent',()=>{
  const {s,b,t,order,move,finish}=camp();
  move('waco');move('dallas');
  const carried={...t.stock};carried.scrap-=200;
  order('Migrate',{targetRegionId:'waco',abandon:true});
  assert.equal(capital(s),t);assert.deepEqual(b.order.cargo,carried);
  for(const k of STOCK)assert.equal(t.stock[k],0);
  const resumed=deserialize(serialize(s)),copy=bandsOf(resumed)[0];
  finish();for(let i=0;i<10&&copy.order.type!=='Idle';i++)advanceOrder(resumed,copy);
  assert.equal(stateHash(s),stateHash(resumed));assert.equal(t.owner,'independent');
  assert.equal(townsOf(s).length,1);assert.equal(capital(s).regionId,'waco');
  assert.deepEqual(capital(s).stock,carried);assert.ok(townAt(s,'dallas').market);
});
test('a new garrison blocks migration. The real stores are recoverable and the old seat stays intact',()=>{
  const {s,b,t,order,move,finish}=camp();
  move('waco');move('dallas');order('Migrate',{targetRegionId:'waco',abandon:true});
  const cargo=structuredClone(b.order.cargo);
  s.towns.push({...structuredClone(t),market:null,owner:'austin',regionId:'waco'});
  finish();assert.equal(capital(s),t);assert.equal(t.owner,s.player);
  assert.deepEqual(s.regions.waco.cache,cargo);
});
