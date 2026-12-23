// Offline audit of the exact three browser-run reports kept with a release.
// Only portable simulation modules and the Node standard library are needed.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {terminalScreens} from './screens.mjs';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {stateHash} from '../../src/sim/hash.mjs';
import {GEAR_KEYS} from '../../src/sim/constants.mjs';
import {bandsOf,assetsAt} from '../../src/sim/world.mjs';
import {issue} from '../../src/sim/commands.mjs';
import {power} from '../../src/sim/combat.mjs';
import {tick} from '../../src/sim/tick.mjs';

export function verifyTerminalRun(record,sha,engine){
  assert.equal(record.game,sha,'New release needs a matching terminal check.');
  assert.equal(record.engine,engine);
  assert.deepEqual([record.errors,record.warnings,record.requests],[[],[],[]]);
  assert.deepEqual(record.stations,FACTIONS);
  assert(record.controls>=FACTIONS.length*2+10);
  assert.equal(record.maxSeed,4294967295);
  assert(record.wheel&&record.settings&&record.keyboard&&record.instructions);
  assert(Math.abs(record.spring.pressed-1)<.1);
  assert(Math.abs(record.spring.released)<.1);
  assert.equal(record.swipe,engine==='chromium'?'touch':'pointer');
  for(let i=0;i<FACTIONS.length;i++){
    const v=record.views['station-'+i];
    assert.equal(v.width,1366);assert.equal(v.height,768);
    assert.equal(v.actions,7);
  }
  for(const theme of ['amber','green','contrast'])assert(record.views['prefs-'+theme]);
  for(const name of ['dallas-menu','pocket','landscape','prefs-amber'])assert.match(record.pictures[name],/^[0-9a-f]{64}$/);
  assert.equal(record.views.pocket.width,390);assert.equal(record.views.landscape.width,568);
  if(record.mode==='cover'){
    assert.notEqual(engine,'chromium','Chromium must also exercise the running transport');
    return;
  }
  assert.equal(record.mode,'all');
  const bench=record.armory;
  assert(bench.turned);
  assert.deepEqual(bench.selections,GEAR_KEYS);
  for(const name of ['campaign','ledger','rifles','crisis-stop'])assert.match(record.pictures[name],/^[0-9a-f]{64}$/);
  const s=newGame(2077,'tex_bos'),[b,c]=bandsOf(s);
  const {initial,manual,modes,spin,saved,reloaded,stop}=record.transport;
  assert.equal(bench.initial,initial);
  function compare(row,band){
    assert.equal(row.band,band.id);assert.equal(row.leader,band.prominentLeader.name);
    assert.equal(row.item,'scrapRifles');
    assert.equal(row.held,band.gear.scrapRifles);
    assert.equal(row.store,assetsAt(s,band.regionId,s.player).scrapRifles);
    assert.equal(row.strength,power(s,band));
    assert.ok(row.model&&row.webgl2&&!row.glError&&row.programsOK);
    assert.equal(row.hash,stateHash(s));
  }
  compare(bench.crew[0],b);
  for(const [i,amount] of [5,-5].entries()){
    assert(issue(s,{type:'Equip',bandId:b.id,item:'scrapRifles',amount}).ok);
    compare(bench.movements[i],b);
  }
  compare(bench.crew[1],c);
  assert.equal(initial,stateHash(s));
  assert.deepEqual(modes,[2,4,1]);
  assert.deepEqual(manual,{state:'paused',indicator:'Paused',counter:'002',speed:0,day:2});
  for(const [name,speed,day] of [['first',1,2],['moving',1,3],['twice',2,3],['fast',4,3],['parked',0,3],['last',0,3]]){
    while(s.day<day)assert(tick(s));
    assert.deepEqual(spin[name],{speed,day,hash:stateHash(s),indicator:speed?'Running':'Paused',counter:String(day).padStart(3,'0')});
  }
  assert.equal(saved,stateHash(s));assert.equal(reloaded,saved);
  while(!s.crisis&&s.day<16)assert(tick(s));
  assert.equal(s.crisis.id,'orthodoxy');
  assert.equal(stop.crisis,s.crisis.id);assert.equal(stop.day,s.day);assert.equal(stop.counter,'007');
  assert.equal(stop.hash,stateHash(s));
  assert.equal(stop.speed,0);assert.equal(stop.state,'paused');assert.equal(stop.indicator,'Paused');
}

export async function checkTerminal(sha,dir='artifacts/phases/p7/terminal'){
  for(const engine of ['chromium','webkit','firefox']){
    const report=JSON.parse(await readFile(join(dir,engine+'.json'),'utf8'));
    verifyTerminalRun(report,sha,engine);
  }
  const memory=JSON.parse(await readFile(join(dir,'texture-cycle.json'),'utf8'));
  assert.equal(memory.sha256,sha);
  assert.deepEqual([...memory.errors,...memory.requests],[]);
  assert.deepEqual(memory.cycles.map(c=>c.id),['t51','scout','rose','t51']);
  for(const {contexts,pending,allocations} of memory.cycles){
    assert.equal(contexts,1);assert.equal(pending,0);
    assert.ok(allocations.every(a=>a.released));
    assert.equal(allocations.filter(a=>a.width===1024&&a.height===1024&&a.levels===11).length,1);
    assert.ok(allocations.some(a=>a.width===2048&&a.height===2048));
  }
  const fit=JSON.parse(await readFile(join(dir,'rail-layouts.json'),'utf8'));
  assert.equal(fit.sha256,sha);assert.equal(fit.sameBuild,true);
  assert.deepEqual([fit.errors,fit.warnings,fit.requests],[[],[],[]]);
  assert.deepEqual(Object.keys(fit.viewports),terminalScreens);
  assert.equal(fit.fixtures,FACTIONS.length+19);
  assert.equal(fit.checked,fit.fixtures*terminalScreens.length);
  for(const v of Object.values(fit.viewports)){
    assert.equal(v.count,fit.fixtures);
    assert.deepEqual(v.failures,[]);
  }
  console.log('Confirmed the TX-77 selector for all 39 nations in three engines, plus equipment, clock controls and a portable state replay.');
}
