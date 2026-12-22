// Utility functions score only surveyed terrain, the public highway network
// and an actor's own gear. They do not place orders or modify the world.
import {HIGHWAYS,REGIONS,NODES} from './canon_texas.mjs';
import {CUSTOMS,div,level} from './constants.mjs';
import {townAt,pathTo} from './world.mjs';
import {defenses,power} from './combat.mjs';

const roads=new Set(Object.values(HIGHWAYS).flatMap(route=>route.split(' ')));
export function bestOf(items,score){
  let best=null,value=-Infinity;
  for(const k of items){
    const total=score(k);
    if(total>value){best=k;value=total}
  }
  return best;
}
export function traditionUtility(b,id){
  const c=CUSTOMS[id],g=b.gear;
  if(level(b,id)===3)return -1;
  const equipment={drill:Math.min(g.powerArmor*4,42),scout:b.pack.rations<100?46:17,
    medic:b.health<720?60:14,guard:g.scrapBikes*2,raider:b.pop>28?24:12,
    sentinel:b.since>40?18:10,scav:25};
  return equipment[id]+c.norms.filter(k=>b.coreNorms.includes(k)).length*30+
    Math.min(60,div(b.recent[c.action],2))+(b.traumas.includes(c.memory)?25:0);
}
export function surveyUtility(s,b,site,roadsFrom=null){
  const f=s.factions[b.factionId];
  const route=roadsFrom?roadsFrom.path(site):pathTo(b.regionId,site,f);
  if(!route)return -Infinity;
  let danger=0;
  for(const k of route.slice(0,-1))danger+=s.regions[k].raid?45:div(s.regions[k].threat,3);
  const nearRoad=roads.has(site);
  let network=0;
  for(const k of REGIONS[site].links)if(roadsFrom?!roadsFrom.known.has(k):!f.seen.includes(k))network++;
  const cost=b.gear.fuel&&b.gear.scrapBikes?9:16;
  // A road junction is valuable even when nothing is known about its inhabitants.
  return (nearRoad?12:0)+network*4-route.length*cost-danger;
}
export function attackUtility(s,b,site){
  const id=b.factionId,f=s.factions[id];
  if(!f.seen.includes(site))return -Infinity;
  const owner=townAt(s,site)?.owner;
  const advantage=power(s,b,false,owner)-defenses(s,site,id).value;
  return advantage+(NODES[site]?70:0)+(f.wars.includes(owner)?100:0)-
    14*(pathTo(b.regionId,site,f)?.length??50)-(f.relations[owner]||0);
}
