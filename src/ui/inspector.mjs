import {progress} from './council.mjs';
import {icon} from './icons.mjs';
import {sites} from '../sim/canon_texas.mjs';
import {CUSTOMS,NEEDS,GEAR_KEYS,level,fmt} from '../sim/constants.mjs';
import {luxury,needWeights,mood,demand} from '../sim/bands.mjs';
import {power,shortages} from '../sim/combat.mjs';
import {esc,title,pct,pips,sub,command,meter,status,mini,btn,iconBtn,hint,chosen,resLabel,resIcon} from './common.mjs';
import {shell,focusBand,numberBar} from './panel-parts.mjs';
import {equipmentStyle} from '../render/figures/kit.mjs';

export function inspect(s,u){
  const b=chosen(s,u),f=s.factions[s.player],w=needWeights(s,b),d=demand(f,b);
  const gift=luxury(b),notes={
    nutrition:'Needs '+fmt(d.rations)+' rations each day before foraging.',
    hydration:'Needs '+fmt(d.water)+' water each day. Rivers supply water in the field.',
    shelter:'Rest in a settlement or build fortified walls.',
    trust:'Council representation, laws and memories shape trust.',
    standing:'Raise standing with a council seat, luxuries and local control.',
    security:'Ammunition and walls help. Raids and war make protection urgent.',
    medicine:'Carry Med-Stims and research clinics.'
  };
  // A shortfall in a heavily weighted need matters more to motivation
  // than a larger deficit in a low priority one. Explain that need first.
  const key=priorityNeed(b,w);
  const help=key?btn('improve:'+key,'Improve '+key,'next','link','Open causes and available actions'):'';
  const identity=`<div class="identity-row">
      <h3>${esc(b.prominentLeader.name)}</h3>
      <p>${esc(b.prominentLeader.trait)} · ${esc(status(b))}</p>
      <div class="resources-mini">${mini('people',b.pop+' survivors','Survivors')}${mini('scrapRifles',power(s,b)+' strength','Combat strength')}</div>
    </div>
    <div class="key-meters">${numberBar('Health',b.health,'green')}${numberBar('Pride',b.pride,'amber')}</div>
    <div class="mood-label"><span>${b.isDominated?'Dominated':'Standard'} motivation</span><strong>${mood(b)} · ${pct(b.motivation)}</strong></div>
    ${meter(b.motivation,b.isDominated?'red segmented':'segmented')}
    <div class="profile-note"><b>Core norms</b>${b.coreNorms.map(esc).join(' · ')}</div>
    ${b.traumas.length?'<div class="profile-note memories"><b>Memories & traumas</b>'+b.traumas.map(esc).join(' · ')+'</div>':''}`;
  const needs=`<section class="needs">
    <div class="band-section"><h4>Needs</h4>${help||'<small>Score · weight</small>'}</div>
    ${NEEDS.map(k=>`<button type="button" class="need" data-do="need:${k}" aria-label="${title(k)} · ${pct(b.needs[k])} of 100 · weight ${w[k]}. View causes and actions." ${hint(notes[k]+' Weight ×'+w[k]+' in motivation.')}><span>${title(k)}</span>${meter(b.needs[k],b.needs[k]<450?'red':b.needs[k]<650?'amber':'green')}<b>${pct(b.needs[k])}</b><small class="${w[k]>=4?'bad':''}">×${w[k]}</small>${icon('next')}</button>`).join('')}
    <div class="relations">
      ${b.resentment?'<small class="bad">Resentment · '+pct(b.resentment)+'%</small>':''}
      <div class="button-row dense">
        ${command(s,{type:'Seat',bandId:b.id},f.council===b.id?'Seated':'Give seat','scales','','Grant the council seat to improve standing.')}
        ${command(s,{type:'Gift',bandId:b.id},'Gift · 10','bottle-cap','','Spend 10 caps on '+gift.name+'. Standing target +'+pct(gift.standing)+' · Loyalty +'+pct(gift.loyalty)+'. Lowers resentment.')}
        ${command(s,{type:'Coerce',bandId:b.id},b.isDominated?'Release':b.pledge?'Break word':'Coerce','flag',b.isDominated?'primary':'danger',b.pledge?'Coercion will break your promise. Lose an extra 11 trust and take 13 resentment.':'Force obedience at the cost of trust. Prolonged coercion risks armed mutiny.')}
      </div>
    </div></section>`;
  const customs=b.offers.length?`<div class="custom-choices">${b.offers.map(id=>customOption(s,b,id)).join('')}</div>`:
    '<div class="customs">'+(b.customs.length?b.customs.map(c=>'<span '+hint(CUSTOMS[c.id].effect+' per level')+'>'+CUSTOMS[c.id].name+' '+pips(c.level)+'</span>').join(''):'Earn 100 Pride by exploring, salvaging, trading or defending a crossing.')+'</div>';
  return shell('Bands','','three-friends',
    `<div class="inspector split">
    <div class="figure-card"><div class="figure-stage"></div><div class="figure-actions">${btn('model','Inspect','expand','tiny')}${btn('outfits','Models','three-friends','tiny')}</div></div>
    <div class="band-profile">${identity}<div class="band-links">${btn('council',progress(b)||'Council','scales','link','Band council · R')}${btn('equipment','Equipment','rifle','link')}</div></div>
    ${needs}</div>
    <div class="custom-wrap${b.offers.length?' offered':''}"><div class="band-section"><h4>${b.offers.length?'Choose a Custom':'Customs'}</h4>${b.offers.length?'<small>Spend 100 Pride</small>':''}</div>${customs}</div>`,
    'big inspect-panel',focusBand(s,u));
}
export function priorityNeed(b,weights){
  const cost=k=>(1000-b.needs[k])*weights[k];
  const atRisk=NEEDS.filter(k=>b.needs[k]<650);
  return atRisk.reduce((worst,k)=>!worst||cost(k)>cost(worst)?k:worst,'');
}
function customOption(s,b,id){
  const rank=level(b,id),info=CUSTOMS[id],mastered=rank===3;
  const name=mastered?'Celebrate '+info.name:info.name+' '+pips(rank+1);
  const effect=mastered?'+12 trust, +8 privilege, −16 resentment':info.effect;
  const label=`<span><strong>${name}</strong><small>${effect}</small></span>`;
  return command(s,{type:'Custom',bandId:b.id,custom:id},label,'star','',mastered?'Mastered':effect+' per level');
}

