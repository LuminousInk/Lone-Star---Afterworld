import {test} from 'node:test';
import assert from 'node:assert/strict';
import {REGIONS,REGION_IDS,FACTIONS} from '../src/sim/canon_texas.mjs';
import {nearbyNames} from '../src/render/map-names.mjs';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {firstSurvey} from '../src/ui/first-orders.mjs';

test('a suggested first destination keeps its name on the sparse map for every nation',()=>{
  for(const id of FACTIONS){
    const s=newGame(2077,id),band=bandsOf(s)[0],target=firstSurvey(s,band);
    const links=new Set(REGIONS[band.regionId].links);
    const subset=nearbyNames(band.regionId,links,target);
    assert.ok(subset.has(target),id+' should name '+target);
    assert.ok(subset.size<=4);
  }
});
test('names stay on adjacent unsurveyed places in each direction without changing the road set',()=>{
  for(const from of REGION_IDS){
    const list=REGIONS[from].links;
    const unknown=new Set(list.slice(1));
    const first=nearbyNames(from,unknown,list[0]);
    for(const id of first)assert.ok(unknown.has(id));
    assert.ok(first.size<=4);
    assert.deepEqual([...unknown],list.slice(1));
    assert.deepEqual(first,nearbyNames(from,unknown));
    assert.deepEqual(nearbyNames(from,new Set(),list[0]),new Set());
  }
});
