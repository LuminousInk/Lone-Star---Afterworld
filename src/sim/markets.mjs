// Five city names and the road graph are public. Everything else about a
// trade node, including its council and contracts, is behind the shroud.
import {U,knows,law} from './constants.mjs';
import {NODES,isMutant} from './canon_texas.mjs';
import {routesFrom,townAt} from './world.mjs';

export const charterCost=(f,owner)=>U((isMutant(owner)&&knows(f,'integration')?26:52)+(law(f,'citizens')?0:8));
export const charterHolder=(s,r)=>Object.values(s.factions).find(f=>f.alive&&f.charters[r])?.id||null;

export function prospects(s,f,from=f.capital){
  const known=routesFrom(from,f),map=routesFrom(from);
  return Object.keys(NODES).map(id=>{
    if(!known.known.has(id)){
      // Return only the accessible leg, never a route through hidden ground.
      const road=map.path(id);
      const step=road?.find(key=>!known.known.has(key));
      return {id,stage:'survey',step,legs:road?.length,route:known.path(step)};
    }
    const t=townAt(s,id),owner=t?.owner;
    const route=known.path(id);
    const card={id,owner,step:id,route,legs:route?.length};
    if(!t)return {...card,stage:'vacant'};
    if(owner===f.id)return {...card,stage:'held'};
    if(f.charters[id]===owner)return {...card,stage:'signed'};
    const holder=charterHolder(s,id);
    if(holder)return {...card,stage:'rival',holder};
    if(f.wars.includes(owner))return {...card,stage:'hostile'};
    const rep=f.relations[owner]||0;
    const fee=charterCost(f,owner);
    const stage=rep<25?'trade':!knows(f,'convoys')?'study':'visit';
    return {...card,stage,rep,fee};
  });
}

// Keep enough to weather a bad week. Sell surplus first when a party lacks
// the fee. These are proposals for the trading screen, never free supplies.
export function proposeCargo(s,f,from,to){
  if(!f.seen.includes(from)||!f.seen.includes(to))return null;
  const base=townAt(s,from),target=townAt(s,to);
  if(base?.owner!==f.id||!target?.market||target.owner===f.id||f.wars.includes(target.owner))return null;
  const g=base.stock,m=target.market;
  if(m.caps){
    const item=g.water>g.rations&&s.weather.type!=='Drought'?'water':'rations';
    if(g[item]>=U(55))return {item,amount:Math.min(25,Math.floor(g[item]/10)-45)};
  }
  if(g.caps<=U(40))return null;
  const purchase=['laserRifles','powerArmor','medStims','fuel'].find(k=>m[k]);
  return {item:'caps',amount:24,purchase};
}
