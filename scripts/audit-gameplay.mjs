// Replayable examples for GAMEPLAY.md. Only ordinary new games, portable
// saves, orders and daily ticks are used. This checks our Texas rules.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {FACTIONS,REGIONS,REGION_IDS,SEATS,BACKCOUNTRY} from '../src/sim/canon_texas.mjs';
import {bandsOf,capital,townsOf,townAt} from '../src/sim/world.mjs';
import {NEEDS,CUSTOMS,GEAR_KEYS,inventory} from '../src/sim/constants.mjs';
import {needWeights,reportedRaid,mood} from '../src/sim/bands.mjs';
import {playMoment,MOMENTS} from '../src/sim/moments.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {vaultAt} from '../src/sim/vault.mjs';
import {hasRoof} from '../src/sim/field.mjs';

const restore=x=>deserialize(serialize(x));
function verify(s){
  const hash=stateHash(s);
  assert.equal(stateHash(restore(s)),hash);
  return hash;
}
function send(s,cmd){
  const verdict=issue(s,cmd);
  assert.ok(verdict.ok,cmd.type+' '+verdict.reason);
}
function openingReport(){
  const roads=new Set();
  for(const id of REGION_IDS)for(const end of REGIONS[id].links){
    assert.ok(REGIONS[end].links.includes(id));
    roads.add([id,end].sort().join('~'));
  }
  const visits=new Set([REGION_IDS[0]]);
  for(const id of visits)for(const end of REGIONS[id].links)visits.add(end);
  const map={locations:visits.size,roads:roads.size,seats:SEATS.length,rural:BACKCOUNTRY.length};
  assert.deepEqual(map,{locations:126,roads:332,seats:42,rural:84});
  let bands=0;
  for(const origin of FACTIONS){
    const s=newGame(2077,origin),f=s.factions[origin];
    assert.equal(townsOf(s,origin).length,1);
    assert.deepEqual(f.seen,[f.capital]);
    assert.equal(f.laws.length,4);
    assert.equal(f.ideas.filter(i=>i.unlocked).length,0);
    assert.equal(bandsOf(s).length,2);
    for(const b of bandsOf(s)){
      assert.ok(b.name&&b.prominentLeader.name&&b.prominentLeader.trait);
      assert.ok(b.pop>=10&&b.pop<=120);
      assert.deepEqual([b.pride,b.health,b.motivation],[0,850,700]);
      assert.equal(b.coreNorms.length,2);assert.notEqual(...b.coreNorms);
      assert.deepEqual(Object.keys(b.needs).sort(),[...NEEDS].sort());
      assert.deepEqual(Object.keys(b.gear).sort(),[...GEAR_KEYS].sort());
      bands++;
    }
  }
  assert.equal(bands,78);
  return {...map,origins:FACTIONS.length,bands};
}
function decision(s,choice){
  const x=restore(s),name=x.crisis.choices[choice].label;
  assert.equal(tick(x),false);
  send(x,{type:'CrisisChoice',choice});
  const from=capital(s).stock,to=capital(x).stock;
  const delta={};
  for(const k of Object.keys(to))if(to[k]!==from[k]){
    delta[k]=(to[k]-from[k])/(GEAR_KEYS.includes(k)?1:10);
  }
  const record={name,delta,bands:bandsOf(x).map(b=>({name:b.name,trust:b.needs.trust/10,pride:b.pride/10})),
    wars:[...x.factions[x.player].wars],tribute:x.dominion.tribute,next:x.dominion.next,
    follow:x.effects.filter(e=>!s.effects.some(a=>e.type===a.type&&e.due===a.due)),hash:verify(x)};
  assert.ok(tick(x));
  return {...record,tomorrow:verify(x)};
}
function details(s,id){
  if(s.crisis){
    const rows=[decision(s,0),decision(s,1)];
    assert.notEqual(rows[0].hash,rows[1].hash);assert.notEqual(rows[0].tomorrow,rows[1].tomorrow);
    if(id==='crusher'){
      assert.ok(rows[0].wars.includes('shale')&&!rows[1].wars.includes('shale'));
      assert.deepEqual(rows.map(r=>r.bands[1].trust),[56.7,93.7]);
      assert.ok(rows[0].follow.some(e=>e.type==='assembly'));
    }else if(id==='ambush'){
      assert.equal(rows[0].delta.ammo,-8);assert.equal(rows[1].delta.caps,-16);
      assert.ok(rows[1].follow.some(e=>e.type==='toll'));
    }else if(id==='signal'){
      assert.equal(rows[0].delta.scrap,-12);assert.equal(rows[1].delta.laserRifles,4);
    }else{
      const rival=id==='calix'?'shale':'tex_bos';
      assert.ok(rows[0].wars.includes(rival)&&!rows[0].tribute);
      assert.ok(rows[1].tribute&&!rows[1].wars.includes(rival));
      assert.equal(rows[1].next,s.day+30);
    }
    return {choices:rows};
  }
  const [a,b]=bandsOf(s);
  if(id==='waco'){
    assert.equal(b.order.type,'Convoy');assert.equal(b.order.cargo.water,100);
    const before=structuredClone(s.regions.waco.cache);
    assert.deepEqual(before,inventory([3.2,24,56,34]));
    assert.equal(b.order.leaveCache,true);
    assert.ok(tick(s)&&tick(s));assert.equal(a.offers.length,3);
    const after=structuredClone(s.regions.waco.cache);
    assert.deepEqual(after,inventory([1.3,34,56,34]));
    const offers=a.offers.map(custom=>{
      const x=restore(s);
      send(x,{type:'Custom',bandId:a.id,custom});
      assert.equal(bandsOf(x)[0].pride,0);
      return {custom,name:CUSTOMS[custom].name,hash:verify(x)};
    });
    assert.equal(new Set(offers.map(o=>o.hash)).size,3);
    return {day:s.day,offers,cache:{before,after}};
  }
  if(id==='eden'){
    assert.equal(s.factions.eden.eden,3);
    assert.ok(tick(s));assert.equal(s.factions.eden.eden,4);
    assert.ok(a.traumas.includes('G.E.C.K. Restored'));
    return {stage:4,day:s.day,hash:verify(s)};
  }
  if(id==='houston'){
    const x=restore(s);
    send(x,{type:'Attack',bandId:a.id,targetRegionId:'houston'});assert.ok(tick(x));
    assert.ok(x.battles[0].won);assert.equal(townAt(x,'houston').owner,x.player);
    const [r]=bandsOf(x);
    const cost={people:a.pop-r.pop,ammo:a.gear.ammo-r.gear.ammo,fuel:a.gear.fuel-r.gear.fuel};
    assert.deepEqual(cost,{people:1,ammo:4,fuel:2});
    assert.ok(tick(s));assert.notEqual(townAt(s,'houston').owner,s.player);
    return {cost,attack:verify(x),hold:verify(s)};
  }
  if(id==='needs'){
    const raid=reportedRaid(s,b),weights=needWeights(s,b);
    assert.equal(raid,'houston');assert.equal(weights.security,2);assert.equal(weights.hydration,4);
    const before=mood(b);
    send(s,{type:'Coerce',bandId:b.id});
    const after=mood(b);
    assert.equal(before,'Inspired');assert.equal(after,'Dominated');
    assert.equal(needWeights(s,b).trust,4);
    return {raid,weights,before,after,hash:verify(s)};
  }
  assert.equal(id,'vault');
  return {plans:['refuge','emptied'].map(plan=>{
    const x=restore(s),targetRegionId=a.regionId;
    const cmd={type:'OpenVault',targetRegionId,bandId:a.id,plan};
    send(x,cmd);
    assert.equal(vaultAt(x,targetRegionId),plan);
    assert.equal(hasRoof(x.regions[targetRegionId]),plan==='refuge');
    const {gear:g,needs:n}=bandsOf(x)[0];
    const delta=[g.ammo-a.gear.ammo,g.fuel-a.gear.fuel,g.medStims-a.gear.medStims];
    assert.deepEqual(delta,plan==='refuge'?[0,-4,0]:[14,7,5]);
    const hash=verify(x);assert.equal(issue(x,cmd).ok,false);assert.equal(stateHash(x),hash);
    return {plan,ammo:delta[0],fuel:delta[1],medStims:delta[2],trust:n.trust/10,hash};
  })};
}
export async function audit(){
  const sha256=createHash('sha256').update(await readFile('dist/owb-texas-3d.html')).digest('hex');
  const opening=openingReport();
  const moments=MOMENTS.map(({id,seed,origin,day})=>{
    const s=playMoment(id),hash=verify(s);
    return {id,origin,day,seed,hash,result:details(s,id)};
  });
  return {sha256,opening,moments};
}
if(import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const report=await audit();
  await writeFile(process.argv[2]||'artifacts/phases/p7/decisions.json',JSON.stringify(report,null,2)+'\n');
  console.log('Verified',report.opening,'and',report.moments.length,'playable examples');
}
