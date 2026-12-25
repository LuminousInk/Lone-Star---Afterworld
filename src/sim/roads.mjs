// Optional itineraries on the surveyed graph. The default AI and player route
// still use the original breadth-first tie breaks. Never cache across days.
import {REGIONS,sites} from './canon_texas.mjs';
import {explored,routesFrom} from './world.mjs';
import {ambushRisk} from './economy.mjs';
import {itinerary} from './journey.mjs';

export function checkedRoad(b,f,c){
  const steps=c.road;
  if(!['Convoy','Move','Migrate'].includes(c.type)||!Array.isArray(steps)||
     !steps.length||steps.length>f.seen.length+1||steps.at(-1)!==c.targetRegionId)return null;
  let prev=b.regionId;
  const used=new Set([prev]);
  for(const id of steps){
    if(used.has(id)||!REGIONS[prev].links.includes(id)||
       (!explored(f,id)&&(id!==c.targetRegionId||c.type!=='Move')))return null;
    used.add(id);prev=id;
  }
  return steps.slice();
}

// Dijkstra with a maximum-survival objective. Each intermediate stop
// is visited twice. The fixed endpoints don't change the ranking.
// A common denominator gives exact comparisons even on very long routes.
function safest(s,b,end,known){
  const start=b.regionId,unit=10000n**BigInt(known.size);
  const best=new Map([[start,{score:unit,path:[]}]]);
  const done=new Set();
  const better=(a,b)=>!b||a.score>b.score||a.score===b.score&&a.path.length<b.path.length;
  while(true){
    let next,top;
    for(const [id,candidate] of best)if(!done.has(id)&&better(candidate,top)){
      next=id;top=candidate;
    }
    if(!top||next===end)return top?.path;
    done.add(next);
    for(const id of REGIONS[next].links){
      if(done.has(id)||!known.has(id))continue;
      const survival=BigInt(100-ambushRisk(s,b,id));
      const item={score:top.score*survival*survival/10000n,path:[...top.path,id]};
      if(better(item,best.get(id)))best.set(id,item);
    }
  }
}

export function riskPercent(s,b,legs){
  // Round once, after both directions. Rounded estimates below 1% or
  // above 99% must never suggest certainty if there is a possible ambush.
  let safe=1n,all=1n;
  for(const {to} of legs){safe*=BigInt(100-ambushRisk(s,b,to));all*=100n}
  if(safe===all)return '0%';
  const risk=Number(((all-safe)*100n+all/2n)/all);
  return risk===0?'<1%':risk===100?'>99%':risk+'%';
}

export function roadOptions(s,b,end,type){
  const f=s.factions[b.factionId],start=b.regionId;
  const graph=routesFrom(start,f),direct=graph.path(end),options=[],seen=new Set();
  if(!direct?.length||type!=='Move'&&!graph.known.has(end))return [];
  function add(path,label){
    if(!path||seen.has(path.join('/')))return;
    const key=path.join('/');
    seen.add(key);
    const trip=itinerary(b,path,type);
    const risk=type==='Convoy'?riskPercent(s,b,trip.legs):'';
    options.push({path,key,label,days:trip.days,risk});
  }
  add(direct,'Fastest');
  if(type==='Convoy')add(safest(s,b,end,graph.known),'Lowest risk');
  // Join the two breadth-first trees at a surveyed waypoint. Reject any
  // overlap so the driver can't loop or reach a destination prematurely.
  const reverse=routesFrom(end,f);
  for(const via of graph.known){
    if(via===start||via===end)continue;
    const a=graph.path(via),z=reverse.path(via);
    if(!a||!z)continue;
    const path=[...a,...z.reverse().slice(1),end];
    if(checkedRoad(b,f,{type,road:path,targetRegionId:end}))add(path,'Via '+sites(via));
  }
  return options;
}
