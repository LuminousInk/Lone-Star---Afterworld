import {sites} from '../sim/canon_texas.mjs';
import {STOCK,fmt} from '../sim/constants.mjs';
import {townAt,free,assetsAt,explored} from '../sim/world.mjs';
import {operating,fieldAt,fieldOutput,station,workOffer,workOrder,patrol} from '../sim/field.mjs';
import {explain} from '../sim/commands.mjs';
import {icon} from './icons.mjs';
import {btn,command,esc,hint,iconBtn,mini,chosen,bname,resLabel,value,sub} from './common.mjs';
import {shell,cargoList} from './panel-parts.mjs';

const stateName={intact:'Surveyed',stripped:'Stripped',restored:'Operating'};
export const fieldStatus=a=>stateName[a.field?.status||'intact'];
function amounts(stock){
  return STOCK.filter(k=>stock[k]).map(k=>value(stock[k],k)+' '+resLabel(k).toLowerCase()).join(' · ');
}
const shift=n=>(n>0?'+':'')+fmt(n)+' trust';
const siteName=id=>fieldAt(id)?.name;
const goods=stock=>STOCK.filter(k=>stock[k]).map(k=>mini(k,value(stock[k],k))).join('')||'<small>No stock held here.</small>';
function returns(s,id,improved=false){
  const type=fieldAt(id);
  const output=fieldOutput(s,type,improved),parts=[amounts(output)+' daily'];
  if(type.batch){
    const [k,n]=type.batch;
    parts.push('1 '+({ammo:'ammo crate',medStims:'Med-Stim',fuel:'fuel drum'})[k]+' every '+n+' days');
  }
  return parts.join(' · ');
}
export function fieldDetails(s,id){
  const a=s.regions[id],r=fieldAt(id);
  if(!r)return '';
  const tag=operating(a)?returns(s,id,station(s,id).improved):fieldStatus(a);
  return '<button class="site-link" data-do="field" '+hint('View site and available work')+'>'+
    icon('gear-hammer')+'<span><b>'+r.name+'</b><small>'+tag+'</small></span>'+icon('next')+'</button>';
}
function advantages(type){
  const local=type.patrol?
    'Subtract '+type.patrol+' points from ambush risk on neighboring roads.':'Shelter crews and give convoys a safer stop.';
  return local;
}
function workChoice(s,b,id,restore,active){
  const type=restore?'Restore':'Strip';
  const offer=workOffer(s,{...b,regionId:id},type);
  const place=fieldAt(id);
  const tradeoff=restore?returns(s,id,s.factions[b.factionId].ideas.some(i=>i.id==='depots'&&i.researched)):
    amounts(offer.share);
  const cost=restore?fmt(offer.cost)+' scrap':'No cost';
  return `<button class="field-option" aria-pressed="${active===type}" data-tab="${type}">
    ${icon(restore?'factory':'gear-hammer')}
    <span><strong>${restore?'Restore the site':'Strip for parts'}</strong>
      <small class="quote">${tradeoff}</small>
      <small>${restore?advantages(place):'Lose future production and any remaining salvage here.'}</small>
      <em>${shift(offer.trust)} · +${offer.points} Pride${b.isDominated?' · +10 resentment':''}</em>
    </span>
    <b>${offer.days}d<br><small>${cost}</small></b>
  </button>`;
}
function record(s,id,t,b){
  const a=s.regions[id],site=fieldAt(id);
  const live=operating(a),upgraded=live&&station(s,id).improved;
  const feature=live?'Reopened on day ':'Dismantled on day ';
  const h=live?returns(s,id,upgraded):'Salvage exhausted';
  return `<div class="site-record">
    <span class="kicker">${feature}${a.field.day}</span>
    <h3>${h}</h3>
    <p>${live?advantages(site)+' The shelter reduces storm injuries.':
      'The machinery is gone. A future settlement can still use the land and its water.'}</p>
    ${live?'<p>'+(t?'Daily output goes into the settlement stores.':'Production stops at '+(upgraded?'60 units per resource or 24 per equipment type.':'30 units per resource or 12 per equipment type.'))+'</p>':''}
    ${patrol(s,id)?'<p>Watch coverage lowers local ambush risk by up to '+patrol(s,id)+' points.</p>':''}
    ${b.regionId===id?'<div class="button-row">'+btn('equipment','Equipment','rifle')+
      command(s,{type:'Supply',bandId:b.id},'Refill packs','water-drop')+'</div>':''}
  </div>`;
}
export function turntable(mode,view){
  return `<div class="site-turntable">
    <div class="site-stage" data-mode="${mode}"></div>
    <span class="kicker">${view}</span>
    <div class="inspect-rotation">
      ${iconBtn('rotateSite:left','prev','Turn site left')}
      <button type="button" data-tab="" ${hint('Return to the current condition')}>Current site</button>
      ${iconBtn('rotateSite:right','next','Turn site right')}
    </div>
  </div>`;
}
export function field(s,u){
  const b=chosen(s,u),id=u.region,site=fieldAt(id),f=s.factions[s.player];
  if(!site||!b||!explored(f,id))return '';
  const a=s.regions[id],t=townAt(s,id),store=assetsAt(s,id,s.player),here=id===b.regionId;
  const worker=s.bands.find(x=>x.regionId===id&&workOrder(x.order));
  const current=a.field?.status||'intact';
  const tab=worker?.order.type||u.tab;
  const selected=!a.field&&['Restore','Strip'].includes(tab);
  const next=selected?(tab==='Restore'?'restored':'stripped'):current;
  const view=next===current?fieldStatus(a):'Preview · '+(next==='restored'?'Restored':'Stripped');
  const plan=selected?{type:tab,bandId:b.id,targetRegionId:id}:null;
  const mission=worker?'Work under way · '+worker.order.daysLeft+'d left':
    !here?'Send a crew to '+sites(id)+' before starting work.':
    !free(b)?'Wait for the band to finish its current order.':
    plan?explain(s,plan)||'This decision is permanent.':a.field?'Stores stay here until a crew moves them.':'Choose a plan to preview the result.';
  const primary=plan&&here?command(s,plan,tab==='Restore'?'Begin repairs':'Dismantle',tab==='Restore'?'factory':'gear-hammer',tab==='Restore'?'primary':'danger'):
    !here?command(s,{type:'Move',bandId:b.id,targetRegionId:id},'Send band','footsteps','primary'):'';
  const scavenge=here?command(s,{type:'Scavenge',bandId:b.id},'Scavenge · 3d','gear-hammer',!selected&&!a.field?'primary':''):'';
  return shell(siteName(id),esc(sites(id))+' &nbsp; / &nbsp; Field work','gear-hammer',`
    <div class="site-visit">
      <div>
        ${turntable(next,view)}
        ${sub(t?.owner===s.player?'Settlement stores':'Field cache','<small>'+fmt(store.scrap)+' scrap</small>')}
        <div class="resources-mini field-stock">${goods(store)}</div>
      </div>
      <div class="site-plan">
        <div class="crew-strip"><b>${esc(bname(b))}</b><span>${b.prominentLeader.trait}</span>${cargoList(b.pack,['rations','water'])}</div>
        <p>${site.description}</p>
        ${a.field?record(s,id,t,b):workChoice(s,b,id,true,tab)+workChoice(s,b,id,false,tab)}
      </div>
    </div>
    <div class="bottom-row">
      <small class="field-outcome">${esc(mission)}</small>
      ${scavenge}${primary}
      ${!here&&free(b)?btn('convoy','Convoy','truck'):''}
    </div>`,'big field-panel',iconBtn('locate','target','See this location'));
}
