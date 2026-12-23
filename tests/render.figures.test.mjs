import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {equipmentStyle} from '../src/render/figures/kit.mjs';
import {Sculpt} from '../src/render/figures/sculpt.mjs';
import {instrument} from '../src/render/figures/instruments.mjs';
import {openCover} from '../src/render/figures/headgear.mjs';

test('Each starting uniform is stable on reload, including distinct founding slots and the flock',()=>{
  const keys=new Set();
  for(const id of FACTIONS){
    const s=newGame(2077,id),before=serialize(s);
    const styles=bandsOf(s).map(equipmentStyle);
    assert.deepEqual(styles,bandsOf(deserialize(before)).map(equipmentStyle));
    assert.equal(serialize(s),before);
    for(const kit of styles)keys.add(kit.key);
    if(id==='feast')assert.ok(styles[0].bird&&!styles[1].bird);
    if(id==='houston')assert.equal(styles[1].cover,'pressure');
  }
  assert.equal(keys.size,78);
});

test('Custom acquisition, rank and physical equipment invalidate the model cache',()=>{
  const b=bandsOf(newGame(2077,'tex_bos'))[0],a=equipmentStyle(b);
  assert.equal(a.ribbons.length,0);
  b.customs.push({id:'guard',level:1});
  const first=equipmentStyle(b);b.customs[0].level=2;
  const second=equipmentStyle(b);
  assert.equal(first.ribbons[0].level,1);assert.equal(second.ribbons[0].level,2);
  b.gear.ammo=0;
  const empty=equipmentStyle(b);b.gear.powerArmor=0;
  const light=equipmentStyle(b);
  assert.equal(empty.loaded,false);assert.equal(light.heavy,false);
  assert.equal(new Set([a,first,second,empty,light].map(s=>s.key)).size,5);
});

test('All extended headgear produces bounded, finite geometry at map and inspection detail',()=>{
  const styles=new Map();
  for(const id of FACTIONS)for(const b of bandsOf(newGame(2077,id))){
    const kit=equipmentStyle(b);
    if(kit.cover)styles.set(kit.cover,kit);
  }
  assert.equal(styles.size,11);
  for(const [name,style] of styles)for(const fine of [false,true]){
    const k=new Sculpt(fine);
    openCover(k,style);instrument(k,style);
    assert.ok(k.tri.length>=180,name);
    assert.ok(k.tri.every(i=>Number.isInteger(i)&&i>=0&&i<k.p.length/3),name);
    assert.ok(k.p.every(x=>Number.isFinite(x)&&Math.abs(x)<25),name);
    for(const data of [k.n,k.m,k.c])assert.ok(data.every(Number.isFinite),name);
  }
});

test('Issued armor and the live portrait agree without changing equipment, the save, or a chosen look',async()=>{
  const {portraitLook:portrait}=await import('../src/render/figures/kit.mjs');
  const {issuePlate}=await import('../src/render/figures/atelier/power/field.mjs');
  const families=new Set(),powered=[];
  for(const id of FACTIONS){
    const s=newGame(2077,id),before=serialize(s);
    for(const b of bandsOf(s)){
      const kit=equipmentStyle(b);
      if(!kit.heavy)continue;
      assert.equal(portrait(b),portrait({look:kit.armor}));
      const p=issuePlate(kit);
      assert.equal(p.t51===true,kit.armor==='t51');
      assert.equal(p.forge===true,kit.armor==='foundry');
      assert.equal(p.scout===true,kit.armor==='recon');
      const unarmored={...b,gear:{...b.gear,powerArmor:0}};
      assert.equal(equipmentStyle(unarmored).armor,undefined);
      assert.notEqual(portrait(b),portrait(unarmored));
      assert.equal(portrait({...b,look:'scout'}),portrait({look:'scout'}));
      families.add(kit.armor);powered.push(b.id);
    }
    assert.equal(serialize(s),before);
  }
  assert.ok(powered.includes('tex_bos-1')&&powered.includes('alamo-1'));
  assert.deepEqual([...families].sort(),['foundry','patrol','recon','t51']);
});
