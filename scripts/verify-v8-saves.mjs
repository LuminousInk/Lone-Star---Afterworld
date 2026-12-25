// Early versions and the current edition share the same simulation and saves.
// Check the complete old tree for those modules before loading any code.
// A Map emulates a single profile's key store. This test is separate from
// verify-upgrade.mjs which opens actual HTML releases in a browser.
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {stateHash} from '../src/sim/hash.mjs';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {tick} from '../src/sim/tick.mjs';
import {newGame,serialize} from '../src/sim/state.mjs';
import {MOMENTS,playMoment} from '../src/sim/moments.mjs';
import * as current from '../src/ui/storage.mjs';
import {builds,saveFiles} from './check-previous-saves.mjs';

const [dir,out='.work/v8-saves',version='v8']=process.argv.slice(2);
assert.ok(Object.hasOwn(builds,version),'Choose v8 or v9 for the source version.');
assert(dir&&resolve(dir)!==resolve('.'),'Supply the previous release tree.');
const sha=data=>createHash('sha256').update(data).digest('hex');
const game='dist/owb-texas-3d.html';
const previous=sha(await readFile(join(dir,game)));
assert.equal(previous,builds[version],'Unexpected HTML in the previous release tree');
const files=await saveFiles(dir),digests={};
assert.deepEqual(files,await saveFiles('.'));
for(const f of files){
  const old=await readFile(join(dir,f));
  assert.deepEqual(old,await readFile(f),f);
  digests[f]=sha(old);
}
const load=name=>import(pathToFileURL(resolve(dir,'src',name+'.mjs')));
const old=await load('ui/storage'),legacy=await load('sim/state'),world=await load('sim/world'),
  oldTurns=await load('sim/tick'),oldBot=await load('sim/ai'),commands=await load('sim/commands'),
  oldMoments=await load('sim/moments'),appearances=await load('sim/appearances');
const report={previous,sha256:sha(await readFile(game)),files:digests,
  backend:'Map',slots:0,manualImports:0,codes:0,progress:[]};
const store=new Map(),profile=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)
  }});
  const advance=(state,ai,t)=>{
    if(state.result)return;
    ai.playBot(state);
    assert(t.tick(state));
  };
  const outfits=Object.keys(appearances.looks);
  for(const [i,id] of FACTIONS.entries()){
    store.clear();
    const seed=2077+i,initial=legacy.newGame(seed,id);
    const moment=MOMENTS[i%MOMENTS.length].id,look=outfits[i%outfits.length];
    const bandId=world.bandsOf(initial)[0].id;
    assert.deepEqual(initial,newGame(seed,id));
    assert(commands.issue(initial,{type:'SetLook',bandId,look,ink:i%2===0}).ok);
    const manual=structuredClone(initial);
    const practice=legacy.newGame(2077,'eden');
    for(let n=0;n<(i%6);n++)advance(practice,oldBot,oldTurns);
    for(let n=0;n<12+i;n++)advance(initial,oldBot,oldTurns);
    const source={auto:initial,manual,moment:oldMoments.playMoment(moment),practice};
    assert.deepEqual(source.moment,playMoment(moment));
    const hashes={};
    for(const [slot,s] of Object.entries(source))assert(old.saveLocal(s,slot));
    assert.equal(store.size,4);
    const snapshot=new Map(store);
    for(const [slot,s] of Object.entries(source)){
      const raw=legacy.serialize(s);
      assert.equal(raw,serialize(s));
      const restored=current.loadLocal(slot);
      assert.deepEqual(restored,s);report.slots++;
      assert.deepEqual(await current.importCampaign(new Blob([raw])),s);report.manualImports++;
      assert.deepEqual(current.decodeCampaign(old.encodeCampaign(s)),s);report.codes++;
      hashes[slot]=stateHash(restored);
    }
    assert.deepEqual(store,snapshot);
    const continued=current.loadLocal('auto');
    for(let n=0;n<7;n++){
      advance(initial,oldBot,oldTurns);
      if(!continued.result){playBot(continued);assert(tick(continued))}
      assert.deepEqual(continued,initial);
    }
    report.progress.push({id,seed,look,moment,hashes,continued:stateHash(continued)});
  }
  assert(!current.memoryOnly()&&!old.memoryOnly());
  assert.equal(new Set(report.progress.map(r=>r.moment)).size,MOMENTS.length);
  assert.equal(new Set(report.progress.map(r=>r.look)).size,outfits.length);
  assert.equal(report.slots,39*4);
  const gameSHA=sha(await readFile(game));assert.equal(gameSHA,report.sha256);
  await mkdir(out,{recursive:true});
  await writeFile(join(out,version+'-saves.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Matched',files.length,'modules,',report.slots,'slot loads,',report.manualImports,
    'file imports and',report.codes,'text imports. All 39 continuations agreed.');
}finally{
  if(profile)Object.defineProperty(globalThis,'localStorage',profile);
  else delete globalThis.localStorage;
}
