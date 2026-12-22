import {campaignText} from './endgame.mjs';
import {sites,factionName} from '../sim/canon_texas.mjs';
import {EVENTS} from '../sim/crises.mjs';
import {icon} from './icons.mjs';
import {esc,btn,iconBtn,pad} from './common.mjs';
import {shell,tabs} from './panel-parts.mjs';

// The rolling radio feed is intentionally short. The council and battle
// records have their own histories, including in a finished campaign.
function report(e,locate,s){
  return `<div class="log-entry ${e.kind}">
    <small>Day ${pad(e.day)}</small><span>${esc(campaignText(s,e.text))}</span>${locate(e.regionId)}</div>`;
}
function decision(e){
  const event=EVENTS[e.id],option=event.choices[e.choice];
  const title=option?.label||e.label,detail=option?.detail||'The council accepted the shortage.';
  return `<article class="history-entry">
    <div class="date">${icon('scales')}Day ${pad(e.day)}</div>
    <div><small>${esc(event.title)}</small><h4>${esc(title)}</h4><p>${esc(detail)}</p></div></article>`;
}
function battle(e,locate){
  const mid=Math.round(e.attack*100/Math.max(1,e.attack+e.defense));
  return `<article class="history-entry battle-record">
    <div class="date">${icon('rifle')}Day ${pad(e.day)}</div><div>
    <div class="record-label"><h4>${sites(e.regionId)}</h4><strong class="${e.won?'good':'bad'}">${e.won?'Victory':'Defeat'}</strong></div>
    <div class="matchup"><span>${esc(factionName(e.attacker))}</span><b>${e.attack} &nbsp;/&nbsp; ${e.defense}</b>
    <span>${esc(factionName(e.defender))}</span></div>
    <div class="balance" aria-label="Attack ${e.attack}, defense ${e.defense}"><div style="width:${mid}%"></div></div>
    </div>${locate(e.regionId)}</article>`;
}
export function journal(s,u){
  const tab=u.tab||'radio';
  const [entries,count,row,empty]=tab==='council'?
    [[...s.history].reverse(),3,decision,'Your first council decision will appear here.']:
    tab==='battles'?[s.battles,4,battle,'When a band fights, its battle report will appear here.']:
    [s.log,8,report,'No dispatches yet.'];
  const pages=Math.max(1,Math.ceil(entries.length/count));
  const page=Math.min(u.page||0,pages-1);
  const locate=id=>id&&s.factions[s.player].seen.includes(id)?iconBtn('loc:'+id,'target','Find on map'):'';
  return shell('Field log','Day '+s.day,'book-cover',`
    ${tabs([['radio','Dispatches'],['council','Decisions · '+s.history.length],['battles','Battles · '+s.battles.length]],tab)}
    ${tab==='battles'&&entries.length?'<p class="battle-key">Attack / defense · Strength at contact, before the battle roll</p>':''}
    <div class="log-rows">${entries.slice(page*count,page*count+count).map(e=>row(e,locate,s)).join('')||'<p class="empty-report">'+empty+'</p>'}</div>
    <div class="bottom-row">${btn('newer','Newer','prev','', '',!page?'Most recent reports':'')}
      <span>Page ${page+1} / ${pages}</span>${btn('older','Older','next','','',page+1>=pages?'Oldest report reached':'')}</div>`,'log-panel');
}
