import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame} from '../src/sim/state.mjs';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {LAW_DEFS,makeSlot,clamp} from '../src/sim/constants.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {afterVote,legalOpinion} from '../src/sim/bands.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {bandsOf} from '../src/sim/world.mjs';

test('the preview never spends a vote and accounts for both needs in every nation',()=>{
  let checked=0;
  for(const id of FACTIONS){
    const s=newGame(2077,id),f=s.factions[id],bands=bandsOf(s);
    const initial=stateHash(s);
    for(const [slot,[,,choices]] of LAW_DEFS.entries()){
      for(const i of choices.keys()){
        const cmd={type:'Law',slot,choice:i};
        if(explain(s,cmd))continue;
        const before=f.laws[slot],after=makeSlot(slot,i);
        const reactions=bands.map(b=>afterVote(b,before,after));
        const vote=structuredClone(s);
        assert.ok(issue(vote,cmd).ok);
        const changed=bandsOf(vote);
        for(const [j,b] of bands.entries()){
          const [a,c]=legalOpinion(b,[before,after]),d=c-a;
          assert.deepEqual(reactions[j],{trust:clamp(b.needs.trust+d),standing:clamp(b.needs.standing+Math.floor(d/2))});
          for(const key of ['trust','standing'])assert.equal(changed[j].needs[key],reactions[j][key],id);
        }
        assert.equal(vote.factions[id].policyDay,s.day+5);
        checked++;
      }
    }
    assert.equal(stateHash(s),initial);
  }
  assert.ok(checked>=7*FACTIONS.length);
});
test('the comparison respects the floor and ceiling at the ends of the bars',()=>{
  const b=bandsOf(newGame(2077,'tex_bos'))[0];
  const slot=n=>({bandTrustModifiers:{[b.coreNorms[0]]:n}});
  b.needs.trust=998;b.needs.standing=987;
  assert.deepEqual(afterVote(b,slot(0),slot(95)),{trust:1000,standing:1000});
  b.needs.trust=7;b.needs.standing=3;
  assert.deepEqual(afterVote(b,slot(95),slot(0)),{trust:0,standing:0});
});
