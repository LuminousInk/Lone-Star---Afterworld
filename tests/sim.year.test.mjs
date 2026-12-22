import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {CORE} from '../src/sim/canon_texas.mjs';
import {tick,observeDay} from '../src/sim/tick.mjs';
import {playBot} from '../src/sim/ai.mjs';

test('the 365-day observer records the same first ending as ordinary campaigns, even across saves',()=>{
  for(const [index,id] of CORE.entries()){
    const campaign=newGame(2150+index,id);
    let observer=deserialize(serialize(campaign)),first=0;
    for(let day=1;day<=365;day++){
      assert.equal(observer.day,day);
      playBot(observer);
      const end=observeDay(observer);
      if(first)continue;
      playBot(campaign);assert.ok(tick(campaign));
      if(day===56)observer=deserialize(serialize(observer));
      if(end){
        first=day;
        assert.equal(campaign.result.day,first);
        assert.equal(stateHash({...observer,result:end,crisis:null,day}),stateHash(campaign));
        assert.equal(tick(campaign),false);
      }else{
        assert.equal(campaign.result,null);
        if(day%47===0)assert.equal(stateHash(observer),stateHash(campaign));
      }
    }
    assert.ok(first);assert.equal(observer.result.day,365);
    assert.equal(stateHash(deserialize(serialize(observer))),stateHash(observer));
    assert.throws(()=>observeDay(observer));
  }
});
test('an unanswered council stops ordinary and headless day advancement',()=>{
  const s=newGame();
  while(!s.crisis&&s.day<12)tick(s);
  assert.ok(s.crisis);
  const hash=stateHash(s);
  assert.throws(()=>observeDay(s));assert.equal(tick(s),false);
  assert.equal(stateHash(s),hash);
});
