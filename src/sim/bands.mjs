import {bonus} from './legends.mjs';
import {U,div,clamp,percentage,NEEDS,CUSTOMS,law,level,knows} from './constants.mjs';
import {bandsOf,log,remember,townAt,free} from './world.mjs';
import {hasRoof} from './field.mjs';
import {roll} from './rng.mjs';
import {REGIONS,HOSTILES,sites} from './canon_texas.mjs';

export function mood(b){
  const names=b.isDominated?['Rebellious','Restive','Coerced','Dominated']:['Disgruntled','Discontent','Willing','Inspired'];
  return names[b.motivation<U(25)?0:b.motivation<U(50)?1:b.motivation<U(80)?2:3];
}
export function pride(s,b,points,activity){
  b.pride=clamp(b.pride+U(points));
  b.recent[activity]+=points;
  if(b.pride===1000&&!b.offers.length&&b.customs.filter(c=>c.level===3).length<Object.keys(CUSTOMS).length)offer(s,b);
}
function offer(s,b){
  const ranked=Object.entries(CUSTOMS).map(([id,c])=>({
    id,mastered:level(b,id)===3,weight:b.recent[c.action]*2+c.norms.filter(n=>b.coreNorms.includes(n)).length*42+
      (b.traumas.includes(c.memory)?38:0)+roll(s,'events',24)
  }));
  b.offers=ranked.sort((a,b)=>a.mastered-b.mastered||b.weight-a.weight).slice(0,3).map(v=>v.id);
  log(s,b.factionId,b.name+' earned a Custom. Choose a tradition.','custom',b.regionId);
}
export function adopt(s,b,id){
  const c=b.customs.find(x=>x.id===id);
  b.pride=0;b.offers=[];
  // Near the end of the advancement tree, holding a celebration of an
  // existing tradition fills spare slots without creating a fourth rank.
  if(c?.level===3){
    b.needs.trust=clamp(b.needs.trust+120);
    b.privilege=clamp(b.privilege+80,-300,400);
    b.resentment=Math.max(0,b.resentment-160);
    log(s,b.factionId,b.name+' celebrated '+CUSTOMS[id].name+'.','custom',b.regionId);
    return;
  }
  if(c)c.level++;else b.customs.push({id,level:1});
  for(const k in b.recent)b.recent[k]=div(b.recent[k],3);
  const f=s.factions[b.factionId];f.stats.customs++;f.renown+=4;
  log(s,f.id,b.name+' adopted '+CUSTOMS[id].name+' '+['','I','II','III'][level(b,id)]+'.','custom',b.regionId);
}
export function legalOpinion(b,laws) {
  return laws.map(slot=>b.coreNorms.reduce((sum,n,i)=>sum+percentage(slot.bandTrustModifiers[n]||0,i?85:115),0));
}
// Immediate response to replacing a single law. This function also
// drives the vote preview, including the limits at either end of a bar.
export function afterVote(b,before,after){
  const [prev,next]=legalOpinion(b,[before,after]),delta=next-prev;
  return {trust:clamp(b.needs.trust+delta),standing:clamp(b.needs.standing+div(delta,2))};
}
export function socialTargets(f,b,town,s=null){
  const opinion=legalOpinion(b,f.laws).reduce((a,n)=>a+n,0);
  const friend=town?.owner===f.id,council=f.council===b.id;
  const mutant=b.coreNorms.some(n=>/Mutant|Attis/.test(n));
  const ostracism=mutant?(law(f,'purge')?410:law(f,'segregate')?65:0):0;
  const integration=knows(f,'integration')&&!law(f,'purge')?120:0;
  const merit=law(f,'merit')?(free(b)?-70:95):0;
  const influence=s?.advisors&&!b.isDominated?U(bonus(s,'warden',f.id)):0;
  const honors=s?.advisors&&!free(b)?U(bonus(s,'halo',f.id)):0;
  return {
    trust:clamp(590+influence+opinion+b.loyalty+(f.legacy==='council'?100:0)+(council?35:0)+integration-ostracism-(b.isDominated?415:0)),
    standing:clamp(480+honors+div(opinion,2)+merit+(council?160:0)+(friend?100:0)+b.privilege-div(ostracism,2)-(b.isDominated?180:0))
  };
}
// Seed needs from the actual camp, existing council and carried kit. No extra
// random draws are needed, so the first scouting order stays reproducible.
export function openingNeeds(s,b) {
  const t=townAt(s,b.regionId),r=s.regions[b.regionId],f=s.factions[b.factionId];
  const camp=t?.owner===f.id;
  b.needs={
    nutrition:clamp(500+3*r.richness),hydration:clamp(550+2*r.water),
    shelter:camp?830:555,...socialTargets(f,b,camp?t:null),
    security:clamp((camp?840:670)+(b.gear.ammo?35:-125)-r.threat*5),
    medicine:clamp(440+50*b.gear.medStims+(camp&&t.stock.medStims?100:0))
  };
}
export function luxury(b){
  const [norm]=b.coreNorms;
  const standard={name:'a shared meal',standing:160,loyalty:60};
  if(/Orthodoxy|Relic|Fortress/.test(norm))return {name:'restored insignia',standing:210,loyalty:50};
  if(/Civic|Solidarity|Lawkeepers/.test(norm))return {name:'a community feast',standing:120,loyalty:100};
  if(/Mercantile|Convoy|Pragmatists/.test(norm))return {name:'a share of caravan profits',standing:190,loyalty:70};
  if(/Attis|Raider/.test(norm))return {name:'a place of honor at the council',standing:220,loyalty:40};
  return standard;
}
// Fighting one road away changes priorities only after that road has
// been surveyed. Never use a hidden raid as an early-warning sensor.
export function reportedRaid(s,b){
  const id=b.regionId;
  if(s.regions[id].raid)return id;
  const f=s.factions[b.factionId];
  let site=null;
  for(const neighbor of REGIONS[id].links){
    const days=s.regions[neighbor].raid;
    if(days&&(!site||days>s.regions[site].raid)&&f.seen.includes(neighbor))site=neighbor;
  }
  return site;
}
export function needWeights(s,b) {
  return {nutrition:b.hunger?5:2,hydration:s.weather.type==='Drought'?4:2,shelter:s.weather.type==='Rad-storm'?5:1,
    trust:b.isDominated?4:2,standing:1,security:(b.inCombat||s.dominion.active&&!s.dominion.tribute||reportedRaid(s,b))?2:1,
    medicine:b.health<600?4:1};
}
// Used by the daily simulation and the breakdown in the band inspector.
// Values are signed tenths. The display must round in the same direction.
export function motivationTerms(b,weights){
  let score=0,total=0;
  for(const key of NEEDS){score+=weights[key]*b.needs[key];total+=weights[key]}
  const mean=div(score,total),health=div(b.health-800,4),trust=div(b.needs.trust-600,3),loyalty=div(b.loyalty,3);
  const target=clamp(mean+health+trust+loyalty);
  return {total,mean,health,trust,loyalty,target,step:approach(b.motivation,target,30)-b.motivation};
}
export function revoltChance(resentment){
  return resentment>=1000?100:resentment>=700?7:0;
}
export function demand(f,b){
  return {rations:Math.max(2,div((b.pop+1)*(law(f,'seize')?80:100),200)),
    water:Math.max(2,div((b.pop*6+9)*(knows(f,'rationing')?75:100),1000))};
}
function approach(x,target,rate){return x+Math.sign(target-x)*Math.min(Math.abs(target-x),rate)}
export function eat(f,b,r,k,amount,stock,atHome){
  const field=level(b,'scout')*20+(f.legacy==='forage'?35:0);
  let forage=atHome?0:percentage(k==='water'?(r.river?amount:4):5,100+field);
  const wanted=Math.max(0,amount-forage);
  let drawn=Math.min(stock[k],wanted);stock[k]-=drawn;
  const more=Math.min(b.pack[k],wanted-drawn);b.pack[k]-=more;
  drawn+=more;
  if(atHome){
    const extra=Math.max(0,Math.min(4,stock[k]-100,(k==='water'?U(15):U(13))-b.pack[k]));
    b.pack[k]+=extra;stock[k]-=extra;
  }
  return clamp(div((drawn+forage)*1000,amount));
}
function revolt(s,b,t){
  const f=s.factions[b.factionId];
  f.stats.mutinies++;
  if(t?.owner===f.id){t.damage=18;t.stock.caps=div(t.stock.caps,2);t.stock.ammo=div(t.stock.ammo,2)}
  for(const ally of bandsOf(s,f.id))if(ally!==b&&ally.regionId===b.regionId){
    ally.health=clamp(ally.health-(b.gear.ammo?170:70));ally.loyalty=clamp(ally.loyalty-75,-450,450);remember(ally,'Armed Mutiny');
  }
  log(s,f.id,b.name+' mutinied. The band has broken away.','danger',b.regionId);
  b.pop=0;
}
export function sustain(s,b) {
  const f=s.factions[b.factionId],loc=b.regionId,r=REGIONS[loc],area=s.regions[loc],t=townAt(s,loc);
  const atHome=t?.owner===f.id&&!b.order.route;
  const stock=atHome?t.stock:area.cache;
  const shelter=hasRoof(area)&&!b.order.route&&(!t||atHome);
  const needs=b.needs,d=demand(f,b);
  const nutrition=eat(f,b,r,'rations',d.rations,stock,atHome);
  const hydration=eat(f,b,r,'water',d.water,stock,atHome);
  const storm=s.weather.type==='Rad-storm',walls=atHome&&t.buildings.includes('walls');
  const {trust,standing}=socialTargets(f,b,atHome?t:null,s);
  const security=(atHome?840:shelter?789:670)+(walls?80:0)+(b.gear.ammo?35:-125)-area.threat*5-
    (area.raid?355:0)-(b.inCombat?190:0)-(HOSTILES.includes(loc)&&!area.cleared?210:0);
  const wants={nutrition,hydration,trust,standing,security:clamp(security),
    shelter:clamp((atHome?(walls?980:830):shelter?785:555)-(storm?atHome||shelter?115:345:0)),
    medicine:clamp((b.gear.medStims?800:310)+(atHome&&stock.medStims?100:0)+(knows(f,'clinics')?100:0))};
  if(!atHome&&s.advisors)wants.shelter=clamp(wants.shelter+U(bonus(s,'flint',f.id)));
  for(const k of NEEDS)needs[k]=approach(needs[k],wants[k],k==='trust'?32:k==='standing'?45:140);
  let harm=0;
  if(nutrition<600||hydration<600){
    b.hunger++;harm+=(nutrition<600?36:0)+(hydration<600?45:0);
    if(b.hunger===3)log(s,f.id,b.name+' is running out of supplies near '+sites(loc)+'.','danger',loc);
    if(b.hunger%4===0)b.pop=Math.max(0,b.pop-Math.max(1,div(b.pop,10)));
  }else{
    if(b.hunger>=3){remember(b,'Survived Famine');pride(s,b,32,'recover')}
    b.hunger=0;
  }
  if(storm){
    const damage=(atHome?7:shelter?10:22);
    harm+=knows(f,'clinics')?div(damage,2):damage;
    if(!atHome&&!shelter)remember(b,'Rad-Scarred');
  }
  let heal=(atHome?10:shelter?6:2)+(f.legacy==='clinic'?10:0)+level(b,'medic')*10+(knows(f,'clinics')?10:0);
  if(!b.hunger&&s.advisors)heal+=bonus(s,'witch',f.id);
  if(b.health<740&&b.gear.medStims&&s.day%3===0&&b.hunger<2){
    b.gear.medStims--;heal+=b.prominentLeader.trait==='Medic'?155:100;pride(s,b,6,'recover');
  }
  b.health=clamp(b.health-harm+(harm?Math.max(0,heal-20):heal));
  if(!b.health||b.pop<10){log(s,f.id,b.name+' could no longer survive as a band.','danger',loc);b.pop=0;return}
  b.motivation+=motivationTerms(b,needWeights(s,b)).step;
  if(b.isDominated){
    b.resentment+=needs.trust<340?14:6;
    if(b.motivation<500)b.resentment+=12;
    if(law(f,'warlord'))b.resentment+=6;
  }else if(b.motivation<250||needs.trust<100)b.resentment+=25;
  else b.resentment=Math.max(0,b.resentment-14);
  if(!b.hunger&&s.advisors)b.resentment=Math.max(0,b.resentment-bonus(s,'marshal',f.id));
  const chance=revoltChance(b.resentment);
  if(chance===100||(chance&&roll(s,'events',100)<chance)){revolt(s,b,t);return}
  if(b.resentment>=520&&b.resentment<550)log(s,f.id,b.name+' is close to armed revolt.','danger',loc);
  b.loyalty=approach(b.loyalty,0,1); b.privilege=approach(b.privilege,0,3);
  b.inCombat=Math.max(0,b.inCombat-1);b.rest=Math.max(0,b.rest-1);
  if(free(b)&&(atHome||r.river)&&s.day%2===0)pride(s,b,r.river?4:3,'guard');
  b.since++;
}
