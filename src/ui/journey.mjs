import {planJourney} from '../sim/journey.mjs';
import {fmt} from '../sim/constants.mjs';
import {sites} from '../sim/canon_texas.mjs';
import {icon} from './icons.mjs';
import {command,esc,hint,mini} from './common.mjs';
import {line} from './panel-parts.mjs';

const first=c=>Math.min(c.rations||Infinity,c.water||Infinity);
export function warning(trip){
  if(!trip)return '';
  const hurt=first(trip.danger),low=first(trip.short);
  if(!isFinite(low))return '';
  const urgent=isFinite(hurt),n=urgent?hurt:low,source=urgent?trip.danger:trip.short;
  const what=source.rations===n&&source.water===n?'Food and water':source.water===n?'Water':'Food';
  return what+(urgent?' below survival needs':' running short')+' on travel day '+n+'.';
}
export function legSummary(s,b,path,cmd){
  const trip=planJourney(s,b,path,cmd);
  if(!trip)return {plan:'',supply:''};
  const alert=warning(trip),danger=isFinite(first(trip.danger)),reserve=trip.pack;
  const ship=cmd.type==='Convoy',arrival=ship?'Before return to base':cmd.type==='Migrate'?'Before settlement':'On arrival';
  const travel=ship?trip.outbound+'d out + '+(trip.days-trip.outbound)+'d back':trip.days+' days';
  const hazard=trip.atRisk?' · '+sites(trip.atRisk):'';
  const fuel=trip.fuel+' of '+b.gear.fuel+(trip.foot?' · '+trip.foot+' on foot':'');
  const pack=p=>mini('rations',fmt(p.rations))+mini('water',fmt(p.water));
  const deadline=b.pledge&&s.day+trip.days-1>b.pledge.due;
  const note=deadline?'Your promise comes due before arrival.':trip.known?'Assumes today’s caches and no ambushes.':'Assumes dry ground and no supplies beyond the dust.';
  return {trip,plan:line(ship?'Round trip':'Travel time',travel)+line('Fuel needed',fuel)+
      (ship?line('Peak risk',trip.highest+'%'+esc(hazard)):''),
    supply:`<div class="pack-preview">
      <div><small>In the pack</small><span>${pack(b.pack)}</span></div>
      ${icon('arrow')}
      <div ${hint('Estimated supplies before topping up at a settlement')}><small>${arrival}</small><span>${pack(reserve)}</span></div>
      <p class="${danger?'bad':alert||deadline?'accent':''}">${esc(alert||note)}${alert?'<small>'+esc(note)+'</small>':''}</p>
      ${command(s,{type:'Supply',bandId:b.id},'Fill packs','wheat','tiny','Draw up to 21 water and 21 rations from local stock.')}
    </div>`};
}
