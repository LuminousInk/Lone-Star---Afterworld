// Decisions for simulated expeditions use the same intelligence as the
// objectives panel. There is no special purse or movement through fog.
import {prospects,proposeCargo} from './markets.mjs';
import {NODES} from './canon_texas.mjs';
import {U} from './constants.mjs';
import {townAt} from './world.mjs';

function desiredContacts(s,auto){
  return Math.min(3,Math.floor(s.day/(auto?23:50)));
}
// A distant caravan can be five roads from the nearest trade hub.
// Continue toward it instead of heading all the way home at every fork.
export function extendSurvey(s,b,f,auto,go){
  const goal=desiredContacts(s,auto);
  if(!goal||b.pack.rations<65||b.pack.water<70||b.health<760||b.motivation<530)return false;
  if(f.seen.filter(k=>NODES[k]).length>=goal)return false;
  const nearest=prospects(s,f,b.regionId).filter(p=>p.stage==='survey'&&p.route?.length===1&&!inTransit(s,f,p.step))
    .sort((a,b)=>a.legs-b.legs)[0];
  return !!nearest&&go('Move',nearest.step);
}
function inTransit(s,f,id){
  return s.bands.some(b=>b.factionId===f.id&&b.order.targetRegionId===id);
}
export function marketOrder(s,f,home,auto,willing,go){
  const cards=prospects(s,f).filter(p=>p.route).sort((a,b)=>a.legs-b.legs);
  const available=cards.filter(p=>!inTransit(s,f,p.step));
  const funds=home.stock.caps;
  if(willing){
    const ready=available.find(p=>p.stage==='visit'&&funds>=p.fee);
    if(ready&&go('Move',ready.id))return true;
  }
  // The fee competes for the same caps as food, research and tribute.
  // Sell supplies when funds are low. With savings, buy useful weapons.
  const partner=available.find(p=>p.stage==='trade');
  if(partner){
    if(funds>U(86)){
      const market=townAt(s,partner.id).market;
      const purchase=['laserRifles','powerArmor','medStims','fuel'].find(k=>market[k]);
      if(purchase&&go('Convoy',partner.id,{item:'caps',amount:24,purchase}))return true;
    }
    const cargo=proposeCargo(s,f,home.regionId,partner.id);
    if(cargo&&go('Convoy',partner.id,cargo))return true;
  }
  if(willing){
    const short=available.find(p=>p.stage==='visit'&&funds<p.fee);
    if(short){
      const offer=proposeCargo(s,f,home.regionId,short.id);
      if(offer&&offer.item!=='caps'&&go('Convoy',short.id,offer))return true;
    }
  }
  // Periodically set a distant objective. The surveying band must walk
  // every known road and stop at the first unknown district.
  const charted=cards.filter(p=>p.stage!=='survey').length;
  const goal=desiredContacts(s,auto);
  if(charted<goal){
    const frontier=available.find(p=>p.stage==='survey');
    if(frontier&&go('Move',frontier.step))return true;
  }
  return false;
}
