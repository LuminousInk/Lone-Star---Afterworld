import {sites,ORIGINS} from './canon_texas.mjs';
import {clamp,div,idle,GEAR_KEYS} from './constants.mjs';
import {log,townAt} from './world.mjs';
import {credit} from './pledges.mjs';
import {pride} from './bands.mjs';
import {fieldLesson} from './ideas.mjs';
import {deposit,goodsMove} from './economy.mjs';
import {fieldAt,workOffer} from './field.mjs';

export function startWork(s,b,type){
  const r=b.regionId,{days,cost,stock,trust}=workOffer(s,b,type);
  stock.scrap-=cost;
  b.needs.trust=clamp(b.needs.trust+trust);
  b.loyalty=clamp(b.loyalty+div(trust,2),-450,450);
  if(b.isDominated)b.resentment=clamp(b.resentment+100);
  b.order={type,targetRegionId:r,daysLeft:days,legDays:days};
  log(s,b.factionId,b.name+' · '+type.toLowerCase()+' the '+fieldAt(r).name.toLowerCase()+' at '+sites(r)+' in '+days+' days.','order',r);
}

export function finishWork(s,b){
  const r=b.regionId,a=s.regions[r],id=b.factionId,t=townAt(s,r),f=s.factions[id];
  const restore=b.order.type==='Restore';
  const {share,points,stock}=workOffer(s,b,b.order.type);
  b.order=idle();
  if(a.field||t&&t.owner!==id){
    log(s,id,'The crew lost access to '+sites(r)+' before it could finish the work.','danger',r);
    return;
  }
  a.field={status:restore?'restored':'stripped',sponsor:id,day:s.day};
  const label=fieldAt(r).name+' · '+sites(r);
  if(restore){
    a.threat=Math.max(0,a.threat-6);
    f.renown+=4;
    log(s,id,label+' reopened. Crews can shelter and collect supplies here.','industry',r);
  }else{
    a.salvage=0;
    if(!t){
      for(const k of ['rations','water'])goodsMove(share,b.pack,k,210-b.pack[k]);
      for(const k of GEAR_KEYS)goodsMove(share,b.gear,k,share[k]);
    }
    deposit(share,stock);
    a.threat=clamp(a.threat+6,0,90);
    log(s,id,label+' stripped. '+(t?'Parts entered the stores.':'The crew took the gear and cached the surplus here.'),'salvage',r);
  }
  if(id!==s.player&&s.factions[s.player].seen.includes(r))
    log(s,s.player,ORIGINS[id].name+(restore?' restored the ':' dismantled the ')+fieldAt(r).name.toLowerCase()+' at '+sites(r)+'.',restore?'industry':'salvage',r);
  credit(b,restore?'repair':'salvage');
  fieldLesson(s,b,restore?'depots':'reclamation');
  pride(s,b,points,restore?'guard':'salvage');
}
