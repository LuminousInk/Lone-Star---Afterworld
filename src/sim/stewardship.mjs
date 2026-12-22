// Rival councils can only promise work they can actually start. Even an
// accepted plan is fallible. An attack can interrupt it or take the site.
import {U} from './constants.mjs';
import {townAt,explored,pathTo} from './world.mjs';
import {fieldAt,workOffer,workReason} from './field.mjs';
import {restedUntil} from './pledges.mjs';
import {demand} from './bands.mjs';
import {planJourney} from './journey.mjs';

function pledge(s,b,request,act){
  if(!b.pledge&&!b.isDominated&&restedUntil(b)<=s.day)act('Pledge',{bandId:b.id,request});
}

export function standWatch(s,b,town,act){
  if(b.pledge||b.isDominated||b.gear.ammo<4||b.health<720||town.stock.rations<U(20)||town.stock.water<U(20))return;
  // Hear the garrison on arrival and after an attack or a loss of trust.
  // Do not repeatedly take the same passive commitment for free Pride.
  if(b.lastPledge&&b.motivation>=600&&!town.damage)return;
  if((s.day+b.pop)%7===0)pledge(s,b,'watch',act);
}

// Recovery and conquest outrank field work. Otherwise a band compares
// the two real offers and the time it can spend away from its base.
export function fieldPlan(s,b,home){
  const r=b.regionId,f=s.factions[b.factionId],a=s.regions[r];
  if(!explored(f,r)||!fieldAt(r)||a.field||b.health<600||b.motivation<330||r===home.regionId)return '';
  const t=townAt(s,r);
  if(t&&t.owner!==f.id)return '';
  const repair=workOffer(s,b,'Restore'),scrap=workOffer(s,b,'Strip');
  const wantsParts=b.pledge?.key==='salvage'||(!b.pledge&&scrap.trust>repair.trust);
  if(wantsParts&&!workReason(s,b,'Strip'))return 'Strip';
  const use=demand(f,b);
  const short=b.pack.rations+repair.stock.rations<repair.days*use.rations||
    b.pack.water+repair.stock.water<repair.days*use.water;
  if(!short&&!workReason(s,b,'Restore'))return 'Restore';
  if(a.salvage&&!s.bands.some(x=>x.regionId===r&&['Restore','Strip','Scavenge'].includes(x.order.type)))return 'Scavenge';
  // Preserve the structure when civic crews lack the scrap to repair it.
  if(scrap.trust>=0&&!workReason(s,b,'Strip'))return 'Strip';
  return '';
}
export function workHere(s,b,home,act){
  const type=fieldPlan(s,b,home);
  if(!type)return false;
  if(type==='Restore')pledge(s,b,'repair',act);
  return act(type,{bandId:b.id});
}

// Rank accessible cargo by actual shortages. A high value cache on the
// far side of the fog is ineligible even if the real economy needs it.
export function collection(s,b,home){
  const f=s.factions[b.factionId],stock=home.stock;
  if(b.regionId!==home.regionId||b.health<780||b.motivation<500)return null;
  let target=null,value=0;
  for(const r of f.seen){
    const a=s.regions[r];
    if(!a.field||a.field.sponsor!==f.id||townAt(s,r))continue;
    const c=a.cache;
    let score=0;
    for(const item of ['scrap','rations','water','caps']){
      const short=stock[item]<U(item==='scrap'?28:45);
      if(short)score+=Math.min(U(45),c[item]);
    }
    for(const item of ['fuel','medStims','ammo'])if(stock[item]<5)score+=c[item]*32;
    if(score<100||score<=value)continue;
    if(s.bands.some(x=>x.factionId===f.id&&x.order.targetRegionId===r&&x.order.type==='Convoy'))continue;
    const path=pathTo(home.regionId,r,f);
    if(!path?.length||path.length>3)continue;
    const trip=planJourney(s,b,path,{type:'Convoy',collect:true});
    if(trip.danger.water||trip.danger.rations||trip.highest>42)continue;
    const utility=score-6*trip.days-2*trip.highest;
    if(utility>value){target=r;value=utility}
  }
  return target;
}
export function recoverStock(s,b,home,act){
  const dest=collection(s,b,home);
  if(!dest)return false;
  pledge(s,b,'freight',act);
  return act('Convoy',{bandId:b.id,targetRegionId:dest,collect:true});
}
