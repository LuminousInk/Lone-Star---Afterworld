import test from 'node:test';
import assert from 'node:assert/strict';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {capital} from '../src/sim/world.mjs';
import {events} from '../src/sim/crises.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {showdown,campaignText} from '../src/ui/endgame.mjs';

test('all 39 governments see the correct opposing capital from the opening',()=>{
  assert.equal(FACTIONS.length,39);
  for(const id of FACTIONS){
    const s=newGame(2077,id),before=stateHash(s),war=showdown(s);
    const shale=id==='shale';
    assert.equal(war.seat,shale?'Dallas':'Fort Stockton');
    assert.equal(war.alert,'');
    assert.match(war.status,shale?/Rusk’s coalition/:/Shale and CALIX/);
    assert.match(war.target,shale?/Dallas .*defeat Rusk’s coalition/:/Fort Stockton .*defeat the Dominion/);
    assert.equal(stateHash(s),before);
  }
});
for(const id of ['tex_bos','shale']){
  const shale=id==='shale';
  test(id+' dispatches report the actual creditor through payment, nonpayment and repudiation',()=>{
    const s=newGame(2080,id);
    s.day=s.dominion.day;
    events(s);
    assert.equal(s.crisis.id,shale?'coalition':'dominion');
    assert.ok(issue(s,{type:'CrisisChoice',choice:1}).ok);
    const agreement=serialize(s),due=s.day+30;
    assert.equal(showdown(s).alert,(shale?'Indemnity':'Tribute')+' due · Day '+due);
    assert.equal(showdown(s).resist,shale?'Stop paying Rusk':'Renounce tribute');
    for(const action of ['paid','default','revoke']){
      const loaded=deserialize(agreement);
      if(action==='revoke')assert.ok(issue(loaded,{type:'Resist'}).ok);
      else {
        capital(loaded).stock.caps=action==='paid'?200:199;
        loaded.day=due;
        events(loaded);
      }
      const before=stateHash(loaded),raw=loaded.log.find(row=>row.text.startsWith('Tribute '));
      assert.ok(raw);
      const dispatch=campaignText(loaded,raw.text);
      if(shale){
        assert.match(dispatch,{paid:/Indemnity paid to Rusk/,default:/Rusk’s coalition is marching/,revoke:/Payments to Rusk ended/}[action]);
        assert.doesNotMatch(dispatch,/Dominion|Tribute/);
      }else assert.equal(dispatch,raw.text);
      if(action!=='paid')assert.ok(loaded.factions[id].wars.includes(loaded.dominion.id));
      else assert.equal(capital(loaded).stock.caps,0);
      assert.equal(loaded.dominion.tribute,action==='paid');
      assert.equal(stateHash(deserialize(serialize(loaded))),before);
    }
  });
}
test('opposite victories still reproduce the saved campaign hashes and give distinct accounts',()=>{
  for(const [seed,id,day,expected,caption] of [
    [2122,'tex_bos',221,'c3e95b0cf509bb9e',/Texan Brotherhood broke the Dominion at Fort Stockton/],
    [2081,'shale',216,'e7bd39df0222cfbf',/Shale’s Army took Dallas and scattered Rusk’s coalition/]
  ]){
    const s=newGame(seed,id);
    while(s.day<=day&&!s.result){playBot(s);assert.ok(tick(s))}
    assert.equal(s.result.cause,'dominion');
    assert.equal(s.result.winner,id);
    assert.match(showdown(s).victory,caption);
    assert.equal(stateHash(s),expected);
  }
});
