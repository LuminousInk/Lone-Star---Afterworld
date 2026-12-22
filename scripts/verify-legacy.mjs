// Only use the eight demonstration saves shipped with the previous version.
// Never package the source files or store a player's campaign in the report.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {tick} from '../src/sim/tick.mjs';
import {BACKCOUNTRY,REGION_IDS} from '../src/sim/canon_texas.mjs';

const [dir,out]=process.argv.slice(2);
assert.ok(dir&&out,'Supply the original demonstration save directory and a JSON output filename.');
const samples=['01-water-to-waco','02-hand-gang','03-crusher','04-space-center','05-houston','06-eden','07-calix','08-shale'];
const records=[];
for(const name of samples){
  const data=await readFile(join(dir,name+'.owb-save.json'),'utf8');
  const {state:old,hash}=JSON.parse(data);
  const x=deserialize(data);
  assert.equal(Object.keys(old.regions).length,42);
  assert.equal(Object.keys(x.regions).length,REGION_IDS.length);
  assert.deepEqual(x.rng,old.rng);
  assert.deepEqual(x.towns,old.towns);
  assert.deepEqual(x.bands,old.bands);
  assert.deepEqual(x.factions,old.factions);
  assert.deepEqual(x.crisis,old.crisis);
  for(const f of Object.values(x.factions))assert.ok(!f.seen.some(id=>BACKCOUNTRY.includes(id)));
  const original=structuredClone(x);delete original.mapRevision;
  for(const id of BACKCOUNTRY)delete original.regions[id];
  assert.equal(stateHash(original),hash);
  const row={name,old:hash,converted:stateHash(x),start:x.day,days:0};
  let portable=deserialize(serialize(x));
  for(let i=0;i<30&&!x.result;i++){
    playBot(x);playBot(portable);
    assert.ok(tick(x));assert.ok(tick(portable));
    portable=deserialize(serialize(portable));
    assert.equal(stateHash(x),stateHash(portable));
    row.days++;
  }
  assert.ok(row.days);
  row.end=stateHash(x);records.push(row);
  console.log(name,row.days,row.converted,row.end);
}
await writeFile(out,JSON.stringify({pass:true,regions:REGION_IDS.length,records},null,2)+'\n');
