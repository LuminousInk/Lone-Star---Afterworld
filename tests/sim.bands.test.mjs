import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {bandsOf,capital} from '../src/sim/world.mjs';
import {issue} from '../src/sim/commands.mjs';
import {mood,needWeights,pride,sustain} from '../src/sim/bands.mjs';
import {CUSTOMS,NEEDS,level} from '../src/sim/constants.mjs';
import {tick} from '../src/sim/tick.mjs';
import {stateHash} from '../src/sim/hash.mjs';

test('a council starts with seven integer needs, two distinct norms, a leader and portable equipment',()=>{
  const s=newGame(31,'austin');
  const [a,b]=bandsOf(s);
  assert.equal(a.prominentLeader.name,'Mayor Keats');
  assert.equal(b.prominentLeader.name,'Lieutenant Crusher');
  for(const band of [a,b]){
    assert.equal(new Set(band.coreNorms).size,2);
    assert.ok(band.prominentLeader.trait&&band.prominentLeader.portraitGlyph);
    assert.deepEqual(Object.keys(band.needs),NEEDS);
    assert.ok(Object.values(band.needs).every(x=>Number.isInteger(x)&&x>=0&&x<=1000));
    assert.equal(Object.keys(band.gear).length,7);
    assert.ok(band.pop>=10&&band.pop<=120);
  }
});
test('all standard and dominated mood endpoints including the last tenth in each tier',()=>{
  const s=newGame(),[b]=bandsOf(s);
  for(const dominated of [false,true]){
    b.isDominated=dominated;
    const labels=dominated?['Rebellious','Restive','Coerced','Dominated']:['Disgruntled','Discontent','Willing','Inspired'];
    for(const [index,v] of [0,249,250,499,500,799,800,1000].entries()){
      b.motivation=v;assert.equal(mood(b),labels[index>>1]);
    }
  }
});
test('drought doubles water priority and a local raid doubles security priority',()=>{
  const s=newGame(),[b]=bandsOf(s),w=needWeights(s,b);
  s.weather.type='Drought';s.regions[b.regionId].raid=3;
  const r=needWeights(s,b);
  assert.equal(r.hydration,w.hydration*2);assert.equal(r.security,w.security*2);
  const before=structuredClone(b.needs);
  b.pack.water=capital(s).stock.water=0;sustain(s,b);
  assert.ok(b.needs.hydration<before.hydration&&b.needs.security<before.security);
});
test('100 Pride locks three contextual offers across saves. Every Custom can reach III, none can exceed it',()=>{
  const s=newGame(),[b]=bandsOf(s);
  pride(s,b,90,'salvage');assert.equal(b.offers.length,0);
  let review=false;
  for(let j=0;j<3*Object.keys(CUSTOMS).length;j++){
    pride(s,b,115,'salvage');
    const options=b.offers.slice();
    assert.equal(b.pride,1000);assert.equal(new Set(options).size,3);
    if(j<3)assert.equal(options[0],'scav');
    pride(s,b,70,'battle');assert.deepEqual(b.offers,options);
    const replay=deserialize(serialize(s));
    assert.equal(stateHash(replay),stateHash(s));
    const mastered=options.find(id=>level(b,id)===3);
    if(mastered){
      const [c]=bandsOf(replay);c.resentment=400;
      assert.ok(issue(replay,{type:'Custom',bandId:b.id,custom:mastered}).ok);
      assert.equal(level(c,mastered),3);assert.equal(c.resentment,240);
      review=true;
    }
    assert.ok(issue(s,{type:'Custom',bandId:b.id,custom:options[0]}).ok);
    assert.equal(b.pride,0);assert.equal(b.offers.length,0);
  }
  pride(s,b,180,'battle');assert.equal(b.offers.length,0);assert.ok(review);
  assert.ok(b.customs.every(c=>c.level===3));assert.equal(b.customs.length,7);
});
test('domination trades trust for forced labor and can end a campaign in mass mutiny',()=>{
  const s=newGame();
  for(const b of bandsOf(s)){
    const before=b.needs.trust;
    assert.ok(issue(s,{type:'Coerce',bandId:b.id}).ok);assert.ok(b.needs.trust<before);
    b.resentment=999;
  }
  assert.ok(tick(s));assert.equal(s.result.cause,'mutiny');
});
