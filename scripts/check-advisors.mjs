// Rebuild the observed states using normal campaign orders. No browser,
// write access, saved profiles or developer packages are needed here.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {newGame,deserialize,serialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {legendIds,rank} from '../src/sim/legends.mjs';
import {playMoment} from '../src/sim/moments.mjs';
import {pairedTrial} from './advisor-trial.mjs';

const read=async f=>JSON.parse(await readFile(f,'utf8'));
const move=targetRegionId=>({type:'Move',bandId:'eden-1',targetRegionId});
const study={type:'Research',idea:'irrigation'};
const order=(task,extra={})=>({type:'Advisor',advisor:'scout',task,...extra});
const vote=choice=>({type:'CrisisChoice',choice});
const lesson=order('teach',{bandId:'eden-2'});
function apply(state,cmd){
  const reply=issue(state,cmd);assert(reply.ok,reply.reason);
}
export function recruitment(){
  let s=newGame(2077,'eden');
  const hashes=[],record=label=>hashes.push({day:s.day,label,hash:stateHash(s)});
  const send=cmd=>{apply(s,cmd);record(cmd.task||cmd.type)};
  const days=n=>{for(let i=0;i<n;i++)assert(tick(s));record('advance '+n)};
  // Studying three models should have no effect on the actual campaign.
  for(const label of ['start','inspect without equipping','reopen ranger','reopen rose'])record(label);
  send(move('brady'));days(2);
  send(order('hire',{terms:'oath'}));send(order('appoint'));
  send(move('ballinger'));days(2);
  send(study);days(1);assert.equal(rank(s.advisors.roster.scout),1);
  send(lesson);
  send(order('hire',{advisor:'witch',terms:'paid'}));
  send(order('appoint',{advisor:'witch'}));days(1);
  assert.equal(s.crisis.id,'opening_eden');send(vote(1));
  s=deserialize(serialize(s));
  const restored=stateHash(s);record('resume from disk');
  send(order('relieve'));send(order('appoint'));days(1);
  return {restored,hashes};
}
export function firstWeeks(){
  const visits=[],endings=[],dallas=stateHash(newGame(2077,'tex_bos'));
  const slots={auto:dallas,manual:dallas,moment:stateHash(playMoment('waco'))};
  for(const [terms,choice] of [['oath',0],['paid',1]]){
    const s=newGame(2077,'eden');
    const step=(name,command)=>{
      if(command==='tick')assert(tick(s));
      else if(command)apply(s,command);
      visits.push({step:name,day:s.day,hash:stateHash(s)});
    };
    step('junction');step('enroute',move('brady'));
    step('arrive','tick');step('needs','tick');
    step('needs');step('contact');
    step('seat',order('hire',{terms}));step('next',order('appoint'));
    step('crossing',move('ballinger'));step('river','tick');step('idea','tick');
    step('credit',study);
    if(terms==='oath'){step('lesson','tick');step('council',lesson)}
    else step('council','tick');
    step('crisis','tick');step('finish',vote(choice));
    endings.push({terms,choice,hash:stateHash(s)});
    if(terms==='oath'){
      const next=deserialize(serialize(s));assert(tick(next));
      slots.practice=stateHash(next);
    }
  }
  return {visits,endings,slots};
}
export async function checkAdvisors(sha256){
  const {restored,hashes}=recruitment(),{visits,endings,slots}=firstWeeks();
  for(const engine of ['chromium','firefox','webkit']){
    const files='artifacts/phases/p7/advisors/'+engine+'-';
    const dossier=await read(files+'contacts.json');
    const guide=await read(files+'tutorial.json');
    const fitting=await read(files+'layout.json');
    for(const r of [dossier,guide,fitting]){
      assert.equal(r.engine,engine);assert.equal(r.sha256,sha256);
      if(r===fitting)continue;
      assert.deepEqual(r.errors,[]);assert.deepEqual(r.warnings,[]);assert.deepEqual(r.requests,[]);
      assert(r.screens.length>0&&r.screens.every(s=>s.minContrast>=4.5));
    }
    assert.deepEqual(dossier.profiles,legendIds);
    assert.equal(dossier.restored,restored);assert.deepEqual(dossier.hashes,hashes);
    assert(dossier.screens.length>=51);
    assert.deepEqual(guide.visits,visits);assert.deepEqual(guide.endings,endings);assert.deepEqual(guide.slots,slots);
    assert(fitting.count>=126);
    assert.deepEqual(fitting.viewports.map(v=>[v.width,v.height]),[[1366,768],[1280,720],[1024,680],[768,1024],
      [390,844],[360,640],[320,568],[844,390],[667,375],[568,320]]);
    for(const v of fitting.viewports){
      assert.equal(v.failures,0);
      if(v.width>=1000)assert.equal(v.internalScroll,0);
    }
  }
  console.log('Replayed 21 advisor checkpoints and 31 practice steps, including separate saves in all three browsers.');
  const trial=await read('artifacts/frontier/advisors-sweep.json');
  assert.deepEqual(pairedTrial(50),trial);
  console.log('Matched 50 paired campaign years, including 50 saved advisor outcomes across',trial.report.nations,'nations.');
}
