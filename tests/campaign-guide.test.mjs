import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bandsOf,free,explored} from '../src/sim/world.mjs';
import {FACTIONS,sites} from '../src/sim/canon_texas.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {guideStart,guideOrder,guideVisited,guideTick,guideTip,teaching} from '../src/ui/guide.mjs';
import {firstWeek,practice} from '../src/ui/exercise.mjs';

test('Training markers match both real orders and deactivate while the Watch travels',()=>{
  const {state:s,lesson:l}=firstWeek();
  assert.ok(teaching(l));assert.equal(l.to,'brady');
  for(const key of ['send','day','day','shelter','oath','appoint'])assert.ok(practice(s,l,key).ok);
  assert.ok(teaching(l));assert.equal(l.to,'ballinger');
  assert.ok(practice(s,l,'send').ok);assert.ok(!teaching(l));
  assert.equal(bandsOf(s)[0].order.targetRegionId,l.to);
});

test('Every nation can use the live guide without an extra day, resource, unlock or save change',()=>{
  for(const player of FACTIONS){
    const s=newGame(2077,player),before=serialize(s);
    const b=bandsOf(s)[0];
    let g=guideStart(s,b.id);
    assert.equal(g.page,'survey',player);
    assert.ok(guideTip(s,g).caption.includes(sites(g.target)));
    const move={type:'Move',bandId:b.id,targetRegionId:g.target};
    assert.ok(!explain(s,move),player);
    assert.equal(serialize(s),before);
    const manual=deserialize(before);
    assert.ok(issue(manual,move).ok);assert.ok(issue(s,move).ok);
    guideOrder(s,g,move);
    assert.equal(g.page,'travel');assert.equal(guideTip(s,g).number,2);
    for(let n=0;!free(b)&&n<20;n++){
      if(s.crisis)for(const state of [s,manual])assert.ok(issue(state,{type:'CrisisChoice',choice:0}).ok);
      assert.ok(tick(s));assert.ok(tick(manual));
      g=guideTick(s,g);
    }
    assert.equal(g.page,'band',player);
    assert.ok(explored(s.factions[player],g.target),player);
    assert.ok(guideTip(s,g).title.includes(sites(b.regionId)));
    for(const p of ['band','equipment','ideas','goals']){
      guideVisited(g,'settings');
      const tip=guideTip(s,g);
      assert.equal(tip.action,p);
      assert.doesNotMatch(tip.body,/undefined|NaN|\[object|\bnull\b/);
      if(p==='goals'&&player==='shale')assert.match(tip.body,/indemnity/);
      guideVisited(g,p);
    }
    assert.equal(g.page,'done');
    assert.equal(stateHash(s),stateHash(manual));
  }
});

test('A detour can be resumed mid-move or after the Eden practice run',()=>{
  const s=newGame(2077,'tex_bos'),[b]=bandsOf(s);
  assert.ok(issue(s,{type:'Move',bandId:b.id,targetRegionId:'waco'}).ok);
  const before=serialize(s),g=guideStart(s,b.id);
  assert.equal(g.page,'travel');assert.equal(g.target,'waco');
  guideVisited(g,'ideas');assert.equal(g.page,'travel');
  assert.equal(guideStart(s,b.id,true).page,'band');assert.equal(serialize(s),before);
});
