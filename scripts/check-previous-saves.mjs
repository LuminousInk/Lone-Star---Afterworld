// Reconstruct the expected hashes from today's engine without installing
// either previous version, reading a player's files or opening a browser.
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {looks} from '../src/sim/appearances.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {tick} from '../src/sim/tick.mjs';
import {issue} from '../src/sim/commands.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {MOMENTS,playMoment} from '../src/sim/moments.mjs';

export const builds={
  v8:'1443762517cdc39ff1e743d406fd212b3620d0c11e1d3df0735fb28f14fc52da',
  v9:'1ac99f1922802b20f0d63ab75a3bf8dd6e3154ede9784ecab94dc9a84813f6f0'
};

export async function saveFiles(dir){
  const modules=(await readdir(join(dir,'src/sim'))).sort();
  return [...modules.map(f=>'src/sim/'+f),'src/ui/storage.mjs'];
}

function advance(state,days){
  for(let n=0;n<days&&!state.result;n++){
    playBot(state);
    assert(tick(state));
  }
  return state;
}

// Replay each route once and compare it to both archived runs. The original
// runs use verify-v8-saves.mjs and load the actual legacy storage modules.
export async function checkPreviousSaves(sha256){
  const files={};
  for(const path of await saveFiles('.')){
    files[path]=createHash('sha256').update(await readFile(path)).digest('hex');
  }
  const outfits=Object.keys(looks),progress=[];
  for(const [i,id] of FACTIONS.entries()){
    const seed=2077+i,manual=newGame(seed,id),bandId=bandsOf(manual)[0].id;
    const look=outfits[i%outfits.length],moment=MOMENTS[i%MOMENTS.length].id;
    assert(issue(manual,{type:'SetLook',bandId,look,ink:i%2===0}).ok);
    const auto=advance(deserialize(serialize(manual)),12+i);
    const practice=advance(newGame(2077,'eden'),i%6);
    const hashes={auto:stateHash(auto),manual:stateHash(manual),
      moment:stateHash(playMoment(moment)),practice:stateHash(practice)};
    const continued=stateHash(advance(deserialize(serialize(auto)),7));
    progress.push({id,seed,look,moment,hashes,continued});
  }
  const slots=FACTIONS.length*4;
  for(const [version,previous] of Object.entries(builds)){
    const path='artifacts/phases/p7/advisors/'+version+'-saves.json';
    const run=JSON.parse(await readFile(path,'utf8'));
    assert.deepEqual(run,{previous,sha256,files,backend:'Map',slots,manualImports:slots,codes:slots,progress},path);
  }
  console.log('Matched version 8 and 9 save reports against',Object.keys(files).length,
    'modules,',slots,'slot hashes and all',progress.length,'continued campaigns per version.');
}
