// Four optional positions along a single Eden campaign. Every order passes
// the ordinary simulation checks. No stock, service or map edits are made.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {bandsOf,capital} from '../src/sim/world.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {legendIds,rank,contactReady} from '../src/sim/legends.mjs';
import {validAdvisors} from '../src/sim/advisors.mjs';

export const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
export const packDir='.work/thirteen-promises';
const read=async id=>JSON.parse(await readFile('artifacts/phases/p7/'+id+'.json'));
export async function makePromises(){
  const eden=await read('eden');
  const game=sha(await readFile('dist/owb-texas-3d.html'));
  assert.equal(game,eden.sha256,'Use the verified Eden restoration from this build');
  const s=newGame(eden.seed,'eden'),crew=bandsOf(s),[watch,medics]=crew;
  const archive=new Map(),saves=[],steps=[];
  function play(command){
    const result=issue(s,command);
    assert(result.ok,'Day '+s.day+' '+command.type+' '+result.reason);
    steps.push({day:s.day,command,hash:stateHash(s)});
  }
  function until(day){
    while(s.day<day){
      assert.equal(s.crisis,null,'Unanswered crisis on day '+s.day);
      assert.ok(tick(s));assert.equal(s.result,null);
      assert.equal(stateHash(deserialize(serialize(s))),stateHash(s),'Daily restore on day '+s.day);
    }
    assert.equal(s.day,day);
  }
  const post=(...ids)=>ids.forEach(advisor=>play({type:'Advisor',task:'appoint',advisor}));
  const outfit=(a,b)=>[a,b].forEach((look,i)=>play({type:'SetLook',bandId:crew[i].id,look,ink:look==='rose'}));
  const custom=(band,custom)=>play({type:'Custom',bandId:band.id,custom});
  const travel=targetRegionId=>play({type:'Move',bandId:watch.id,targetRegionId});
  const save=(name,title)=>{
    const index=saves.length+1,file='0'+index+'-'+name+'.owb-save.json',data=serialize(s);
    const entries=Object.values(s.advisors?.roster||{});
    assert.equal(s.crisis,null);assert.equal(s.result,null);
    assert.ok(validAdvisors(s));assert.equal(s.factions.eden.eden,4);
    assert.deepEqual(deserialize(data),s);
    archive.set(file,data);
    saves.push({file,title,day:s.day,hash:stateHash(s),sha256:sha(data),bytes:Buffer.byteLength(data),
      orders:steps.length,caps:capital(s).stock.caps,contacts:legendIds.filter(id=>contactReady(s,id)).length,
      sworn:entries.length,kept:entries.filter(r=>r.terms==='kept').length,
      veterans:entries.filter(r=>rank(r)===1).length,legends:entries.filter(r=>rank(r)===2).length});
  };

  // Start where the 39-day browser restoration ended, on the same seed.
  for(const {day,...command} of eden.commands){until(day);play(command)}
  until(39);assert.equal(stateHash(s),eden.stages.at(-1).hash);
  until(40);
  outfit('scout','rose');
  for(const id of legendIds){
    assert(contactReady(s,id),id);
    for(const terms of ['paid','oath'])assert.equal(explain(s,{type:'Advisor',task:'hire',advisor:id,terms}),'');
  }
  save('open-channel','Open channel');

  // One complete round of radio calls, without spending a single cap.
  for(const advisor of legendIds)play({type:'Advisor',task:'hire',advisor,terms:'oath'});
  post('scout','rose','marshal');
  assert.equal(capital(s).stock.caps,saves[0].caps);
  assert(legendIds.every(id=>s.advisors.roster[id].due===53));
  save('thirteen-promises','Thirteen promises');

  // Five days guarding Junction count while the Watch clears the road.
  custom(medics,'medic');
  play({type:'Research',idea:'irrigation'});travel('brady');
  until(42);custom(watch,'scout');play({type:'Scavenge',bandId:watch.id});
  until(45);
  play({type:'Convoy',bandId:medics.id,item:'water',amount:10,purchase:null,targetRegionId:'austin'});
  travel('ballinger');until(47);travel('junction');
  assert.deepEqual(legendIds.filter(id=>s.advisors.roster[id].terms!=='kept'),['ribbon']);
  until(48);assert(legendIds.every(id=>s.advisors.roster[id].terms==='kept'));
  const trade={day:s.day,hash:stateHash(s)};
  until(51);
  assert(crew.every(b=>b.order.type==='Idle'&&b.regionId==='junction'));
  save('homecoming','Homecoming');

  // Fulfilling an oath contributes seven days toward thirty. Rotate the
  // three posts in 23-day shifts. Hold every lesson for the player.
  until(58);assert.equal(s.crisis.id,'drought');play({type:'CrisisChoice',choice:0});
  until(63);post('flint','t51','witch');
  until(86);post('duelist','ranger','warden');
  until(109);post('mohawk','oracle','halo');
  until(132);post('ribbon');
  until(140);assert.equal(s.crisis.id,'dominion');play({type:'CrisisChoice',choice:0});
  until(155);custom(watch,'scout');custom(medics,'medic');
  assert(s.dominion.active&&!s.dominion.tribute);
  assert(legendIds.every(k=>rank(s.advisors.roster[k])===2&&!s.advisors.roster[k].taught));
  for(const {id} of Object.values(s.advisors.posts))for(const b of crew)
    assert.equal(explain(s,{type:'Advisor',task:'teach',advisor:id,bandId:b.id}),'');
  outfit('t51','warden');
  save('legends-of-eden','Legends of Eden');
  assert.deepEqual(saves.map(r=>[r.day,r.contacts,r.sworn,r.kept,r.veterans,r.legends]),[
    [40,13,0,0,0,0],[40,13,13,0,0,0],[51,13,13,13,3,0],[155,13,13,13,0,13]
  ]);
  return {archive,manifest:{game,seed:s.seed,origin:s.player,saves,trade,steps}};
}

