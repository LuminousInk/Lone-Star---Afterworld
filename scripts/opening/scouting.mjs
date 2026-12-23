// Derive the starting guide by actually taking the orders it describes.
// This is a read-only build tool. It never sees an existing campaign.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {FACTIONS,ORIGINS,REGIONS,sites} from '../../src/sim/canon_texas.mjs';
import {newGame,serialize,deserialize} from '../../src/sim/state.mjs';
import {stateHash} from '../../src/sim/hash.mjs';
import {bandsOf} from '../../src/sim/world.mjs';
import {routeFor,issue} from '../../src/sim/commands.mjs';
import {planJourney} from '../../src/sim/journey.mjs';
import {tick} from '../../src/sim/tick.mjs';
import {firstSurvey} from '../../src/ui/first-orders.mjs';

export const given=2077;
const carry=b=>({name:b.name,pop:b.pop,norms:b.coreNorms,gear:{...b.gear}});
const topics=s=>s.factions[s.player].ideas.filter(i=>i.unlocked).map(i=>i.name);
const save=s=>{
  const before=stateHash(s),after=deserialize(serialize(s));
  assert.equal(stateHash(after),before);
  return after;
};
function waitForOrder(s,band,days){
  const start=s.day;
  assert.ok(Number.isSafeInteger(days)&&days>0);
  for(let i=0;i<days;i++){
    assert.equal(s.crisis,null,'The guide must stop at a council');
    tick(s);
  }
  assert.equal(s.day,start+days);
  assert.equal(band.order.type,'Idle');
  return s.day;
}
function patrol(id,index,t){
  const s=newGame(given,id);
  const b=bandsOf(s)[index],start=stateHash(s);
  const cmd={type:'Move',bandId:b.id,targetRegionId:t};
  const road=routeFor(s,b,cmd);
  const travel=planJourney(s,b,road,cmd);
  const before=b.gear.fuel;
  assert.equal(stateHash(s),start);
  assert.ok(issue(s,cmd).ok);
  const arrived=waitForOrder(s,b,travel.days);
  assert.equal(b.regionId,t);
  assert.equal(before-b.gear.fuel,travel.fuel);
  assert.ok(s.factions[id].seen.includes(t));
  const p={start,arrived,fuel:travel.fuel,pack:{...b.pack},topics:topics(s),
    crisis:s.crisis?.title||null,arrival:stateHash(s)};
  // Verify the same position after saving on arrival, including a
  // simultaneous council. Never choose a response on the player's behalf.
  const resume=save(s);
  if(index||resume.crisis)return p;
  const scout=bandsOf(resume)[0];
  const scav=issue(resume,{type:'Scavenge',bandId:scout.id});
  assert.ok(scav.ok,scav.reason);
  const day=waitForOrder(resume,scout,3);
  const find=resume.log.find(q=>q.kind==='salvage'&&q.regionId===t);
  assert.ok(find,id+' has no salvage report');
  const notice=find.text.split(' · ')[1]?.split('.')[0];
  assert.ok(notice,id);
  p.cache={day,notice,ideas:topics(resume).filter(i=>!p.topics.includes(i)),
    council:resume.crisis?.title||null,hash:stateHash(save(resume))};
  return p;
}
export async function routes(){
  const table=(await readFile('SOURCES.md','utf8')).split('\n')
    .filter(l=>l.startsWith('| ')&&l.includes('wiki/File:'))
    .map(l=>l.split('|').map(c=>c.trim()));
  const art=new Map(table.map(c=>[c[1],c[6].match(/\[File\]\((https:\/\/oldworldblues\.wiki\.gg\/wiki\/File:[^ )]+)\)/)?.[1]]));
  const list=FACTIONS.map((id,i)=>{
    const s=newGame(given,id),bands=bandsOf(s),t=firstSurvey(s,bands[0]);
    const origin=ORIGINS[id];
    const file=art.get(origin.tag);
    assert.ok(t&&file,id);
    const [out,other]=[0,1].map(j=>patrol(id,j,t));
    assert.equal(out.start,other.start);
    assert.equal(out.start,stateHash(s));
    return {id,n:i+1,home:sites(origin.home),t,where:sites(t),ruin:REGIONS[t].ruin,
      file,band:bands.map(carry),out,other};
  });
  assert.equal(new Set(list.map(o=>o.file)).size,list.length);
  return list;
}