export function model(s,u){
  const b=chosen(s,u),style=equipmentStyle(b),missing=shortages(b);
  const gear=GEAR_KEYS.map(key=>`<div class="kit-line ${missing.includes(key)?'bad':''}">
    ${icon(resIcon[key])}<span>${resLabel(key)}</span><b>${b.gear[key]}</b></div>`).join('');
  return shell('Band model',sites(b.regionId),'camera',`
    <div class="model-columns">
      <div class="figure-card">
        <div class="figure-stage"></div>
        <div class="preview-bar" role="group" aria-label="Preview movement">
          <button data-do="turn:watch" aria-pressed="true">Watch</button>
          <button data-do="turn:march" aria-pressed="false">March</button>
          <button data-do="turn:motion">Play</button>
          ${iconBtn('turn:step','skip','Advance animation by one frame')}
        </div>
        <div class="angle-bar">
          ${iconBtn('turn:left','prev','Turn left')}
          ${btn('turn:whole','Full','', 'tiny')}${btn('turn:kit','Kit','','tiny')}${btn('turn:head','Head','','tiny')}
          ${iconBtn('turn:right','next','Turn right')}${iconBtn('turn:reset','target','Reset view')}
        </div>
      </div>
      <div class="model-manifest">
        <span class="kicker">${esc(style.name)}</span>
        <h3>${esc(b.prominentLeader.name)}</h3>
        <p>${b.pop} survivors · ${esc(status(b))}</p>
        ${sub('Band equipment','<small>Strength '+power(s,b)+'</small>')}
        ${gear}
        <p class="figure-guide">${missing.length?'<span class="bad">Out of '+missing.join(' and ')+'. Each shortage cuts strength by 45%.</span>':style.look?(style.ink?'Ink':'Metal')+' finish. The band uses the gear listed here.':style.ribbons.length?'Drag to turn. Each ribbon is a Custom. Brass marks show the level earned.':'Drag to turn. Scroll for a closer look. Previewing movement leaves the campaign paused.'}</p>
        <div class="button-row">${btn('outfits','Models','three-friends')}${btn('focusBand','Follow','target')}${btn('equipment','Equipment','rifle','primary')}</div>
      </div>
    </div>`,'model-panel',focusBand(s,u));
}
