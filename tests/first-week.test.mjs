import {test} from 'node:test';
import assert from 'node:assert/strict';
import {firstWeek,hardestNeed,practice} from '../src/ui/exercise.mjs';
import {build} from 'esbuild';
import {serialize,deserialize} from '../src/sim/state.mjs';
import {capital,bandsOf} from '../src/sim/world.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {tick} from '../src/sim/tick.mjs';
import {service,bonus} from '../src/sim/legends.mjs';

const bundle=await build({entryPoints:['src/ui/primer.mjs'],write:false,platform:'node',
  bundle:true,format:'esm',loader:{'.svg':'text'}});
const {primer}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));

function run(terms,vote){
  const {state:s,lesson}=firstWeek();
  const [watch,medics]=bandsOf(s);
  function apply(action){
    const html=primer(s,{lesson});
    assert(html.includes('data-do="learn:'+action+'"'),lesson.step+' missing '+action);
    const result=practice(s,lesson,action);assert(result.ok,result.reason);
    const restored=deserialize(serialize(s));
    assert.equal(stateHash(s),stateHash(restored));
  }
  const initial=stateHash(s);
  for(const key of ['appoint','day','farms','teach','keep'])assert.equal(practice(s,lesson,key).ok,false);
  assert.equal(stateHash(s),initial);
  apply('send');assert.equal(watch.gear.fuel,lesson.fuel-1);apply('day');apply('day');
  assert.equal(watch.regionId,'brady');assert.equal(medics.regionId,'junction');
  assert.equal(hardestNeed(s,lesson),'shelter');
  const here=stateHash(s);apply('hydration');assert(lesson.hint);assert.equal(stateHash(s),here);
  apply('shelter');const stock=capital(s).stock,old=stock.caps;
  apply(terms);assert.equal(stock.caps,terms==='oath'?old:old-100);
  assert.equal(bonus(s,'scout'),0);
  apply('appoint');assert.equal(bonus(s,'scout'),5);
  apply('send');apply('day');apply('day');
  assert.equal(watch.regionId,'ballinger');assert.equal(watch.gear.fuel,lesson.fuel-2);
  assert.equal(watch.pride,790);
  assert.equal(s.factions.eden.ideas.find(i=>i.id==='irrigation').unlocked,true);
  apply('research');assert.equal(s.factions.eden.research.daysLeft,5);apply('day');
  const r=s.advisors.roster.scout;
  if(terms==='oath'){
    assert.equal(service(r),10);assert.equal(lesson.step,'lesson');
    const before=medics.pride;apply('teach');assert.equal(medics.pride,before+250);
    assert(r.taught);
  }else{
    assert.equal(service(r),3);assert(!r.taught);
    assert.equal(practice(s,lesson,'teach').ok,false);
  }
  apply('day');assert.equal(s.day,7);assert.equal(s.crisis.id,'opening_eden');
  assert.equal(tick(s),false);
  apply(vote);assert.equal(lesson.step,'finish');
  assert.equal(s.factions.eden.legacy,vote==='farms'?'fields':'science');
  assert.equal(s.factions.eden.research.daysLeft,3);
  assert.equal(s.crisis,null);
  assert(primer(s,{lesson}).includes('learn:keep'));
  const after=stateHash(s);
  assert.ok(tick(s));assert.equal(s.day,8);
  return after;
}

for(const terms of ['oath','paid'])test('Eden practice finishes both council votes and resumes · '+terms,()=>{
  const records=run(terms,'records'),farms=run(terms,'farms');
  assert.notEqual(records,farms);
  assert.equal(run(terms,'records'),records);
});
