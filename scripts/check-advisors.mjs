// Rebuild the observed states using normal campaign orders. No browser,
// write access, saved profiles or developer packages are needed here.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {newGame,deserialize,serialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {LEGENDS,OFFICES,TASKS,legendIds,rank} from '../src/sim/legends.mjs';
import {looks} from '../src/sim/appearances.mjs';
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
  // Inspecting a legend without equipping the outfit must leave the campaign untouched.
  for(const label of ['start','inspect without equipping','reopen ranger','reopen rose','reopen oracle'])record(label);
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
export async function checkUpgrade(sha256){
  const r=await read('artifacts/phases/p7/advisors/upgrade.json');
  assert.equal(r.previous,'011f71d5d29db82c38a49f146becd4bf942ce52dcec1ec5eeccb7265bf4e8c91');
  assert.equal(r.sha256,sha256);
  for(const key of ['errors','warnings','requests'])assert.deepEqual(r[key],[]);
  const s=newGame(2077,'eden');
  apply(s,move('brady'));assert(tick(s));const manual=stateHash(s);
  assert(tick(s));const auto=stateHash(s),moment=stateHash(playMoment('waco'));
  assert.deepEqual(r.restored,{auto,manual,moment});
  assert.deepEqual(r.before,{...r.restored,practice:''});
  assert.deepEqual(r.before,r.after);
  for(const field of ['exported','afterTravel','imported'])assert.equal(r[field],auto);
  apply(s,order('hire',{terms:'oath'}));apply(s,order('appoint'));
  assert.equal(r.appointment,stateHash(s));
  console.log('Matched three slots and a portable save made by public version 5, including a journey in progress.');
}
export function checkLessonFilm(r,sha256){
  assert.equal(r.sha256,sha256);
  for(const k of ['errors','warnings','requests'])assert.deepEqual(r[k],[]);
  assert.deepEqual([r.width,r.height,r.rate],[390,844,20]);
  const first=firstWeeks().visits;
  // The browser trial also tried an incorrect answer before choosing
  // shelter. The film proceeds directly to the right answer.
  const expected=first.slice(0,first.findIndex(row=>row.step==='finish')+1)
    .filter((row,i)=>row.step!==first[i-1]?.step);
  const finish=expected.at(-1);
  for(const label of ['continue practice','field advisor','3D inspection'])expected.push({...finish,step:label});
  assert.deepEqual(r.stops.map(({label:step,day,hash})=>({step,day,hash})),expected);
  assert.equal(r.saved,finish.hash);
  assert.ok(r.stops.every(s=>s.gl===0&&s.webgl2&&s.programs));
  const buttons=['send','day','day','shelter','oath','appoint','send','day','day','research','day','teach','day','records','keep'];
  assert.deepEqual(r.taps.map(t=>t.id),['learn',...buttons.map(k=>'learn:'+k),'tray:nav','advisors','advisorView','march']);
  assert.ok(r.taps.every((t,i)=>t.x>=0&&t.y>=0&&t.x<r.width&&t.y<r.height&&t.frame>(r.taps[i-1]?.frame||0)&&t.frame<r.frames));
  assert.equal(r.walkFrames,24);assert.equal(r.frames/r.rate,r.seconds);
  assert.ok(r.bytes>100000&&r.bytes<4000000);
  assert.match(r.movie,/^[0-9a-f]{64}$/);
  console.log('Matched all',r.taps.length,'taps from the Eden lesson through the 3D advisor inspection.');
}
export async function checkHandbook(){
  const guide=await readFile('ADVISORS.md','utf8');
  const lines=guide.split('\n').filter(line=>line.startsWith('| '));
  const table=cells=>'| '+cells.join(' | ')+' |';
  const site=guide.match(/\[Play the first week in Eden\]\((https:\/\/[^/]+\.chatgpt\.site\/)#learn\)/)?.[1];
  assert(site&&guide.includes(site+'models.html#legends/marshal'));
  for(const id of legendIds){
    const p=LEGENDS[id],link='['+p.name+']('+site+'studio.html#'+id+')';
    const contact=table([link,looks[id],OFFICES[p.post],p.signal,p.radio,p.fee]);
    const contract=table([p.name,p.description(p.values[0]),TASKS[p.contract].label]);
    for(const row of [contact,contract])assert.equal(lines.filter(line=>line===row).length,1,id+' missing or repeated advisor information');
  }
  assert.equal(lines.length,legendIds.length*2+4);
  console.log('Checked the contacts, costs, initial effects and promises in the advisor handbook.');
}
export async function checkAdvisors(sha256){
  await checkHandbook();
  await checkUpgrade(sha256);
  checkLessonFilm(await read('artifacts/phases/p7/advisors/first-week.json'),sha256);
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
  console.log('Replayed 22 advisor checkpoints and 31 practice steps, including separate saves in all three browsers.');
  const trial=await read('artifacts/frontier/advisors-sweep.json');
  assert.deepEqual(pairedTrial(50),trial);
  console.log('Matched 50 paired campaign years, including 50 saved advisor outcomes across',trial.report.nations,'nations.');
}
