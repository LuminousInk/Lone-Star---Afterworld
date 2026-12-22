// No direct state edits here. Rivals and the optional headless player use the
// public command validator. Target choice uses each actor's own surveyed map.
import {vaultPlan} from './vault.mjs';
import {marketOrder,extendSurvey} from './market-order.mjs';
import {workHere,standWatch,recoverStock} from './stewardship.mjs';
import {REGIONS,ORIGINS,NODES,HOSTILES} from './canon_texas.mjs';
import {U,knows,div,law} from './constants.mjs';
import {roll,choose} from './rng.mjs';
import {free,explored,townAt,townsOf,bandsOf,capital,log,pathTo,routesFrom,unity} from './world.mjs';
import {issue,explain} from './commands.mjs';
import {defenses,power} from './combat.mjs';
import {bestOf,surveyUtility,attackUtility,traditionUtility} from './utility.mjs';

function govern(s,f,bands,home,act){
  // A small outpost without a trade node can finance a distant charter
  // by electing mayors. Ambitious warlords keep their attack bonus.
  if(s.day>24&&s.day%11===0&&home.stock.caps<U(75)&&!NODES[home.regionId]&&
      law(f,'elders')&&bands.some(b=>b.coreNorms.includes('Civic Builders')||b.coreNorms.includes('Convoy Runners'))){
    act('Law',{slot:1,choice:1});
  }
  for(const b of bands){
    if(b.offers.length)act('Custom',{bandId:b.id,custom:bestOf(b.offers,id=>traditionUtility(b,id))});
    if(b.isDominated&&b.resentment>410)act('Coerce',{bandId:b.id});
    if(b.motivation<550&&home.stock.caps>U(40)&&s.day%7===0)act('Gift',{bandId:b.id});
  }
  if(!f.research&&home.stock.scrap>U(17)){
    for(const id of ['convoys','irrigation','rationing','tooling','depots','armor','reclamation','doctrine','clinics','heavy']){
      if(f.ideas.some(i=>i.id===id&&i.unlocked&&!i.researched)&&act('Research',{idea:id}))break;
    }
  }
  for(const t of townsOf(s,f.id)){
    if(t.queue)continue;
    const start=item=>act('Build',{regionId:t.regionId,item});
    const make=item=>act('Manufacture',{regionId:t.regionId,item});
    if(!t.buildings.includes('cistern')&&(t.stock.water<U(85)||f.id==='shale')&&start('cistern'))continue;
    if(!t.buildings.includes('farm')&&start('farm'))continue;
    if(!t.buildings.includes('workshop')&&start('workshop'))continue;
    if(t.stock.ammo<10&&make('ammo'))continue;
    if(t.stock.fuel<8&&make('fuel'))continue;
    if(!t.buildings.includes('walls')&&s.day>52&&start('walls'))continue;
    if(t.stock.scrap>U(38)){
      if(t.stock.medStims<5&&make('medStims'))continue;
      if(t.stock.powerArmor<12&&make('powerArmor'))continue;
      if(t.stock.laserRifles<22&&make('laserRifles'))continue;
      if(t.stock.scrapRifles<25)make('scrapRifles');
    }
  }
}
function replenish(s,b,act){
  const t=townAt(s,b.regionId);
  if(t?.owner!==b.factionId)return;
  if(b.pack.water<110||b.pack.rations<90||t.stock.water>U(60)&&t.stock.rations>U(60)&&(b.pack.water<180||b.pack.rations<180))act('Supply',{bandId:b.id});
  for(const [item,n] of Object.entries({ammo:24,fuel:14,powerArmor:14,laserRifles:18,scrapRifles:15,medStims:5})){
    const amount=Math.min(n-b.gear[item],t.stock[item]);
    if(amount>0)act('Equip',{bandId:b.id,item,amount});
  }
}
function expedition(s,b,f,act,home,auto){
  const h=home.regionId,r=b.regionId,here=s.regions[r],loc=REGIONS[r],t=townAt(s,r);
  // Societies that depend on commerce seek partners first. A council
  // needs time to establish its own stores before costly foreign charters.
  const merchant=b.coreNorms.some(n=>n==='Convoy Runners'||n==='Frontier Mercantile');
  const aggressive=b.coreNorms.some(n=>n==='Attis Supremacy'||n==='Raider Brutality');
  const diplomatic=auto?110+(aggressive?10:merchant?-12:0):s.dominion.day+35+(f.id==='shale'?15:0);
  const willing=s.day>=diplomatic;
  const go=(type,targetRegionId,other={})=>act(type,{bandId:b.id,targetRegionId,...other});
  const field=r!==h,scarce=b.pack.water<35||b.pack.rations<30;
  if(here.wreck){
    const plan=vaultPlan(s,b);
    if(plan)go('OpenVault',r,{plan});
  }
  if(here.wanderer&&home.stock.caps>=U(65))act('Enlist',{bandId:b.id});
  if(s.dominion.active&&f.id===s.dominion.id&&!s.dominion.tribute&&s.day>=s.dominion.next&&b.health>600){
    const target=s.factions[s.player].capital;
    if(target&&go('Attack',target))return true;
  }
  if(t&&t.owner!==f.id){
    if(!f.wars.includes(t.owner)&&b.pack.water>65)act('Parley',{bandId:b.id});
    if(willing&&loc.node&&go('Charter',r))return;
  }
  if(field&&(b.health<530||scarce)&&go('Move',h))return;
  if(auto&&s.dominion.active&&!s.dominion.tribute&&b.health>730&&b.motivation>=570&&b.gear.ammo>=7&&s.dominion.attacks>=1&&(aggressive||s.dominion.attacks>=2)){
    const target=ORIGINS[s.dominion.id].home;
    if(!explored(f,target)){
      // Use public roads toward the announced seat, scouting one unseen leg.
      const stop=pathTo(r,target)?.find(k=>!explored(f,k));
      if(stop&&go('Move',stop))return;
    }else if(!b.rest&&townAt(s,target)?.owner!==f.id){
      const rival=townAt(s,target)?.owner;
      const feasible=power(s,b,false,rival)*100>=defenses(s,target,f.id).value*94;
      if(feasible&&go('Attack',target))return;
    }
  }
  if(field&&extendSurvey(s,b,f,auto,go))return;
  if(field&&loc.site&&workHere(s,b,home,act))return;
  if(field&&loc.ruin&&here.salvage&&b.since>0&&here.salvage>=2&&go('Scavenge',r))return;
  if(field&&HOSTILES.includes(r)&&!here.cleared&&power(s,b)>160&&go('Attack',r))return;
  const known=f.seen.filter(k=>NODES[k]&&townAt(s,k)?.owner!==f.id&&!f.charters[k]);
  if(!field&&b.health<800)return;
  if(!field&&s.day>=14&&marketOrder(s,f,home,auto,willing,go))return;
  if(s.day>(auto?112:s.dominion.day+15)&&b.health>730&&b.gear.ammo>=4&&known.length&&roll(s,'ai',100)<(auto?40:13)){
    const weak=known.filter(k=>{
      const rival=townAt(s,k).owner;
      if(!auto&&rival===s.player&&!f.wars.includes(rival)&&s.day<170)return false;
      if(!auto&&rival===s.dominion.id&&!s.dominion.active)return false;
      return power(s,b,false,rival)>div(defenses(s,k,f.id).value*108,100);
    });
    if(weak.length&&go('Attack',bestOf(weak,k=>attackUtility(s,b,k))))return;
  }
  if(field&&t&&t.owner!==f.id&&go('Move',h))return;
  if(field&&loc.river&&!t&&s.day>58&&s.day%4===0&&townsOf(s,f.id).length===1&&go('Move',h))return;
  if(!field&&s.day>60&&home.stock.scrap>=U(42)&&townsOf(s,f.id).length===1){
    const river=f.seen.find(k=>REGIONS[k].river&&!townAt(s,k)&&pathTo(h,k,f).length<=2);
    if(river&&go('Migrate',river))return;
  }
  if(!field&&s.day%3===0&&recoverStock(s,b,home,act))return;
  if(field&&here.salvage&&scarce===false&&roll(s,'ai',100)<25&&go('Scavenge',r))return;
  const adjacent=loc.links.filter(k=>!explored(f,k));
  if(adjacent.length&&(!field||pathTo(h,r,f).length<=2)){
    const target=bestOf(adjacent,k=>surveyUtility(s,b,k)+roll(s,'ai',46));if(go('Move',target))return;
  }
  if(field){go('Move',h);return}
  const roads=routesFrom(r,f),fringe=new Set();
  for(const site of f.seen)for(const next of REGIONS[site].links)if(!roads.known.has(next))fringe.add(next);
  if(fringe.size&&go('Move',bestOf(fringe,k=>surveyUtility(s,b,k,roads)+roll(s,'ai',46))))return;
  if(here.salvage)go('Scavenge',r);
}
export function aiTurn(s,id,auto=false){
  const f=s.factions[id],home=capital(s,id);
  if(!f.alive||!home)return;
  const act=(type,params={})=>issue(s,{type,...params},id).ok;
  const bands=bandsOf(s,id);if(!bands.length)return;
  govern(s,f,bands,home,act);
  if(auto&&s.dominion.tribute&&s.day>=s.dominion.day+60){
    const ready=unity(s,id).nodes.length>=3&&bands.every(b=>b.health>690&&b.motivation>=600);
    if(ready)act('Resist');
  }
  const d=s.dominion;
  for(const [i,b] of bands.entries()){
    if(!free(b))continue;
    replenish(s,b,act);
    if(i===1&&bands.length>=2){
      if(b.regionId!==f.capital)act('Move',{bandId:b.id,targetRegionId:f.capital});
      else if(s.regions[b.regionId].salvage&&s.day<25)act('Scavenge',{bandId:b.id});
      else standWatch(s,b,home,act);
      continue;
    }
    if(expedition(s,b,f,act,home,auto)){
      d.attacks++;d.next=s.day+25+roll(s,'ai',21);
      log(s,s.player,ORIGINS[id].name+' is marching on '+REGIONS[s.factions[s.player].capital].name+'.','danger',s.factions[s.player].capital);
    }
  }
}
export function playBot(s){
  if(s.crisis){
    const legal=s.crisis.choices.map((_,choice)=>({type:'CrisisChoice',choice})).filter(c=>!explain(s,c));
    if(!legal.length)throw Error('No legal response to '+s.crisis.id);
    // A weak garrison cannot intercept a Dominion army while the other
    // band is weeks away. Buy time, then reconsider when the union is ready.
    const offer=legal.find(c=>s.crisis.choices[c.choice].effects.submit);
    const seat=s.factions[s.player].capital;
    const needTime=offer&&townsOf(s).length===1&&defenses(s,seat,s.dominion.id).value<540;
    issue(s,needTime?offer:choose(s,'ai',legal));
  }
  aiTurn(s,s.player,true);
}
