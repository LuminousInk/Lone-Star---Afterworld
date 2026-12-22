import {REGIONS,NODES,ORIGINS,isMarketSite,sites} from './canon_texas.mjs';
import {div,inventory,U,gear,idle,NEEDS} from './constants.mjs';
export const bandsOf=(s,id=s.player)=>s.bands.filter(b=>b.factionId===id&&b.pop>0);
export const townsOf=(s,id=s.player)=>s.towns.filter(t=>t.owner===id);
export const townAt=(s,id)=>s.towns.find(t=>t.regionId===id);
export const bandById=(s,id)=>s.bands.find(b=>b.id===id&&b.pop>0);
export const capital=(s,id=s.player)=>townAt(s,s.factions[id]?.capital);
export const explored=(f,r)=>f.seen.includes(r);
export const frontier=(f,r)=>!explored(f,r)&&REGIONS[r].links.some(n=>explored(f,n));
export const position=b=>b.order.route?.[0]||b.regionId;
export const free=b=>b.order.type==='Idle';
export function log(s,id,text,kind='report',regionId=null){
  if(id!==s.player&&id!=='all')return;
  s.log.unshift({day:s.day,text,kind,regionId});
  if(s.log.length>75)s.log.pop();
}
export function createBand(s,id,origin,loc,[name,norm1,norm2,pop,trait,kit,leader]){
  const b={id,name,factionId:origin,regionId:loc,pop,prominentLeader:{name:leader||ORIGINS[origin].leader,trait,portraitGlyph:ORIGINS[origin].glyph},
    coreNorms:[norm1,norm2],customs:[],traumas:[],pride:0,health:U(93),motivation:U(70),
    isDominated:false,needs:Object.fromEntries(NEEDS.map(k=>[k,U(76)])),gear:gear(kit),order:idle(),
    pack:{rations:U(13),water:U(15)},recent:{explore:0,battle:0,trade:0,salvage:0,recover:0,guard:0},
    offers:[],privilege:0,loyalty:0,resentment:0,hunger:0,inCombat:0,rest:0,since:0,missing:0};
  s.bands.push(b); return b;
}
export function addTown(s,owner,regionId,stock=inventory([18,18,4,4])){
  // Civilian traders hold a separate, finite inventory. A charter or a
  // military occupation cannot make the same equipment appear twice.
  const market=isMarketSite(regionId,owner)?inventory([0,0,0,regionId==='abilene'?320:205],
    [32,regionId==='dallas'?16:9,regionId==='san_antonio'?6:3,regionId==='abilene'?17:7,60,45,25]):null;
  const town={regionId,owner,stock,market,buildings:[],queue:null,guard:65,damage:0,growth:0};
  s.towns.push(town);return town;
}
export const moodAvg=(a,key)=>a.length?div(a.reduce((v,b)=>v+(key==='motivation'?b.motivation:b.needs[key]),0),a.length):0;
export function unity(s,id=s.player){
  const bands=bandsOf(s,id),f=s.factions[id];
  const nodes=Object.keys(NODES).filter(k=>{
    const owner=townAt(s,k)?.owner;
    return owner===id||f.charters[k]===owner&&!!owner;
  });
  return {nodes,trust:moodAvg(bands,'trust'),motivation:moodAvg(bands,'motivation'),days:f.unionDays};
}
export function score(s,id) {
  const u=unity(s,id),f=s.factions[id];
  return u.nodes.length*90+townsOf(s,id).length*36+bandsOf(s,id).reduce((n,b)=>n+b.pop,0)
    +div(u.trust+u.motivation,20)+f.seen.length+f.ideas.filter(i=>i.researched).length*10+f.renown;
}
export const leaders=s=>Object.keys(s.factions).filter(id=>s.factions[id].alive).map(id=>({id,score:score(s,id)})).sort((a,b)=>b.score-a.score);
// The order of links determines ties. A survey reaches the first unknown
// stretch but never expands it. Distant frontiers and the journey menu
// share one queue per decision rather than rebuilding it per destination.
export function routesFrom(from,f=null,goal=null){
  const known=f?new Set(f.seen):null;
  const parent=new Map(),queue=[];
  if(Object.hasOwn(REGIONS,from)){parent.set(from,null);queue.push(from)}
  search:for(const r of queue){
    for(const next of REGIONS[r].links){
      if(parent.has(next))continue;
      parent.set(next,r);
      if(next===goal)break search;
      if(!known||known.has(next))queue.push(next);
    }
  }
  function path(to){
    if(!parent.has(to))return null;
    const steps=[];
    for(let k=to;k!==from;k=parent.get(k))steps.push(k);
    return steps.reverse();
  }
  return {known,path};
}
export function pathTo(from,to,f=null){
  if(!Object.hasOwn(REGIONS,from)||!Object.hasOwn(REGIONS,to))return null;
  if(from===to)return [];
  if(REGIONS[from].links.includes(to))return [to];
  return routesFrom(from,f,to).path(to);
}
export function severCharters(s,region){
  for(const f of Object.values(s.factions)) if(f.charters[region]){
    delete f.charters[region];
    log(s,f.id,`The ${sites(region)} charter has fallen.`,'danger',region);
  }
}
export function resettle(s,id){
  const f=s.factions[id]; if(!f)return;
  if(capital(s,id)?.owner!==id)f.capital=townsOf(s,id)[0]?.regionId??null;
}
export function assetsAt(s,region,id){
  const t=townAt(s,region);
  return t?.owner===id?t.stock:s.regions[region].cache;
}
export function remember(b,t){if(!b.traumas.includes(t))b.traumas.push(t)}
export const isEnemy=(f,id)=>f.wars.includes(id);
export function declareWar(s,a,b){
  for(const [id,other] of [[a,b],[b,a]]){
    const f=s.factions[id];if(!f)continue;
    if(!isEnemy(f,other))f.wars.push(other);
    for(const k of Object.keys(f.charters)) if(f.charters[k]===other)delete f.charters[k];
  }
}
