import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {FACTIONS,ORIGINS} from '../src/sim/canon_texas.mjs';
import {GEAR,GEAR_KEYS} from '../src/sim/constants.mjs';
import {power} from '../src/sim/combat.mjs';
import {issue} from '../src/sim/commands.mjs';
import {assetsAt,bandsOf} from '../src/sim/world.mjs';
import {newGame} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {switchSound,sound} from '../src/ui/sfx.mjs';

const bundle=await build({stdin:{contents:`
  export * from './src/ui/mechanism.mjs';
  export {esc} from './src/ui/common.mjs';
  export {hud} from './src/ui/hud.mjs';
  export {titleScreen} from './src/ui/title.mjs';
  export {panel} from './src/ui/panels.mjs';
`,resolveDir:process.cwd()},write:false,platform:'node',bundle:true,format:'esm',loader:{'.svg':'text'}});
const {illustration,counter,esc,titleScreen,panel,hud}=await import(
  'data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));

test('All 39 covers carry the correct nation, position and untruncated seed',()=>{
  for(const [i,id] of FACTIONS.entries()){
    for(const seed of [0,2077,4294967295]){
      const ui={origin:id,seed},o=ORIGINS[id];
      const sheet=titleScreen(ui);
      assert.ok(sheet.includes('aria-label="Change nation · '+esc(o.name)+' · '+FACTIONS.length+' playable nations"'));
      assert.equal(sheet.match(/id="select-origin"/g).length,1);
      assert.ok(sheet.includes('class="station-number">'+String(i+1).padStart(2,'0')+'</span>'));
      assert.equal(sheet.match(/<button/g).length,8);
      assert.equal(sheet.match(/data-do="radio"/g).length,1);
      assert.equal(sheet.match(/class="plunger"/g).length,4);
      assert.equal(titleScreen(ui,{day:39}).match(/<button/g).length,9);
      const shown=sheet.match(/class="counter">([^]*?)<\/span>/)[1].replace(/<\/?i>/g,'');
      assert.equal(shown,String(seed).padStart(4,'0'));
    }
  }
});

test('Seven equipment inspections show the actual stores, gear and combat values',()=>{
  for(const id of FACTIONS){
    const s=newGame(2077,id),b=bandsOf(s)[0];
    const stock=assetsAt(s,b.regionId,id);
    const original=stateHash(s);
    for(const [i,item] of GEAR_KEYS.entries()){
      const sheet=panel(s,{modal:'equipment',origin:id,gearSlot:item,lot:5,band:b.id});
      assert.ok(sheet.includes(illustration(item)));
      assert.equal(sheet.match(/class="gear-row selected"/g).length,1);
      assert.ok(sheet.includes('value="'+item+'" checked'));
      const row=sheet.split('class="gear-row selected"')[1].split('class="exchange"')[0];
      assert.ok(row.includes(GEAR[item].name));
      assert.ok(row.includes('class="stock-qty">'+stock[item]+'</span>'));
      assert.ok(row.includes('class="held-qty">'+b.gear[item]+'</span>'));
      assert.ok(sheet.includes(GEAR[item].detail));
      assert.ok(sheet.includes('Strength</span><span>'+power(s,b)+'</span>'));
      assert.ok(sheet.includes('Defense</span><span>'+power(s,b,true)+'</span>'));
      assert.ok(sheet.includes('class="figure-stage"'));
    }
    assert.equal(stateHash(s),original);
    const n=b.gear.scrapRifles,quantity=stock.scrapRifles;
    const cmd={type:'Equip',item:'scrapRifles',bandId:b.id,amount:n?-1:1};
    if(n||quantity){
      assert.ok(issue(s,cmd).ok);
      assert.equal(b.gear.scrapRifles,n+cmd.amount);
      assert.equal(stock.scrapRifles,quantity-cmd.amount);
      const after=panel(s,{modal:'equipment',origin:id,band:b.id});
      assert.ok(after.includes('Carried</span><span>'+(n+cmd.amount)+'</span>'));
    }
  }
  for(const invalid of ['__proto__','constructor','missing','url(invalid)'])assert.equal(illustration(invalid),'');
});

test('Render and changed switch positions leave the portable campaign unchanged',()=>{
  const s=newGame(2077,'eden'),original=stateHash(s);
  const u={modal:'settings',origin:'eden',seed:2077,speed:0,pace:1,region:'junction',band:'eden-1',crt:true,muted:true,pauseOrder:true};
  for(const [key,on] of [['audio',false],['crt',true],['pauseOrder',true]]){
    const seen=panel(s,u).split('data-do="'+key+'"')[0];
    assert.ok(seen.includes('role="switch"'));
    assert.ok(seen.slice(-100).includes('aria-checked="'+on+'"'));
  }
  for(const speed of [0,1,2,4,0]){
    const surface=hud(s,{...u,modal:'',speed,pace:speed||1});
    assert.equal(surface.includes('today running'),speed>0);
    assert.ok(surface.includes('Day '+counter(s.day,3)));
    assert.ok(surface.includes('data-do="armory"'));
    assert.equal(stateHash(s),original);
  }
});

test('Physical switches produce short, finite audio signals without clipping',t=>{
  const pulses=[];
  const original=globalThis.AudioContext;
  t.after(()=>{if(original)globalThis.AudioContext=original;else delete globalThis.AudioContext});
  globalThis.AudioContext=class {
    createBuffer(channels,length,rate){
      assert.equal(channels,1);assert.equal(rate,44100);
      const wave=new Float32Array(length);
      return {getChannelData:()=>wave};
    }
    createBufferSource(){
      return {connect(){},start(){pulses.push(this.buffer.getChannelData(0))}};
    }
  };
  const keys=[['begin','engage'],['select:eden','engage'],['pace','pin'],['crt','stop'],['nations','latch'],['tray:nav','key']];
  for(const [action,id] of keys){
    assert.equal(switchSound({dataset:{do:action},matches:()=>true}),id);
    sound(id);
  }
  for(const [speed,id] of [['0','stop'],['1','start']]){
    assert.equal(switchSound({dataset:{speed}}),id);
    sound(id);
  }
  assert.equal(pulses.length,11);
  for(const samples of pulses){
    assert(samples.length>250&&samples.length<12000);
    assert(samples.every(v=>Number.isFinite(v)&&Math.abs(v)<1));
    assert(samples.some(v=>Math.abs(v)>.005));
  }
});
