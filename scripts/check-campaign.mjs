// Reconnect each browser recording to the exact campaign route that
// produced it. Replays run offline with the standard library alone.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {tick} from '../src/sim/tick.mjs';
import {issue} from '../src/sim/commands.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {playMoment} from '../src/sim/moments.mjs';
import {motivationTerms,reportedRaid,needWeights} from '../src/sim/bands.mjs';
import {audit} from './audit-gameplay.mjs';
import {portableHash} from './opening/portable.mjs';

const send=(s,cmd)=>assert.ok(issue(s,cmd).ok,cmd.type+' on day '+s.day);
export function checkPressure(s,record,weather){
  const b=bandsOf(s)[1],weights=needWeights(s,b);
  const terms=motivationTerms(b,weights);
  assert.equal(s.weather.type,weather);
  assert.equal(b.regionId,'austin');
  assert.equal(reportedRaid(s,b),'houston');
  assert.deepEqual([weights.security,weights.hydration,weights.shelter],
    weather==='Drought'?[2,4,1]:[2,2,5]);
  assert.deepEqual(record,{id:b.id,day:s.day,seed:s.seed,site:b.regionId,alert:'houston',
    weather,weights,terms,hash:stateHash(s)});
}

function replayMoment(row,observed){
  const {id,origin,day,hash:start}=row;
  const s=playMoment(id),bandId=bandsOf(s)[0].id;
  assert.equal(stateHash(s),start);
  if(s.crisis)send(s,{type:'CrisisChoice',choice:0});
  else if(id==='vault')send(s,{type:'OpenVault',bandId,targetRegionId:'bigbend',plan:'refuge'});
  else if(id==='houston')send(s,{type:'Attack',bandId,targetRegionId:'houston'});
  assert.ok(tick(s));
  assert.deepEqual({id,origin,day,start,after:stateHash(s)},
    {id:observed.id,origin:observed.origin,day:observed.day,start:observed.start,after:observed.after});
}

export async function checkCampaign(report){
  async function read(name){
    const r=JSON.parse(await readFile('artifacts/phases/p7/'+name+'.json','utf8'));
    assert.equal(r.sha256,report.sha256,'Release changed since '+name);
    if(name!=='decisions'){
      for(const key of ['errors','warnings','requests'])assert.deepEqual(r[key],[],name+'/'+key);
      if(name!=='examples')assert.equal(r.pass,true);
    }
    return r;
  }
  const decisions=await read('decisions');
  assert.deepEqual(decisions,await audit());
  const guide=await read('guide');
  assert.match(guide.guide,/^[0-9a-f]{64}$/);
  const atlas=await portableHash();
  assert.deepEqual(guide.patrols,{atlas,game:report.sha256,links:40,preview:'eden'});
  assert.deepEqual(guide.links,decisions.moments.map(m=>m.id));
  assert.equal(guide.lesson,stateHash(newGame(2077,'eden')));
  assert.deepEqual(guide.layouts.map(t=>t.width),[1366,768,390,320,844]);
  assert.ok(guide.layouts.every(t=>!t.overflow&&t.failures.length===0));
  const moments=await read('moments'),examples=await read('examples');
  const contracts=JSON.parse(await readFile('artifacts/phases/p7/advisors/thirteen-promises.json','utf8'));
  assert.equal(contracts.manifest.game,report.sha256);
  assert.deepEqual(guide.positions,contracts.imports);
  assert.deepEqual(guide.starts,[...new Map(examples.trials.map(t=>[t.file,t.imported])).values()]);
  assert.equal(guide.starts.length,8);assert.equal(guide.positions.length,4);
  assert.equal(moments.records.length,10);
  assert.equal(moments.records.length,decisions.moments.length);
  for(const [i,row] of decisions.moments.entries()){
    replayMoment(row,moments.records[i]);
    if(i<8){
      const rows=examples.trials.filter(t=>t.file.startsWith('0'+(i+1)+'-'));
      assert.ok(rows.length&&rows.every(t=>t.imported===row.hash),row.id+' sample');
    }
  }
  const main=newGame();
  assert.ok(tick(main)&&tick(main));
  assert.equal(moments.main,stateHash(main));
  assert.equal(moments.returned,moments.main);
  assert.equal(moments.resumed,moments.records.at(-1).after);
  assert.deepEqual(moments.small.map(m=>m.name),['phone-eden','phone-paradise','phone-shelter','phone-vault']);
  for(const frame of moments.small){
    assert.deepEqual([frame.width,frame.height],[390,844]);
    assert.deepEqual(frame.overflow,[false,false,false]);assert.ok(frame.colors>500);
  }
  const needs=await read('needs'),austin=playMoment('needs');
  checkPressure(austin,needs.pressure,'Drought');
  assert.equal(needs.pressure.hash,decisions.moments.find(r=>r.id==='needs').hash);
  for(const type of ['Gift','Coerce','Coerce'])send(austin,{type,bandId:needs.pressure.id});
  assert.equal(stateHash(austin),needs.hash);
  for(const f of needs.frames)assert.deepEqual(f.problems,[]);
  const vault=await read('vault'),d=decisions.moments.find(r=>r.id==='vault');
  const {plans}=d.result;
  assert.deepEqual(vault.visits.map(v=>v.name),['sealed','collapse-preview','shelter-preview','refuge','emptied']);
  assert.deepEqual(vault.visits.map(v=>v.hash),[d.hash,d.hash,d.hash,...plans.map(p=>p.hash)]);
  assert.deepEqual(vault.visits.map(v=>v.place.condition),['sealed','sealed','sealed','refuge','emptied']);
  assert.deepEqual(vault.visits.map(v=>v.view.status),['vault-sealed','vault-emptied','vault-refuge','vault-refuge','vault-emptied']);
  assert.deepEqual(vault.results.map(({plan,hash})=>({plan,hash})),plans.map(({plan,hash})=>({plan,hash})));
  for(const {view} of vault.visits)assert.ok(view.programsOK&&view.triangles>1500&&view.glError===0);
  const convoy=report.gl.find(r=>r.name==='convoy');
  assert.deepEqual(convoy.models.traffic,['austin-1','tex_bos-2']);
  assert.equal(convoy.models.moving,convoy.models.traffic.length);
  assert.ok(convoy.roads.wrecks>=30&&convoy.roads.poles>=30&&convoy.flora.snags>=800);
  console.log('Replayed 10 campaign moments, both Big Bend outcomes, the Austin needs and the main save. Confirmed the comparison guide, 39 local starts, Eden tutorial and ten playable moments.');
}
