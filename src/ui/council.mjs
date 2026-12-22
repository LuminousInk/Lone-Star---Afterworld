import {campaignText} from './endgame.mjs';
import {pledgeTerms,proposals,restedUntil} from '../sim/pledges.mjs';
import {explored,free} from '../sim/world.mjs';
import {fieldAt} from '../sim/field.mjs';
import {sites} from '../sim/canon_texas.mjs';
import {LAW_DEFS} from '../sim/constants.mjs';
import {shell,focusBand} from './panel-parts.mjs';
import {esc,meter,chosen,command,btn,sub,bname,pct} from './common.mjs';
import {icon} from './icons.mjs';

const armory=b=>'Carry '+Math.ceil(b.pop*.75)+' rifles, 14 ammo crates and 2 Med-Stims. Keep this loadout for four consecutive days.';
function instructions(b,term){
  return term.name===pledgeTerms('arm').name?armory(b):term.task;
}
function compare(b,key){
  const n=b.needs,g=b.gear;
  if(key==='arm')return (g.scrapRifles+g.laserRifles)+' rifles · '+g.ammo+' ammo · '+g.medStims+' Med-Stims';
  if(key==='relief')return 'Health '+pct(b.health)+' · Nutrition '+pct(n.nutrition)+' · Hydration '+pct(n.hydration);
  if(key==='watch')return sites(b.regionId)+' · '+g.ammo+' ammo crates';
  return '';
}
function proposal(s,b,p){
  return `<article class="request">
    <div class="request-title">${icon(p.icon)}<strong>${esc(p.name)}</strong><small>${esc(campaignText(s,p.reason))}</small></div>
    <p class="petition">“${esc(p.request)}”</p>
    <p>${esc(instructions(b,p))}</p>
    <div class="terms"><span>By day ${p.due} · <b>+${p.reward} Pride</b></span>
    ${command(s,{type:'Pledge',bandId:b.id,request:p.key},'Give your word','check','tiny')}</div>
  </article>`;
}
function now(s,u,b){
  const p=b.pledge,term=pledgeTerms(p.key),f=s.factions[b.factionId];
  const remaining=p.due-s.day+1;
  const here=fieldAt(b.regionId)&&explored(f,b.regionId)&&!s.regions[b.regionId].field;
  let action=btn(term.action,({laws:'Review laws',route:'Plan a route',convoy:'Send a convoy',equipment:'Check equipment'})[term.action],term.icon,'primary');
  if(here&&['salvage','repair'].includes(p.key))action=btn('fieldHere','Field work','gear-hammer','primary');
  else if(p.key==='salvage'&&s.regions[b.regionId].salvage)action=command(s,{type:'Scavenge',bandId:b.id},'Scavenge · 3d','gear-hammer','primary');
  if(!free(b))action=btn('focusBand','Follow order','target','primary');
  const details=term.lawId?'Current law · '+LAW_DEFS[term.slot][2].find(x=>x[0]===f.laws[term.slot].activeLawId)[1]:compare(b,p.key);
  return `<article class="request sworn">
    <div class="request-title">${icon(term.icon)}<strong>${term.name}</strong><small class="${remaining<4?'bad':''}">Due day ${p.due}</small></div>
    <p class="petition">“${term.request}”</p><p>${instructions(b,term)}</p>
    ${details?'<p class="readiness">'+esc(details)+'</p>':''}
    <div class="promise-progress">
    ${sub('Progress','<small>'+p.count+' / '+term.goal+' '+term.unit+'</small>')}${meter(p.count*1000/term.goal,'green')}</div>
    <div class="terms"><span>${remaining}d left · <b>+${term.reward} Pride</b></span>${action}</div>
  </article>`;
}
export function progress(b){
  if(!b.pledge)return '';
  const {key,due,count}=b.pledge,t=pledgeTerms(key);
  return t.name+' · '+count+'/'+t.goal+' · Day '+due;
}
export function council(s,u){
  const b=chosen(s,u),leader=b.prominentLeader,last=b.lastPledge;
  const hold=b.isDominated?'The band cannot negotiate under coercion. Release it first.':
    !free(b)?'The band will meet you when the current order ends.':
    restedUntil(b)>s.day?'The next meeting is on day '+restedUntil(b)+'.':'';
  const offers=b.pledge||hold?[]:proposals(s,b);
  const lastLine=last?`<span class="${last.kept?'good':'bad'}">Day ${last.day} · ${pledgeTerms(last.key).name} · ${last.kept?'Kept':'Broken'}</span>`:'';
  return shell('Band council',esc(bname(b))+' · Day '+s.day,'three-friends',`
    <div class="council-meet">
      <div class="figure-card">
        <div class="figure-stage"></div>
        <div class="speaker">
          <span class="kicker">${esc(leader.trait)} · ${b.pop} survivors</span>
          <h3>${esc(leader.name)}</h3>
          <p>${b.coreNorms.map(esc).join(' · ')}</p>
          <small>Trust ${pct(b.needs.trust)} &nbsp; / &nbsp; Pride ${pct(b.pride)}</small>
        </div>
      </div>
      <div class="requests">
        ${sub(b.pledge?'Your promise':offers.length?'Choose one request or walk away':'Council adjourned',lastLine)}
        ${b.pledge?now(s,u,b):offers.length?offers.map(p=>proposal(s,b,p)).join(''):
          '<div class="council-rest">'+icon('time')+'<h3>'+esc(hold||'The year is almost over.')+'</h3><p>Past decisions, supplies and the band’s two norms shape the next request.</p>'+btn('band','Review band','three-friends')+'</div>'}
      </div>
    </div>
    <div class="bottom-row">
      <small>Keep your word for +8 trust and −11 resentment. Coercion or a missed deadline costs 11 trust and adds 13 resentment.</small>
      ${btn('close',b.pledge?'Understood':'Leave council','back')}
    </div>`,'big council-panel',focusBand(s,u));
}
