import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,serialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {tick} from '../src/sim/tick.mjs';
import {read,store,saveLocal,loadLocal,encodeCampaign,decodeCampaign,importCampaign,memoryOnly} from '../src/ui/storage.mjs';

test('storage refusal retains independent autosave, manual save and preference entries in memory',()=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  try{
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new DOMException('File origin','SecurityError')}});
    const campaign=newGame(2077,'eden'),a=stateHash(campaign);
    assert.equal(saveLocal(campaign),false);assert.equal(memoryOnly(),true);
    assert.ok(tick(campaign));const b=stateHash(campaign);
    assert.equal(saveLocal(campaign,'auto'),false);assert.notEqual(a,b);
    assert.equal(stateHash(loadLocal()),a);
    assert.equal(stateHash(loadLocal('auto')),b);
    assert.equal(store('settings','green'),false);assert.equal(read('settings'),'green');
  }finally{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage}
});
test('UTF-8 portable codes and JSON blobs retain a live council decision and accented names',async()=>{
  const s=newGame(2077,'alamo');
  for(let i=0;i<6;i++)assert.ok(tick(s));
  assert.ok(s.crisis);
  const code=encodeCampaign(s);
  assert.equal(code,Buffer.from(serialize(s)).toString('base64'));
  const resumed=decodeCampaign('\n'+code+'   ');
  assert.equal(stateHash(resumed),stateHash(s));
  assert.equal(stateHash(await importCampaign(new Blob([serialize(s)]))),stateHash(s));
  assert.throws(()=>decodeCampaign(''),/Paste/);
  assert.throws(()=>decodeCampaign('##'),/Base64/);
  assert.throws(()=>decodeCampaign(encodeCampaign(s).slice(12)));
  await assert.rejects(importCampaign({size:2000001}),/under 2 MB/);
});
