// Edge seeds across the entire nation register. Compare a continuous world
// with an independent one that is exported and reimported every morning.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {tick} from '../src/sim/tick.mjs';

const result={sha256:createHash('sha256').update(await readFile('dist/owb-texas-3d.html')).digest('hex'),
  engine:process.version,pass:false,days:0,restores:0,crises:0,travel:0,verdicts:[]};
function restore(s){
  result.restores++;
  if(s.crisis)result.crises++;
  if(s.bands.some(b=>b.factionId===s.player&&b.order.route?.length))result.travel++;
  return deserialize(serialize(s));
}
for(const [i,id] of FACTIONS.entries()){
  const seed=i%2===0?Math.floor(i/2):4294967295-Math.floor(i/2);
  const live=newGame(seed,id);
  let saved=newGame(seed,id);
  for(let d=1;!live.result&&d<=365;d++){
    assert.equal(live.day,d);
    saved=restore(saved);
    playBot(live);playBot(saved);
    if(d%13===0)saved=restore(saved);
    assert.ok(tick(live)&&tick(saved));
    assert.equal(saved.day,live.day);
    if(d%30===0)assert.equal(stateHash(saved),stateHash(live));
    result.days++;
  }
  assert.ok(live.result);
  const expected=stateHash(live);assert.equal(stateHash(restore(saved)),expected);
  result.verdicts.push({id,seed,day:live.day,outcome:live.result.cause,hash:expected});
  console.log(i+1,id,seed,live.day,expected);
}
assert.ok(result.crises>=FACTIONS.length&&result.travel>0);
result.pass=true;
const out=process.argv[2]||'artifacts/phases/p7/';
await mkdir(out,{recursive:true});
await writeFile(out+'portable.json',JSON.stringify(result,null,2)+'\n');
console.log(result.restores,'portable restores,',result.days,'active days,',result.crises,'councils,',result.travel,'travel states.');
