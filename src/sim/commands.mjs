import {checkedRoad} from './roads.mjs';
// Both the renderer and the AI ask explain() about a command before issuing it.
// No validation path advances a random stream or mutates state.
import {NODES,HOSTILES,REGION_IDS,sites,isMutant} from './canon_texas.mjs';
import {U,law,knows,clamp,GEAR,GEAR_KEYS,BUILDINGS,LAW_DEFS,makeSlot} from './constants.mjs';
import {log,free,createBand,bandById,bandsOf,townAt,capital,explored,pathTo,isEnemy,declareWar,assetsAt} from './world.mjs';
import {pledgeReason,promise,closePledge} from './pledges.mjs';
import {workOrder,workReason} from './field.mjs';
import {openVault,vaultReason} from './vault.mjs';
import {startWork} from './repair.mjs';
import {dispatch} from './orders.mjs';
import {charterHolder,charterCost} from './markets.mjs';
import {advisorReason,advisorOrder} from './advisors.mjs';
import {researchFee} from './legends.mjs';
import {validLook} from './appearances.mjs';
import {afterVote,adopt,pride,openingNeeds,luxury} from './bands.mjs';
import {crisisReason,resolveCrisis} from './crises.mjs';
import {price,goodsMove} from './economy.mjs';
import {researchReason,trigger} from './ideas.mjs';
export {charterCost};
const TRAVEL=['Move','Attack','Convoy','Migrate'];
export const productionItem=k=>Object.hasOwn(GEAR,k)?GEAR[k]:Object.hasOwn(BUILDINGS,k)?BUILDINGS[k]:null;
export function routeFor(s,b,c){
  const f=s.factions[b.factionId],d=s.dominion;
  if(c.road!==undefined)return checkedRoad(b,f,c);
  // A mobilized hegemon knows the road to the rival capital from the ultimatum.
  const broadcast=d.active&&f.id===d.id&&c.type==='Attack'&&c.targetRegionId===s.factions[s.player].capital;
  return pathTo(b.regionId,c.targetRegionId,broadcast?null:f);
}
export function explain(s,c,id=s.player){
  if(!c||typeof c!=='object'||!Object.hasOwn(s.factions,id))return 'Invalid order.';
  const f=s.factions[id],home=capital(s,id);
  if(s.result)return 'The campaign has ended.';
  if(!f.alive||!home)return 'No seat of government remains.';
  if(c.type==='CrisisChoice'){
    if(!s.crisis||id!==s.player)return 'No crisis is pending.';
    return Number.isInteger(c.choice)?crisisReason(s,s.crisis.choices[c.choice]):'Choose a response.';
  }
  if(s.crisis&&id===s.player)return 'Resolve the council crisis first.';
  if(c.type==='Advisor')return advisorReason(s,c,id);
  if(c.type==='Law'){
    if(!Number.isInteger(c.slot)||!Number.isInteger(c.choice)||!LAW_DEFS[c.slot]?.[2]?.[c.choice])return 'Unknown statute.';
    if(f.policyDay>s.day)return 'Council reconvenes on day '+f.policyDay+'.';
    if(f.laws[c.slot].activeLawId===LAW_DEFS[c.slot][2][c.choice][0])return 'Already in force.';
    if(c.slot===2&&c.choice===2&&(knows(f,'integration')||f.research?.id==='integration'))return 'The Integration Charter protects mutant citizens.';
    return '';
  }
  if(c.type==='Research'){
    const i=f.ideas.find(x=>x.id===c.idea);
    return researchReason(f,i)||(home.stock.scrap<i.cost.scrap||home.stock.caps<researchFee(s,f,i)?'Insufficient scrap or caps in the capital.':'');
  }
  if(c.type==='Resist')return s.dominion.tribute&&id===s.player?'':'No tribute agreement in force.';
  if(['Build','Manufacture'].includes(c.type)){
    const t=townAt(s,c.regionId),v=productionItem(c.item);
    if(!v||(c.type==='Build')!==Object.hasOwn(BUILDINGS,c.item))return 'Unknown workshop plan.';
    if(t?.owner!==id)return 'Select a settlement you control.';
    if(t.queue)return 'Workshop occupied for '+t.queue.daysLeft+' more days.';
    if(t.buildings.includes(c.item))return 'Already built here.';
    if(v.idea&&!knows(f,v.idea))return 'Research '+f.ideas.find(i=>i.id===v.idea).name+' first.';
    if(t.stock.scrap<U(v.scrap))return 'Needs '+v.scrap+' scrap here.';
    return '';
  }
  const b=bandById(s,c.bandId);
  if(!b||b.factionId!==id)return 'Select one of your bands.';
  const r=b.regionId,a=s.regions[r],t=townAt(s,r),stock=assetsAt(s,r,id);
  if(c.type==='SetLook'){
    if(c.ink!==undefined&&typeof c.ink!=='boolean'||c.ink&&!c.look)return 'Invalid model finish.';
    return c.look===''||validLook(c.look)?'':'Unknown band model.';
  }
  if(c.type==='Pledge')return pledgeReason(s,b,c.request);
  if(c.type==='Custom')return b.offers.includes(c.custom)?'':'Earn 100 Pride and select an offered Custom.';
  if(c.type==='Coerce')return '';
  if(c.type==='Seat')return f.council===b.id?'Already represents the council.':'';
  if(c.type==='Gift')return home.stock.caps<U(10)?'Needs 10 caps.':b.privilege>=300?'This band has ample luxuries.':'';
  if(!free(b))return b.name+' is busy with '+b.order.type.toLowerCase()+'.';
  if(b.rest>0&&c.type==='Attack')return 'Regroup for '+b.rest+' days.';
  if(c.type==='Equip'){
    if(!GEAR_KEYS.includes(c.item)||!Number.isInteger(c.amount)||!c.amount)return 'Select a whole number of items.';
    if(c.amount>stock[c.item])return 'Not enough in local stores.';
    if(-c.amount>b.gear[c.item])return 'The band does not carry that much.';
    return '';
  }
  if(c.type==='Supply'){
    if(stock.water<10&&stock.rations<10)return 'No supplies at this site.';
    return b.pack.water>=210&&b.pack.rations>=210?'Both packs are full.':'';
  }
  if(c.type==='OpenVault')return vaultReason(s,b,c);
  if(workOrder(c))return c.targetRegionId!==undefined&&c.targetRegionId!==r?
    'The crew must be at that work site.':workReason(s,b,c.type);
  if(c.type==='Scavenge'){
    if(s.bands.some(x=>x.regionId===r&&x.pop&&workOrder(x.order)))return 'Another crew is working here.';
    return a.salvage>0?'':'This site is picked clean.';
  }
  if(c.type==='Enlist'){
    if(!a.wanderer)return 'No free band is camped here.';
    if(home.stock.caps<U(35))return 'Recruitment costs 35 caps.';
    return '';
  }
  if(c.type==='Parley'){
    if(!t||t.owner===id||!isMutant(t.owner))return 'Visit a foreign mutant settlement.';
    if(law(f,'purge'))return 'Repeal the Purge first.';
    if(f.wars.includes(t.owner))return 'The garrison is at war with you.';
    if(f.talks?.includes(t.owner))return 'This council has already heard your offer.';
    if(b.pack.water<U(3))return 'The delegation needs 3 water in its pack.';
    return '';
  }
  if(c.type==='Charter'){
    if(!NODES[r]||!t||t.owner===id)return 'Visit a trade node held by another faction.';
    if(f.charters[r])return 'Charter already signed.';
    if(charterHolder(s,r))return 'This node has a rival charter. Capture the node to break it.';
    if(f.wars.includes(t.owner))return 'The local garrison is hostile.';
    if(!knows(f,'convoys'))return 'Research Chartered Brahmin Convoys first.';
    if((f.relations[t.owner]||0)<25)return 'Build 25 reputation with a trade convoy.';
    if(home.stock.caps<charterCost(f,t.owner))return 'The capital lacks the charter fee.';
    return '';
  }
  if(!TRAVEL.includes(c.type))return 'Unrecognized order.';
  const dest=c.targetRegionId;
  if(!REGION_IDS.includes(dest))return 'Choose a map destination.';
  if(r===dest&&c.type!=='Attack')return 'Select a different region.';
  const to=townAt(s,dest),route=routeFor(s,b,c);
  if(!route)return 'Survey an adjoining region first.';
  if(c.type==='Move')return '';
  if(c.type==='Attack'){
    if(!explored(f,dest)&&!(s.dominion.active&&id===s.dominion.id&&dest===s.factions[s.player].capital))return 'Survey the target before an assault.';
    if(to?.owner===id)return 'You already hold this settlement.';
    if(id===s.player&&s.dominion.tribute&&to?.owner===s.dominion.id)return 'Renounce tribute in Campaign objectives before attacking your overlord.';
    if(!to&&(!HOSTILES.includes(dest)||s.regions[dest].cleared))return 'There is no hostile force here.';
    return '';
  }
  if(!explored(f,dest))return 'Survey the destination before shipping or migrating.';
  if(t?.owner!==id)return 'Depart from one of your settlements.';
  if(c.type==='Migrate'){
    if(to&&to.owner!==id)return 'You do not control the destination.';
    if(!to&&HOSTILES.includes(dest)&&!s.regions[dest].cleared)return 'Clear the raiders first.';
    if(c.abandon&&t.queue)return 'Finish the current workshop order before evacuating.';
    if(c.abandon&&s.bands.some(x=>x.factionId===id&&x.order.origin===r&&x.order.abandon))return 'Evacuation is already under way.';
    if(!to&&t.stock.scrap<U(20))return 'Founding a town costs 20 scrap.';
    return '';
  }
  if(c.leaveCache!==undefined&&typeof c.leaveCache!=='boolean')return 'Choose whether to collect the original cache.';
  if(c.collect){
    if(c.collect!==true||c.leaveCache||c.purchase||c.item!==undefined||c.amount!==undefined)return 'Select collection without another cargo.';
    if(to)return 'Collection is for unoccupied caches only.';
    if(!Object.values(s.regions[dest].cache).some(Boolean))return 'No cargo is cached at this location.';
    return '';
  }
  if(c.leaveCache&&to)return 'Only field sites have open caches.';
  if(c.item==='scrap'&&to&&to.owner!==id)return 'Only supply your own settlements or a field cache with scrap.';
  if(!['caps','rations','water','ammo','scrap'].includes(c.item)||!Number.isSafeInteger(c.amount)||c.amount<1||c.amount>500)return 'Load 1–500 units.';
  if(t.stock[c.item]<c.amount*(c.item==='ammo'?1:10))return 'Insufficient cargo in this settlement.';
  if(to&&to.owner!==id&&(isEnemy(f,to.owner)||!to.market))return 'No open market at this settlement.';
  if(to&&to.owner!==id&&c.item!=='caps'&&!to.market.caps)return 'This market has run out of caps.';
  if(c.purchase){
    if(!GEAR_KEYS.includes(c.purchase)||c.item!=='caps'||!to||to.owner===id||!to.market)return 'Buy equipment with caps at another trade node.';
    if(!to.market[c.purchase])return 'This market has sold out. Choose another item.';
    if(U(c.amount)<price(f,c.purchase))return 'Increase caps to cover at least one item.';
  }
  return '';
}
export function issue(s,c,id=s.player){
  const reason=explain(s,c,id);
  if(reason)return {ok:false,reason};
  const b=bandById(s,c.bandId),f=s.factions[id],home=capital(s,id);
  switch(c.type){
    case 'Advisor':advisorOrder(s,c);break;
    case 'CrisisChoice':resolveCrisis(s,c.choice);break;
    case 'Law':{
      const slot=makeSlot(c.slot,c.choice);
      for(const band of bandsOf(s,id)){
        Object.assign(band.needs,afterVote(band,f.laws[c.slot],slot));
      }
      f.laws[c.slot]=slot;f.policyDay=s.day+5;log(s,id,LAW_DEFS[c.slot][2][c.choice][1]+' enacted.','law');break;
    }
    case 'Research':{
      const i=f.ideas.find(i=>i.id===c.idea);
      home.stock.scrap-=i.cost.scrap;home.stock.caps-=researchFee(s,f,i);
      f.research={id:i.id,daysLeft:Math.max(1,i.cost.days-(f.legacy==='science'?2:0))};
      log(s,id,'Research started · '+i.name+'.','idea');break;
    }
    case 'Resist':s.dominion.tribute=false;s.dominion.next=s.day+7;declareWar(s,id,s.dominion.id);
      log(s,id,'Tribute repudiated. Prepare for war.','danger');break;
    case 'Build':case 'Manufacture':{
      const v=productionItem(c.item),t=townAt(s,c.regionId);
      t.stock.scrap-=U(v.scrap);
      t.queue={item:c.item,daysLeft:Math.max(1,v.days-(t.buildings.includes('workshop')?1:0)-(f.legacy==='lines'?1:0))};
      log(s,id,sites(t.regionId)+' began '+v.name+'.','industry',t.regionId);break;
    }
    case 'OpenVault':openVault(s,b,c.plan);break;
    case 'Restore':case 'Strip':startWork(s,b,c.type);break;
    case 'SetLook':
      if(c.look)b.look=c.look;
      else delete b.look;
      // Older campaigns omit this field and keep their original metal finish.
      if(c.ink)b.ink=true;
      else delete b.ink;
      break;
    case 'Custom':adopt(s,b,c.custom);break;
    case 'Pledge':promise(s,b,c.request);break;
    case 'Coerce':
      if(b.pledge)closePledge(s,b,false);
      b.isDominated=!b.isDominated;b.needs.trust=clamp(b.needs.trust+(b.isDominated?-130:60));
      log(s,id,b.name+(b.isDominated?' placed under martial law.':' released from coercion.'),'law');break;
    case 'Seat':f.council=b.id;log(s,id,b.name+' now holds the council seat.','law');break;
    case 'Gift':{
      const gift=luxury(b);home.stock.caps-=U(10);
      b.privilege=clamp(b.privilege+gift.standing,-300,400);
      b.loyalty=clamp(b.loyalty+gift.loyalty,-450,450);b.resentment=Math.max(0,b.resentment-130);
      log(s,id,b.name+' received '+gift.name+'.','law',b.regionId);break;
    }
    case 'Equip':{
      const store=assetsAt(s,b.regionId,id);store[c.item]-=c.amount;b.gear[c.item]+=c.amount;break;
    }
    case 'Supply':{
      const store=assetsAt(s,b.regionId,id);
      for(const k of ['water','rations'])goodsMove(store,b.pack,k,210-b.pack[k]);break;
    }
    case 'Enlist':{
      const area=s.regions[b.regionId],name=area.wanderer;area.wanderer=null;
      home.stock.caps-=U(35);
      const mutant=name.includes('Attis');
      openingNeeds(s,createBand(s,id+'-new-'+s.counter++,id,b.regionId,[name,mutant?'Attis Remnants':'Frontier Mercantile',
        mutant?'Mutant Solidarity':'Convoy Runners',24,mutant?'Scout':'Caravaneer',[14,1,0,3,12,6,4]]));
      log(s,id,name+' joined the council.','custom',b.regionId);break;
    }
    case 'Parley':{
      const other=townAt(s,b.regionId);
      goodsMove(b.pack,other.stock,'water',U(3));
      (f.talks??=[]).push(other.owner);
      f.relations[other.owner]=Math.min(100,(f.relations[other.owner]||0)+15);
      trigger(s,id,'parley',sites(b.regionId)+' parley');
      pride(s,b,20,'trade');
      log(s,id,'The council at '+sites(b.regionId)+' accepted water. Reputation +15.','trade',b.regionId);
      break;
    }
    case 'Charter':{
      const owner=townAt(s,b.regionId).owner;
      home.stock.caps-=charterCost(f,owner);f.charters[b.regionId]=owner;
      log(s,id,sites(b.regionId)+' signed the trade charter.','trade',b.regionId);pride(s,b,60,'trade');break;
    }
    default:dispatch(s,b,c,TRAVEL.includes(c.type)?routeFor(s,b,c):[]);
  }
  return {ok:true,reason:''};
}