export async function checkPromises(game){
  const {archive,manifest}=await makePromises();
  assert.equal(manifest.game,game);
  const checked=await read('advisors/thirteen-promises');
  assert.deepEqual(checked.manifest,manifest);
  assert.equal(checked.pass,true);
  for(const k of ['errors','warnings','requests'])assert.deepEqual(checked[k],[]);
  assert.deepEqual(checked.imports,manifest.saves.map(o=>o.hash));
  assert.deepEqual(checked.recruited,legendIds);
  assert.equal(checked.trade,manifest.trade.hash);
  assert.equal(checked.homecoming,manifest.saves[2].hash);
  assert.equal(checked.contracts,manifest.saves[1].hash);
  assert.deepEqual(checked.profiles,legendIds);
  assert.equal(checked.restored,manifest.saves[3].hash);
  const after=(i,orders,advance=0)=>{
    const s=deserialize(archive.get(manifest.saves[i].file));
    for(const c of orders)assert(issue(s,{type:'Advisor',...c}).ok);
    for(let t=0;t<advance;t++)assert.ok(tick(s));
    return stateHash(s);
  };
  assert.equal(checked.lesson,after(2,[{advisor:'rose',task:'teach',bandId:'eden-2'}]));
  assert.equal(checked.final,after(3,[{advisor:'t51',task:'appoint'},
    {advisor:'t51',task:'teach',bandId:'eden-1'}],1));
  assert.deepEqual(checked.days.map(r=>r.day),[42,45,47,48,51,156]);
  assert.equal(checked.days.at(-1).hash,checked.final);
  assert.ok(checked.screens.length>=34);
  for(const v of checked.screens)assert.deepEqual(v.document,[1366,768]);
  const receipt=await read('advisors/promises-pack');
  assert.equal(receipt.sha256,sha(await readFile('artifacts/frontier/thirteen-promises.zip')));
  assert.equal(receipt.guide,sha(await readFile('docs/THIRTEEN-PROMISES.txt')));
  assert.deepEqual(receipt.saves,manifest.saves.map(v=>v.sha256));
  console.log('Replayed thirteen promises, an Austin water trade and four portable checkpoints through day 155.');
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const {archive,manifest}=await makePromises();
  await mkdir(packDir,{recursive:true});
  for(const [name,body] of archive)await writeFile(join(packDir,name),body);
  await writeFile(join(packDir,'record.json'),JSON.stringify(manifest,null,2)+'\n');
  for(const row of manifest.saves)console.log(row.day,row.title,row.hash,row.kept,'kept',row.legends,'legends');
}
