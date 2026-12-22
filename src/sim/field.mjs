// Field activities are gameplay decisions at real places, not extra
// national borders. Food, water, scrap and caps use tenths. Equipment
// arrives in indivisible batches at the end of each production period.
import {REGIONS} from './canon_texas.mjs';
import {U,RES,div,level,law,knows,inventory,percentage,clamp} from './constants.mjs';
import {townAt,assetsAt} from './world.mjs';

function site(name,description,cost,days,output,strip,batch=null,patrol=0){
  return {name,description,cost:U(cost),days,output,strip,batch,patrol};
}
export const FIELD={
  grain:site('Grain elevator','Grain still sits behind the jammed doors. The auger and the seed stock cannot both leave here.',
    9,5,{rations:19}, {rations:29,scrap:15,caps:6}),
  pump:site('Pumpjack','One cylinder still holds pressure. Refit the drive for a steady trickle of fuel, or drain every tank tonight.',
    11,6,{scrap:3}, {fuel:19,scrap:18,caps:7},['fuel',4]),
  mill:site('Sawmill','The saw needs new teeth. Good lumber would give the next work crew a start.',
    8,5,{scrap:12}, {scrap:32,scrapRifles:5,ammo:8}),
  yard:site('Freight yard','There are parts in the boxcars and a hand press in the tool shed. A watch could keep this siding open.',
    11,6,{scrap:5}, {scrapBikes:3,ammo:15,fuel:7,scrap:12},['ammo',3],5),
  coast:site('Fishing landing','The pilings will take one more storm. Beyond them, every patch of deep water still feeds a net.',
    9,5,{rations:13,caps:6}, {rations:22,caps:15,scrap:11,medStims:2}),
  range:site('Brahmin range','The herd has broken through a section of wire. Repair the fence to keep breeding stock here.',
    8,4,{rations:15,water:5}, {rations:24,water:11,scrap:10,medStims:3}),
  ford:site('River crossing','A hand pump and the bridge share a foundation. A working winch would keep the crossing under watch.',
    10,5,{water:16}, {scrap:21,water:24,ammo:7},null,8),
  spring:site('Spring house','The filter bed sits below the fallout line. Keep the shelter intact and there will be clean water even in a drought.',
    10,6,{water:21}, {water:31,medStims:6,scrap:14},['medStims',9]),
  relay:site('Radio relay','A clear signal would give travelers warning on every road into town. The coils would also make excellent sights.',
    11,6,{caps:7}, {laserRifles:4,ammo:10,scrap:18},null,14),
  pass:site('High lookout','The hill gives a watch crew a clear view of the roads. The old lockers still have ammunition.',
    7,4,{rations:5}, {scrapRifles:9,ammo:17,medStims:2,scrap:12},null,12)
};
export const fieldAt=id=>FIELD[REGIONS[id]?.site];
export const workOrder=o=>o.type==='Restore'||o.type==='Strip';
export const operating=a=>a?.field?.status==='restored';
// Both shelters count for rest, medicine and storm protection. A drained
// underground shelter has no workshop, output or road patrol of its own.
export const hasRoof=a=>operating(a)||a?.vault==='refuge';
export function station(s,id){
  const a=s.regions[id];
  if(!operating(a))return null;
  const town=townAt(s,id),owner=town?.owner??a.field.sponsor;
  const f=s.factions[owner];
  return {type:fieldAt(id),stock:town?town.stock:a.cache,town,improved:!!f?.alive&&knows(f,'depots')};
}
// A radio, lookout, freight guard or bridge watch covers all approaches.
// Overlapping posts share a frequency. Only the best warning counts.
export function patrol(s,id){
  let guard=operating(s.regions[id])?Math.max(8,fieldAt(id).patrol):0;
  for(const next of REGIONS[id].links)if(operating(s.regions[next]))guard=Math.max(guard,fieldAt(next).patrol);
  return guard;
}
export function fieldOutput(s,type,improved=false){
  const output={...type.output};
  if(s.weather.type==='Drought'&&type!==FIELD.spring){
    if(output.water)output.water=div(output.water,2);
    if(output.rations&&type!==FIELD.coast)output.rations=div(output.rations,2);
  }
  if(improved)for(const k in output)output[k]=percentage(output[k],125);
  return output;
}
export function advanceField(s,a){
  const {type,stock,town,improved}=station(s,a.site);
  // Only production of an unoccupied cache is capped. A convoy may still
  // deliver any amount. Town output is part of its normal ledger instead.
  if(!town){
    const cap=U(improved?60:30);
    const add=fieldOutput(s,type,improved);
    for(const k in add)stock[k]+=clamp(cap-stock[k],0,add[k]);
  }
  if(type.batch){
    const [k,n]=type.batch;
    if((s.day-a.field.day)%n===0&&s.day>a.field.day&&(town||stock[k]<(improved?24:12)))stock[k]++;
  }
}
export function workOffer(s,b,type){
  const r=b.regionId,place=fieldAt(r);
  if(!place)return null;
  const f=s.factions[b.factionId],restore=type==='Restore';
  const stint=b.isDominated?1:0;
  const lead=b.prominentLeader.trait;
  const craft=lead==='Scribe'||lead==='Medic'&&place===FIELD.spring||
    (lead==='Scout'||lead==='Marshal')&&place.patrol>0||
    lead==='Caravaneer'&&[FIELD.grain,FIELD.range,FIELD.coast].includes(place)||
    lead==='Paladin'&&[FIELD.pump,FIELD.mill].includes(place);
  const days=restore?Math.max(2,place.days-stint-(craft?1:0)-(knows(f,'tooling')?1:0)):lead==='Warlord'?1:2-stint;
  const cost=restore?place.cost:0;
  const share=inventory();
  if(!restore){
    const boost=100+15*level(b,'scav')+(knows(f,'reclamation')?20:0);
    for(const [k,n] of Object.entries(place.strip))share[k]=percentage(RES.includes(k)?U(n):n,boost);
    if(law(f,'tribe'))share.scrap+=U(2);
  }
  // Keep the band's identity visible in both the offer and the result.
  const protect=b.coreNorms.some(n=>/Preservers|Civic|Lawkeepers|Solidarity|Defenders/.test(n));
  const take=b.coreNorms.some(n=>/Raider|Supremacy|Scavengers|Mercantile/.test(n));
  const consent=restore?(protect?80:take?10:40):(protect?-75:take?55:-15);
  const trust=consent-(b.isDominated?85:0)+(lead==='Diplomat'&&!b.isDominated?25:0);
  const points=restore?48:32+(law(f,'keepers')?12:0);
  return {days,cost,share,trust,points,stock:assetsAt(s,r,b.factionId)};
}
export function workReason(s,b,type){
  const id=b.regionId,a=s.regions[id],t=townAt(s,id);
  if(!fieldAt(id))return 'Visit a rural work site first.';
  if(a.field)return a.field.status==='restored'?'This site has already been restored.':'The site was stripped for parts.';
  if(t&&t.owner!==b.factionId)return 'A foreign settlement controls this site.';
  if(s.bands.some(x=>x.regionId===id&&x.pop&&(workOrder(x.order)||x.order.type==='Scavenge')))
    return 'Another crew is working here.';
  if(!b.isDominated&&b.motivation<250)return 'This band needs 25 motivation or a compulsory order.';
  const {cost,stock}=workOffer(s,b,type);
  return cost>stock.scrap?'Needs '+div(cost,10)+' local scrap. Scavenge here or send a supply convoy.':'';
}
