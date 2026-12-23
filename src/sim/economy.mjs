import {bonus} from './legends.mjs';
import {REGIONS,MILITARY,HOSTILES,MINORS,sites} from './canon_texas.mjs';
import {U,RES,STOCK,GEAR,div,percentage,knows,law,level,inventory,clamp} from './constants.mjs';
import {townAt,assetsAt,capital,log,bandsOf,remember,addTown,severCharters} from './world.mjs';
import {credit} from './pledges.mjs';
import {pride,demand} from './bands.mjs';
import {trigger} from './ideas.mjs';
import {fieldAt,fieldOutput,operating,patrol} from './field.mjs';
import {roll} from './rng.mjs';

export const quantity=(k,n)=>RES.includes(k)?U(n):n;
export function goodsMove(from,to,k,amount) {
  const units=Math.max(0,Math.min(from[k],amount));
  from[k]-=units;to[k]+=units;
  return units;
}
export function deposit(from,to){
  for(const k of STOCK)goodsMove(from,to,k,from[k]);
}
export function production(s,t){
  const f=s.factions[t.owner],r=s.regions[t.regionId],river=REGIONS[t.regionId].river;
  if(!f)return {rations:0,water:0,scrap:0,caps:0};
  const stationed=bandsOf(s,t.owner).filter(b=>b.regionId===t.regionId&&!b.order.route);
  const count=stationed.length;
  const forced=stationed.filter(b=>b.isDominated).length;
  const irrigation=river&&knows(f,'irrigation'),home=f.capital===t.regionId;
  const built=k=>t.buildings.includes(k);
  const baseWater=percentage(27,r.water);
  const result={
    rations:percentage(20,r.richness)+count*3+forced*6+(built('farm')?30:0)+(irrigation?20:0),
    water:(s.weather.type==='Drought'?div(baseWater,4):baseWater)+(built('cistern')?40:0)+(irrigation?30:0),
    scrap:7+(count?4:0)+forced*8+(built('workshop')?18:0)+(knows(f,'tooling')?10:0)+(home&&law(f,'segregate')?10:0),
    caps:(REGIONS[t.regionId].node?12:5)+(home&&law(f,'mayors')?10:0)
  };
  if(f.legacy==='foundry')result.scrap+=12;
  if(f.legacy==='traders')result.caps+=15;
  if(f.legacy==='fields')result.rations+=15;
  if(f.legacy==='pumps')result.water+=20;
  if(t.owner==='eden'&&t.regionId==='junction'){
    result.rations=Math.max(0,result.rations+[-10,-5,0,12,42][f.eden]);
    if(f.eden===4)result.water+=24;
  }
  if(home&&t.owner===s.player&&s.advisors){
    result.scrap+=bonus(s,'t51');
    const plots=bonus(s,'ranger');
    result.water+=plots;result.rations+=plots;
  }
  if(operating(r)){
    const field=fieldOutput(s,fieldAt(t.regionId),knows(f,'depots'));
    for(const k in field)result[k]+=field[k];
  }
  if(t.damage)for(const k in result)result[k]=div(result[k],2);
  return result;
}
export function forecast(s,t){
  const gain=production(s,t),use={rations:0,water:0,caps:0,scrap:0};
  for(const b of bandsOf(s,t.owner))if(b.regionId===t.regionId&&!b.order.route){
    const d=demand(s.factions[t.owner],b);
    use.rations+=d.rations;use.water+=d.water;
  }
  return {gain,use};
}
export function produce(s,t){
  if(!s.factions[t.owner])return;
  const gain=production(s,t);
  for(const k of RES)t.stock[k]+=gain[k];
  if(t.damage)t.damage--;
  if(t.guard<65&&s.day%3===0)t.guard++;
  if(t.queue&&--t.queue.daysLeft<=0){
    const {item}=t.queue;
    if(GEAR[item])t.stock[item]+=GEAR[item].amount;
    else t.buildings.push(item);
    log(s,t.owner,sites(t.regionId)+' completed '+(GEAR[item]?.name||item)+'.','industry',t.regionId);
    t.queue=null;
  }
}
export function scavenge(s,b){
  const id=b.factionId,f=s.factions[id],loc=b.regionId;
  const area=s.regions[loc],r=REGIONS[loc];
  if(area.salvage<=0){log(s,id,'Nothing remained at '+sites(loc)+'.');return}
  area.salvage--;credit(b,'salvage');
  const large=!!r.ruin,recovery=100+(knows(f,'reclamation')?20:0)+(f.legacy==='salvage'?30:0)+level(b,'scav')*25+(b.prominentLeader.trait==='Scribe'?25:0);
  const gear=[2+roll(s,'world',6),large?1+roll(s,'world',4):0,0,roll(s,'world',4),6+roll(s,'world',9),5+roll(s,'world',7),1+roll(s,'world',3)];
  if(MILITARY.includes(loc)){gear[2]=2+roll(s,'world',6);trigger(s,id,'military',r.ruin)}
  if(loc==='sam')gear[6]+=10;
  if(loc==='galveston')gear[5]+=19;
  if(loc==='space')gear[1]+=6;
  const loot=inventory([14,15,large?26:11,large?17:6],gear);
  for(const k of STOCK)loot[k]=percentage(loot[k],recovery);
  if(law(f,'tribe'))loot.scrap+=U(2);
  loot.scrap+=U(bonus(s,'rose',f.id));
  const message=[Math.floor(loot.scrap/10)+' scrap',loot.ammo+' ammo',loot.powerArmor?loot.powerArmor+' suits':loot.medStims+' stims'].join(', ');
  const home=townAt(s,loc)?.owner===id;
  if(!home){
    for(const k of ['rations','water'])goodsMove(loot,b.pack,k,Math.max(0,210-b.pack[k]));
    for(const k of Object.keys(b.gear))goodsMove(loot,b.gear,k,loot[k]);
  }
  // Salvage belongs to this site until it is carried or collected.
  deposit(loot,assetsAt(s,loc,id));
  f.stats.scavenges++;
  pride(s,b,(large?55:32)+(law(f,'keepers')?12:0),'salvage');
  log(s,id,(r.ruin||sites(loc))+' · '+message+(home?' in stores.':'. Loose supplies cached on site.'),'salvage',loc);
  const report=({worth:'vault',space:'signal',hood:'depot'})[loc];
  if(report&&id===s.player&&!s.history.some(c=>c.id===report))s.effects.push({type:report,due:s.day});
}
export function settle(s,b,o){
  const id=b.factionId,loc=b.regionId,f=s.factions[id];
  let t=townAt(s,loc);
  if(!t){
    t=addTown(s,id,loc,inventory());
    deposit(s.regions[loc].cache,t.stock);
  }
  if(t.owner!==id){
    deposit(o.cargo,s.regions[loc].cache);
    log(s,id,'Migration halted by a new garrison. Supplies cached.','danger',loc);return;
  }
  deposit(o.cargo,t.stock);
  // The dispatch carries all stores for an evacuation. Keep the old seat
  // until arrival so losing a route does not destroy the society mid-journey.
  const old=townAt(s,o.origin);
  if(o.abandon&&old?.owner===id){
    severCharters(s,o.origin);
    old.owner='independent';old.guard=28;old.queue=null;
    log(s,id,sites(o.origin)+' left under local control.','survey',o.origin);
  }
  if(o.makeCapital||o.abandon&&f.capital===o.origin)f.capital=loc;
  f.stats.migrations++;pride(s,b,45,'explore');
  log(s,id,b.name+' resettled in '+sites(loc)+(o.makeCapital?', now the capital.':'.'),'survey',loc);
}
export const ambushRisk=(s,b,loc)=>{
  const r=s.regions[loc];
  return clamp((HOSTILES.includes(loc)&&!r.cleared?68:div(r.threat,2))+
    (r.raid?24:0)-patrol(s,loc)-bonus(s,'ribbon',b.factionId)-level(b,'guard')*9-(s.factions[b.factionId].legacy==='escort'?15:0)-(b.prominentLeader.trait==='Caravaneer'?5:0),0,95);
};
export function intercept(s,b,o){
  const loc=b.regionId,area=s.regions[loc],f=s.factions[b.factionId];
  if(roll(s,'battle',100)>=ambushRisk(s,b,loc))return;
  const defended=b.gear.ammo>=2&&b.gear.scrapRifles+b.gear.laserRifles>8;
  const loss=defended?25:62;
  b.gear.ammo=Math.max(0,b.gear.ammo-3);b.health=clamp(b.health-(defended?55:180));
  b.inCombat=5;area.raid=6;f.stats.intercepts++;remember(b,'Ambushed');
  for(const k of STOCK)o.cargo[k]-=Math.ceil(o.cargo[k]*loss/100);
  if(b.gear.scrapBikes||b.gear.powerArmor)b.gear.fuel=Math.max(0,b.gear.fuel-1);
  const foe=MINORS[loc]||'Highway raiders';
  log(s,f.id,foe+' intercepted '+b.name+' · '+loss+'% of cargo lost.','danger',loc);
  if(loc==='sweetwater'&&f.id===s.player)s.effects.push({type:'ambush',due:s.day});
  pride(s,b,24,'trade');
}
export function price(f,k){
  return U(Math.ceil(GEAR[k].price*(law(f,'market')?.8:1)));
}
export function marketQuote(f,t,goods,purchase){
  const market=t.market;
  if(purchase){
    const unit=price(f,purchase),quantity=Math.min(market[purchase],div(goods.caps,unit));
    return {quantity,cost:quantity*unit,revenue:0};
  }
  if(goods.caps)return {quantity:0,cost:goods.caps,revenue:0};
  const value=goods.rations+goods.water+goods.ammo*20;
  // Only a full load earns the full contract fee. A nearly lost shipment
  // cannot earn the same revenue as a caravan that arrived intact.
  const premium=U(14+(knows(f,'convoys')?12:0)+(law(f,'market')?8:0));
  const revenue=Math.min(market.caps,div(value,2)+div(premium*Math.min(value,100),100));
  return {quantity:0,cost:0,revenue};
}
export function unload(s,b,o){
  const loc=b.regionId,f=s.factions[b.factionId],t=townAt(s,loc);
  const pledged=b.pledge?.key==='freight';
  if(o.returning){
    if(pledged&&o.receipt)credit(b,'freight');
    const dest=assetsAt(s,loc,f.id);
    deposit(o.cargo,dest);
    log(s,f.id,b.name+' returned to '+sites(loc)+' with the convoy.','trade',loc);
    pride(s,b,27,'trade');return;
  }
  if(t&&o.collect){
    log(s,f.id,'A town now holds '+sites(loc)+'. The collection crew is returning empty.','trade',loc);
    return;
  }
  if(t&&t.owner!==f.id&&t.market&&!f.wars.includes(t.owner)){
    const {quantity:amount,cost,revenue}=marketQuote(f,t,o.cargo,o.purchase);
    if(amount)goodsMove(t.market,o.cargo,o.purchase,amount);
    goodsMove(o.cargo,t.market,'caps',cost);
    if(revenue){
      for(const k of ['rations','water','ammo'])goodsMove(o.cargo,t.stock,k,o.cargo[k]);
      goodsMove(t.market,o.cargo,'caps',revenue);
    }
    if(cost||revenue){
      if(pledged)o.receipt=true;
      f.relations[t.owner]=Math.min(100,(f.relations[t.owner]||0)+25);
      f.stats.trades++;f.renown+=4;
      const summary=amount?'bought '+amount+' '+GEAR[o.purchase].name+' for '+div(cost,10)+' caps':
        cost?'delivered a gift of '+div(cost,10)+' caps':'earned '+div(revenue,10)+' caps';
      log(s,f.id,sites(loc)+' · '+summary+'. Reputation +25. Returning home.','trade',loc);
    }else log(s,f.id,sites(loc)+' · No exchange possible. Remaining cargo is returning.','trade',loc);
  }else if(t&&t.owner!==f.id){
    log(s,f.id,'The road to '+sites(loc)+' closed. The caravan is bringing its cargo home.','danger',loc);
  }else{
    const store=assetsAt(s,loc,f.id);
    // Collect cached equipment and scrap before dropping outbound supplies.
    if(!t&&!o.leaveCache)deposit(store,o.backhaul);
    if(pledged&&STOCK.some(k=>o.cargo[k]>0||o.backhaul[k]>0))o.receipt=true;
    deposit(o.cargo,store);deposit(o.backhaul,o.cargo);
    log(s,f.id,(o.collect?'Cache collected at ':'Supplies delivered at ')+sites(loc)+'.','trade',loc);
  }
  pride(s,b,38,'trade');
}
