import {icon} from './icons.mjs';
import {portrait,bname,esc,hint,iconBtn} from './common.mjs';
import {mood} from '../sim/bands.mjs';
import {sites} from '../sim/canon_texas.mjs';
import {free,explored} from '../sim/world.mjs';

export const compactDisplay=()=>matchMedia('(max-width:1024px), (max-height:666px)').matches;
export function drawerTitle(title){
  return '<div class="drawer-head"><b>'+title+'</b>'+iconBtn('fold','close','Close drawer')+'</div>';
}
export function commandDock(s,u,b){
  const known=explored(s.factions[s.player],u.region);
  const district=free(b)?known?'Orders':'Explore':'Orders';
  const tag=b.offers.length?'Choose Custom':b.pledge?'Promise · '+Math.max(0,b.pledge.due-s.day+1)+'d':
    free(b)?mood(b):b.order.type+' · '+b.order.daysLeft+'d';
  const side=(key,pic,label,note,tip)=>`<button type="button" data-do="tray:${key}" ${hint(tip)} aria-label="${esc(tip+' · '+label+' · '+note)}" aria-expanded="${u.tray===key}"
    aria-controls="${key}-drawer">${pic}<span><strong>${esc(label)}</strong><small>${esc(note)}</small></span>${icon('next')}</button>`;
  return '<div class="command-dock">'+side('bands',portrait(b),bname(b),tag,'Choose a band')+
    side('orders',icon(known?'pin':'binoculars'),sites(u.region),district,'Local orders and routes')+'</div>';
}
