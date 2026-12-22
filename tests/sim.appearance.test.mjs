import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {validate} from '../src/sim/validate.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {looks} from '../src/sim/appearances.mjs';
import {bandsOf,bandById} from '../src/sim/world.mjs';
import {power} from '../src/sim/combat.mjs';
import {tick} from '../src/sim/tick.mjs';
import {equipmentStyle} from '../src/render/figures/kit.mjs';
const costume=(band,look)=>({type:'SetLook',bandId:band.id,look});
test('Each field model survives a saved campaign. Standard kit restores the exact original campaign.',()=>{
  const s=newGame(9981,'eden'),[b,other]=bandsOf(s),initial=serialize(s);
  const force=power(s,b),style=equipmentStyle(b);
  for(const [look,name] of Object.entries(looks)){
    assert.ok(issue(s,costume(b,look)).ok);
    const saved=deserialize(serialize(s));
    const band=bandById(saved,b.id);
    assert.equal(stateHash(saved),stateHash(s));
    assert.equal(band.look,look);
    assert.equal(equipmentStyle(band).name,name);
    assert.notEqual(equipmentStyle(band).key,style.key);
    assert.equal(power(saved,band),force);
    assert.equal(other.look,undefined);
  }
  assert.ok(issue(s,costume(b,'')).ok);
  assert.equal(serialize(s),initial);
});
test('The appearance is cosmetic even on a journey. State and random streams match when the model is removed.',()=>{
  const s=newGame(27,'feast'),b=bandsOf(s)[0];assert.equal(equipmentStyle(b).bird,true);
  const order={type:'Scavenge',bandId:b.id};
  assert.ok(issue(s,order).ok);
  const baseline=deserialize(serialize(s));
  assert.ok(issue(s,costume(b,'rose')).ok);assert.equal(equipmentStyle(b).bird,false);
  tick(s);tick(baseline);assert.ok(issue(s,costume(b,'')).ok);
  assert.deepEqual(s,baseline);
});
test('Unknown, inherited, malformed and foreign model assignments are rejected',()=>{
  const s=newGame(99,'lon_star'),b=bandsOf(s)[0],initial=serialize(s);
  for(const value of [undefined,null,0,true,{},['rose'],'toString','constructor','__proto__','<x>','Unknown']){
    assert.ok(!issue(s,costume(b,value)).ok);assert.equal(serialize(s),initial);
    if(value!==undefined){
      b.look=value;assert.throws(()=>validate(s));delete b.look;
    }
  }
  assert.ok(explain(s,costume(s.bands.find(other=>other.factionId!==s.player),'scout')));
});
test('Ink and metal survive independently per band and preserve the game ledger',()=>{
  const s=newGame(9981,'eden'),[b,other]=bandsOf(s),initial=serialize(s);
  const force=power(s,b);
  for(const look of Object.keys(looks)){
    const set=costume(b,look);
    assert.ok(issue(s,set).ok);
    const old=serialize(s),metal=equipmentStyle(b);
    assert.equal(metal.ink,false);
    assert.ok(issue(s,{...set,ink:true}).ok);
    const saved=deserialize(serialize(s));
    assert.equal(stateHash(saved),stateHash(s));
    const restored=bandById(saved,b.id);
    assert.equal(restored.ink,true);
    assert.equal(equipmentStyle(restored).ink,true);
    assert.notEqual(equipmentStyle(restored).key,metal.key);
    assert.equal(power(saved,restored),force);
    assert.equal(other.ink,undefined);
    assert.ok(issue(s,{...set,ink:false}).ok);
    assert.equal(serialize(s),old);
    assert.ok(issue(s,{...set,ink:true}).ok);
    assert.ok(issue(s,costume(b,'')).ok);
    assert.equal(serialize(s),initial);
  }
});
test('Malformed finishes or ink without a model cannot enter a save',()=>{
  const s=newGame(718,'tex_bos'),b=bandsOf(s)[0],initial=serialize(s);
  for(const ink of [null,0,1,{},'true',[]]){
    assert.ok(!issue(s,{...costume(b,'rose'),ink}).ok);
    assert.equal(serialize(s),initial);
    b.look='rose';b.ink=ink;
    assert.throws(()=>validate(s));
    delete b.ink;delete b.look;
  }
  assert.ok(!issue(s,{...costume(b,''),ink:true}).ok);
  b.ink=true;assert.throws(()=>validate(s));
});
