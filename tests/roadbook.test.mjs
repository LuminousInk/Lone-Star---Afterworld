import test from 'node:test';
import assert from 'node:assert/strict';
import {camp} from './fixture.mjs';
import {planJourney} from '../src/sim/journey.mjs';
import {serialize} from '../src/sim/state.mjs';
test('road book reports separate outbound and return snapshots without spending supplies',()=>{
 const {s,b,f}=camp();f.seen.push('waco','austin');
 const before=serialize(s),t=planJourney(s,b,['waco','austin'],{type:'Convoy',item:'water',amount:1});
 assert.equal(t.legs[1].day,t.outbound);assert.deepEqual(t.legs[1].pack,t.arrival);
 assert.equal(t.legs[3].day,t.days);assert.deepEqual(t.legs[3].pack,t.pack);
 assert.notEqual(t.legs[0].pack,t.legs[1].pack);assert(t.legs.every(l=>l.risk>=0));
 assert.equal(serialize(s),before);
});
