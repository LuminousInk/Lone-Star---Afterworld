// Project a trip without rolling an event, making a discovery or spending
// anything. The last leg into the dust assumes a dry, empty destination.
import {REGIONS} from './canon_texas.mjs';
import {explored,townAt} from './world.mjs';
import {legTime} from './orders.mjs';
import {demand,eat} from './bands.mjs';
import {ambushRisk} from './economy.mjs';

export function itinerary(b,path,type){
  const moving={...b,gear:{...b.gear}},start=b.regionId;
  const road=type==='Convoy'?[...path,...[start,...path.slice(0,-1)].reverse()]:path;
  let from=start,total=0;
  const legs=road.map((to,i)=>{
    const length=legTime(moving,to,type);
    const fuel=moving.gear.scrapBikes&&moving.gear.fuel?1:0;
    moving.gear.fuel-=fuel;
    const leg={from,to,length,fuel,returning:i>=path.length};
    total+=length;from=to;
    return leg;
  });
  return {legs,days:total,outbound:legs.slice(0,path.length).reduce((t,l)=>t+l.length,0),
    fuel:b.gear.fuel-moving.gear.fuel,foot:legs.filter(q=>!q.fuel).length};
}
const food=['rations','water'];
function load(s,f,id){
  const a=explored(f,id)&&s.regions[id].cache;
  return a?{water:a.water,rations:a.rations}:{water:0,rations:0};
}
export function planJourney(s,b,path,cmd){
  if(!path?.length)return null;
  const f=s.factions[b.factionId],end=path.at(-1),kind=cmd.type,shipping=kind==='Convoy';
  const trip=itinerary(b,path,kind),pack={...b.pack},crew={...b,pack};
  const d=demand(f,b),piles=new Map();
  const short={rations:0,water:0},danger={rations:0,water:0};
  let day=0,highest=0,atRisk=null,arrival=null;
  const cache=id=>{
    if(!piles.has(id))piles.set(id,load(s,f,id));
    return piles.get(id);
  };
  const known=explored(f,end),town=known&&townAt(s,end);
  for(const leg of trip.legs){
    if(shipping&&explored(f,leg.to)){
      const risk=ambushRisk(s,b,leg.to);leg.risk=risk;
      if(risk>highest){highest=risk;atRisk=leg.to}
    }
    for(let t=1;t<=leg.length;t++){
      day++;
      const id=t===leg.length?leg.to:leg.from;
      if(day===trip.outbound){
        if(shipping&&!town){
          const pile=cache(end);
          const preserve=!cmd.collect&&(cmd.leaveCache??cmd.item==='scrap');
          for(const k of food){
            if(!preserve)pile[k]=0;
            if(!cmd.collect&&cmd.item===k)pile[k]+=cmd.amount*10;
          }
        }
      }
      // On the final day an owned settlement feeds the band. At that point
      // any top-up is a local transaction, outside this road forecast.
      const atHome=day===trip.days&&(shipping||kind==='Migrate'||town?.owner===b.factionId);
      if(!atHome){
        const pile=cache(id),r=explored(f,id)?REGIONS[id]:{};
        for(const k of food){
          const ratio=eat(f,crew,r,k,d[k],pile,false);
          if(ratio<1000&&!short[k])short[k]=day;
          if(ratio<600&&!danger[k])danger[k]=day;
        }
      }
      if(day===trip.outbound)arrival={...pack};
      if(t===leg.length){leg.day=day;leg.pack={...pack}}
    }
  }
  return {...trip,highest,atRisk,short,danger,pack,arrival,known};
}
