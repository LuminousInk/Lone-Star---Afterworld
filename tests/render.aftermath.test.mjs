import {test} from 'node:test';
import assert from 'node:assert/strict';
import {aftermath} from '../src/render/aftermath.mjs';
import {playMoment} from '../src/sim/moments.mjs';
import {serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {tick} from '../src/sim/tick.mjs';

test('combat scars require a recorded encounter and decay without altering the save',()=>{
  const before=playMoment('houston');
  assert.equal(aftermath(before,'houston'),'');
  assert.ok(issue(before,{type:'Attack',bandId:bandsOf(before)[0].id,targetRegionId:'houston'}).ok);
  assert.ok(tick(before));
  const s=deserialize(serialize(before)),hash=stateHash(s);
  assert.equal(aftermath(s,'houston'),'burning');
  assert.equal(aftermath(s,'waco'),'');
  const {day}=s.battles[0];
  for(const [days,expected] of [[-1,''],[0,'burning'],[2,'burning'],[3,'smoldering'],
    [5,'smoldering'],[6,'scorched'],[13,'scorched'],[14,'']]){
    assert.equal(aftermath({...s,day:day+days},'houston'),expected);
  }
  assert.equal(stateHash(s),hash);assert.equal(hash,stateHash(before));
});

test('a later battle takes priority over the previous damage',()=>{
  const battles=[{day:23,regionId:'houston'},{day:7,regionId:'houston'}];
  assert.equal(aftermath({battles,day:18},'houston'),'scorched');
  assert.equal(aftermath({battles,day:23},'houston'),'burning');
  assert.equal(aftermath({day:23,regions:{houston:{raid:true}}},'houston'),'');
});
