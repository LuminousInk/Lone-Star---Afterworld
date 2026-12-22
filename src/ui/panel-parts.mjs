import {esc,value,iconBtn,mini,pct,meter,choice,switchBand} from './common.mjs';
import {icon} from './icons.mjs';
import {RES} from '../sim/constants.mjs';
import {sites} from '../sim/canon_texas.mjs';
import {townsOf} from '../sim/world.mjs';

export function shell(name,eyebrow,glyph,body,cls='',right='',noClose=false){
  return `<section class="panel ${cls}" role="dialog" aria-modal="true" aria-label="${esc(name)}">
    <header class="panel-head">
      ${icon(glyph,'panel-icon')}<div><h2>${name}</h2>${eyebrow?'<span class="kicker">'+eyebrow+'</span>':''}</div>
      <div class="panel-tools">${right}${!noClose?iconBtn('close','close','Close · Esc'):''}</div>
    </header>
    <div class="panel-body">${body}</div></section>`;
}
export const tabs=(list,current,field='tab')=>'<div class="tabs">'+list.map(([id,name])=>'<button data-'+field+'="'+id+'" aria-pressed="'+(id===current)+'">'+esc(name)+'</button>').join('')+'</div>';
export const line=(key,val)=>'<div class="info-line"><span>'+key+'</span><b>'+val+'</b></div>';
export const numberBar=(name,v,cls='')=>'<div class="number-bar"><span>'+name+'</span><b>'+pct(v)+'</b>'+meter(v,cls)+'</div>';
export const cargoList=(data,keys=RES)=>'<div class="resources-mini">'+keys.map(k=>mini(k,value(data[k],k))).join('')+'</div>';
export const focusBand=(s,u)=>switchBand(s,u)+iconBtn('focusBand','target','Follow this band on the map · F');
export const townSwitch=(s,u)=>choice('town',townsOf(s).map(t=>[t.regionId,sites(t.regionId)]),u.town,'Settlement');
