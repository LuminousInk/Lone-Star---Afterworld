// Create eight optional, paused campaign saves from the legal actions
// in the verified browser runs and from the ordinary decision controller.
// Only generated positions are written, always under the ignored .work/ tree.
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {playMoment,MOMENTS} from '../src/sim/moments.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {issue,explain} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root='.work/councils/';
await mkdir(root+'play',{recursive:true});
await mkdir(root+'saves',{recursive:true});
await copyFile('dist/owb-texas-3d.html',root+'play/owb-texas-3d.html');
await copyFile('docs/START-HERE.txt',root+'START-HERE.txt');
const main=JSON.parse(await readFile('artifacts/gate3/report.json'));
const eden=JSON.parse(await readFile('artifacts/phases/p7/eden.json'));
const hash=x=>createHash('sha256').update(x).digest('hex');
assert.equal(main.sha256,hash(await readFile(root+'play/owb-texas-3d.html')));
assert.equal(eden.sha256,main.sha256);
const list=[];
async function save(file,s,title,expected){
  assert.equal(s.result,null);
  if(expected)assert.equal(stateHash(s),expected);
  const data=serialize(s);
  const portable=deserialize(data),moment=MOMENTS[list.length];
  assert.equal(stateHash(portable),stateHash(s));
  // Keep two independent routes to each sample. Changes in interface
  // defaults must never silently diverge from the built-in scene.
  const builtIn=playMoment(moment.id);
  assert.equal(stateHash(portable),stateHash(builtIn),file+' starting position');
  assert.deepEqual(portable,deserialize(serialize(builtIn)),file+' inventory and orders');
  file+='.owb-save.json';
  const item={file,title,origin:s.player,day:s.day,seed:s.seed,council:s.crisis?.title||null,hash:stateHash(s),sha256:hash(data)};
  if(s.crisis)for(const choice of [0,1])assert.equal(explain(s,{type:'CrisisChoice',choice}),'');
  console.log(item.file,item.hash,s.crisis?.id,bandsOf(s).map(b=>[b.regionId,b.order.type,b.order.daysLeft,b.offers.length]));
  await writeFile(root+'saves/'+file,data);list.push(item);
}
function fromCommands(initial,log,stop){
  for(const {day,...cmd} of log.slice(0,stop)){
    while(initial.day<day)assert.ok(tick(initial));
    assert.equal(initial.day,day);assert.ok(issue(initial,cmd).ok);
  }
  return initial;
}
const dallas=(i)=>fromCommands(newGame(2077,'tex_bos'),main.commands,i);
const convoy=dallas(8);
assert.equal(bandsOf(convoy)[1].order.type,'Convoy');
await save('01-water-to-waco',convoy,'Texan Brotherhood',main.checks.find(x=>x.day===7&&x.label==='Move').hash);
for(const [name,id,opening,title] of [['02-hand-gang','lon_star','ambush','Lone Star'],['03-crusher','austin','crusher','Unity of Austin']]){
  const s=newGame(2077,id);
  while(!s.crisis&&s.day<12)assert.ok(tick(s));
  assert.equal(s.crisis?.id,opening);await save(name,s,title);
}
const a=newGame(2077,'alamo');
for(const targetRegionId of ['sam','houston','space','space']){
  if(a.crisis)assert.ok(issue(a,{type:'CrisisChoice',choice:0}).ok);
  const b=bandsOf(a)[0];
  assert.ok(issue(a,{type:b.regionId===targetRegionId?'Scavenge':'Move',bandId:b.id,targetRegionId}).ok);
  while(b.order.type!=='Idle')assert.ok(tick(a));
}
assert.equal(a.crisis?.id,'signal');
await save('04-space-center',a,'Alamo Chapter');
const h=dallas(main.commands.findIndex(o=>o.type==='Attack'));
while(h.day<16)assert.ok(tick(h));
assert.equal(explain(h,main.commands.find(o=>o.type==='Attack')),'');
await save('05-houston',h,'Texan Brotherhood',main.checks.find(x=>x.day===16&&x.label==='clock').hash);
const e=fromCommands(newGame(2077,'eden'),eden.commands);
while(e.day<38)assert.ok(tick(e));
assert.equal(e.factions.eden.eden,3);
await save('06-eden',e,'Eden');
assert.ok(tick(e));assert.equal(stateHash(e),eden.stages.at(-1).hash);
for(const [entry,file,title] of [[main.checkpoints[0],'07-calix','Texan Brotherhood'],[main.checkpoints[1],'08-shale','Shale’s Army']]){
 const s=newGame(entry.seed,entry.origin);
 while(s.day<entry.day){playBot(s);assert.ok(tick(s))}
 assert.equal(s.crisis.id,entry.crisis);await save(file,s,title,entry.hash);
}
await writeFile(root+'manifest.json',JSON.stringify({game:main.sha256,saves:list},null,2)+'\n');
