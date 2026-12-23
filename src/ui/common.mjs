import {campaignText} from './endgame.mjs';
import {looks} from '../sim/appearances.mjs';
import {portraitLook,portraitIndex} from '../render/figures/kit.mjs';
import {sites} from '../sim/canon_texas.mjs';
import {GEAR,RES,fmt,div} from '../sim/constants.mjs';
import {bandsOf,bandById,capital,townAt,free} from '../sim/world.mjs';
import {explain} from '../sim/commands.mjs';
import {icon} from './icons.mjs';

export const ESC={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>ESC[c]);
export const pad=(x,n=2)=>String(x).padStart(n,'0');
export const title=x=>x[0].toUpperCase()+x.slice(1);
export const signed=x=>(x>0?'+':'')+x;
export const pips=x=>['','I','II','III'][x];
export const pct=x=>Math.floor(x/10);
export const resIcon={rations:'wheat',water:'water-drop',scrap:'cog',caps:'bottle-cap',people:'three-friends',...Object.fromEntries(Object.entries(GEAR).map(([k,v])=>[k,v.icon]))};
export const resLabel=k=>GEAR[k]?.name||title(k);
export const value=(n,k)=>RES.includes(k)?fmt(n):n;
export const chosen=(s,u)=>bandById(s,u.band)||bandsOf(s)[0];
export const currentTown=(s,u)=>townAt(s,u.region)?.owner===s.player?townAt(s,u.region):capital(s);
export const bname=b=>b.name.replace('Paladin Patrol "Iron Spur"','Iron Spur').replace('Fort Sam Salvage Scribes','Fort Sam Scribes');
export const hint=(text)=>text?' data-tip="'+esc(text)+'"':'';
export const iconBtn=(id,glyph,tip,extra='')=>'<button type="button" class="square" data-do="'+id+'" aria-label="'+esc(tip)+'"'+hint(tip)+' '+extra+'>'+icon(glyph)+'</button>';
export const btn=(id,label,glyph='',cls='',tip='',disabled='')=>'<button type="button" data-do="'+id+'" class="btn '+cls+'" '+hint(disabled||tip)+(disabled?' disabled data-disabled-reason="'+esc(disabled)+'" aria-label="'+esc(label+' · '+disabled)+'"':'')+'>'+(glyph?icon(glyph):'')+label+'</button>';
export function command(s,c,label,glyph='',cls='',tip='',spoken=''){
  const reason=campaignText(s,explain(s,c));
  const disabled=reason?' disabled data-disabled-reason="'+esc(reason)+'"':'';
  const name=reason?(spoken||String(label).replace(/<[^>]*>/g,' '))+' · '+reason:spoken;
  const aria=name?' aria-label="'+esc(name)+'"':'';
  return '<button type="button" data-cmd="'+esc(JSON.stringify(c))+'" class="btn '+cls+'"'+hint(reason||tip)+disabled+aria+'>'+(glyph?icon(glyph):'')+label+'</button>';
}
export function meter(n,cls=''){
  return '<span class="meter '+cls+'" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(100,pct(n))+'"><i style="width:'+Math.max(0,Math.min(100,n/10))+'%"></i></span>';
}
export function portrait(b,cls=''){
  const suit=portraitLook(b);
  if(suit){
    const ids=Object.keys(looks),i=ids.indexOf(suit);
    return '<span aria-hidden="true" class="portrait outfit '+cls+'" style="background-size:'+ids.length*100+'% 100%;background-position:'+i*100/(ids.length-1)+'% center"></span>';
  }
  if(b.id==='feast-1')return '<span aria-hidden="true" class="portrait bird '+cls+'"></span>';
  const x=portraitIndex(b);
  return '<span aria-hidden="true" class="portrait '+cls+'" style="background-position:'+(x%5*25)+'% '+(x>=5?100:0)+'%"></span>';
}
export function art(n,cls=''){
  return '<div aria-hidden="true" class="art '+cls+'" style="background-position:'+(n%2*100)+'% '+(Math.floor(n/2)*50)+'%"></div>';
}
export const status=b=>free(b)?'Guarding '+sites(b.regionId):b.order.type==='Scavenge'?'Scavenging · '+b.order.daysLeft+'d':
  b.order.type==='Restore'?'Repairing · '+b.order.daysLeft+'d':b.order.type==='Strip'?'Dismantling · '+b.order.daysLeft+'d':
  (b.order.returning?'Returning':b.order.type)+' → '+sites(b.order.targetRegionId);
export const mini=(k,v,tip='')=>'<span class="mini"'+hint(tip||resLabel(k))+'>'+icon(resIcon[k])+' '+v+'</span>';
export const sub=(text,side='')=>'<div class="sub"><span>'+text+'</span>'+side+'</div>';
export function choice(id,entries,selected,aria){
  return '<select aria-label="'+esc(aria)+'" data-field="'+id+'">'+entries.map(([k,name])=>'<option value="'+esc(k)+'" '+(k===selected?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select>';
}
export function switchBand(s,u){
  return choice('band',bandsOf(s).map(b=>[b.id,b.name]),u.band,'Band');
}
export const countLabel=(n,singular,plural=singular+'s')=>n+' '+(n===1?singular:plural);
