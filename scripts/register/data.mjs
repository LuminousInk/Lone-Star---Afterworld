// First-day reference taken from the live rules. All orders run in a new
// game, without the player's save or the browser's rendering clock.
import {FACTIONS,ORIGINS,REGION_IDS,REGIONS,sites} from '../../src/sim/canon_texas.mjs';
import {GEAR} from '../../src/sim/constants.mjs';
import {newGame,deserialize,serialize} from '../../src/sim/state.mjs';
import {stateHash} from '../../src/sim/hash.mjs';
import {bandsOf} from '../../src/sim/world.mjs';
import {issue} from '../../src/sim/commands.mjs';
import {playBot} from '../../src/sim/ai.mjs';
import {fieldAt} from '../../src/sim/field.mjs';
import {vaultAt} from '../../src/sim/vault.mjs';
import {LEGENDS,OFFICES} from '../../src/sim/legends.mjs';
import {looks} from '../../src/sim/appearances.mjs';
import {tick} from '../../src/sim/tick.mjs';
import {firstSurvey} from '../../src/ui/first-orders.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

export const seed=2077;
const project=([lon,lat])=>[Math.round((lon+106.95)*.855*24),Math.round((36.86-lat)*24)];
const point=id=>project([REGIONS[id].lon,REGIONS[id].lat]);
const model=({name,pop,coreNorms,prominentLeader:leader,gear,id,factionId,customs})=>({
  name,pop,norms:[...coreNorms],leader:leader.name,trait:leader.trait,gear:{...gear},id,factionId,
  customs:customs.map(c=>({id:c.id,level:c.level}))
});
export async function register(){
  const entries=FACTIONS.map(id=>{
    const o=ORIGINS[id],s=newGame(seed,id),pair=bandsOf(s);
    assert.equal(pair.length,2);
    const [first]=pair,home=o.home,to=firstSurvey(s,first);
    assert.ok(REGIONS[home].links.includes(to));
    const bands=pair.map(model);
    const initial=stateHash(s),fuel=first.gear.fuel;
    assert.ok(issue(s,{type:'Move',bandId:first.id,targetRegionId:to}).ok);
    const days=first.order.daysLeft;
    for(let d=0;d<days;d++)assert.ok(tick(s));
    assert.equal(first.regionId,to);
    assert.equal(s.day,days+1);
    const arrival=stateHash(s);
    assert.equal(stateHash(deserialize(serialize(s))),arrival);
    return {id,name:o.name,tag:o.tag,leader:o.leader,group:o.group,color:o.color,briefing:o.briefing,
      tension:o.tension,specialty:o.specialty,capital:o.capital,home:sites(home),homeId:home,to:sites(to),toId:to,
      fromXY:point(home),toXY:point(to),bands,days,fuel:fuel-first.gear.fuel,initial,arrival};
  });
  const {geometry}=JSON.parse(await readFile('vendor/texas.geojson'));
  assert.equal(geometry.type,'Polygon');
  const outline=geometry.coordinates.map(ring=>'M'+ring.map(p=>project(p).join(',')).join('L')+'Z').join('');
  const labels=Object.entries(GEAR).map(([key,value])=>[key,value.name]);
  const late=newGame(2082,'tex_bos');
  while(late.day<143){playBot(late);assert.ok(tick(late))}
  const veterans={day:143,bands:bandsOf(late).map(model),hash:stateHash(late)};
  assert.equal(veterans.hash,'05a021ee1304d11b');
  const figures=Object.entries(looks).map(([id,role])=>{
    const story=LEGENDS[id];
    if(!story)return {id,role};
    const {name,voice,perk,signal,radio,post,fee}=story;
    return {id,role,story:{name,office:OFFICES[post],voice,perk,signal,radio,fee,
      benefit:story.description(story.values[0]),legend:story.description(story.values[2])}};
  });
  const start=newGame(seed,'tex_bos');
  const places=REGION_IDS.map(id=>{
    const reg=REGIONS[id],station=fieldAt(id),home=entries.filter(e=>e.homeId===id).map(e=>e.id);
    const vault=vaultAt(start,id),ruin=reg.ruin;
    const subject=station?.name||(vault?'Storm vault':ruin||(home.length?'Capital':'Encampment'));
    return {id,name:sites(id),river:reg.river,subject,home,vault,ruin,xy:point(id),
      station:station?{name:station.name,description:station.description,days:station.days}:null,
      nearby:reg.links.map(sites),wreck:!!start.regions[id].wreck};
  });
  assert.equal(places.length,126);assert.equal(places.filter(p=>p.station).length,84);
  assert.equal(places.flatMap(p=>p.home).length,39);
  return {entries,veterans,figures,places,seed,labels,outline,points:REGION_IDS.map(point)};
}
