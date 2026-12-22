import {test} from 'node:test';
import assert from 'node:assert/strict';
import {firstSurvey} from '../src/ui/first-orders.mjs';
import {newGame} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {bandsOf,frontier} from '../src/sim/world.mjs';
import {issue} from '../src/sim/commands.mjs';
import {FACTIONS} from '../src/sim/canon_texas.mjs';

test('each opening suggests a legal first survey without spending supplies',()=>{
  for(const id of FACTIONS){
    const s=newGame(2077,id),band=bandsOf(s)[0],start=stateHash(s);
    const targetRegionId=firstSurvey(s,band);
    assert.ok(targetRegionId,id);
    assert.equal(stateHash(s),start);
    assert.equal(frontier(s.factions[id],targetRegionId),true);
    if(id==='tex_bos')assert.equal(targetRegionId,'waco');
    assert.ok(issue(s,{type:'Move',bandId:band.id,targetRegionId}).ok);
  }
});
