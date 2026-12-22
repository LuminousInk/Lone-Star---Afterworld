import {progress} from './council.mjs';
import {icon} from './icons.mjs';
import {sites} from '../sim/canon_texas.mjs';
import {CUSTOMS,NEEDS,GEAR_KEYS,level,fmt} from '../sim/constants.mjs';
import {luxury,needWeights,mood,demand} from '../sim/bands.mjs';
import {power,shortages} from '../sim/combat.mjs';
import {esc,title,pct,pips,sub,command,meter,status,mini,portrait,btn,iconBtn,hint,chosen,resLabel,resIcon} from './common.mjs';
import {shell,focusBand,numberBar} from './panel-parts.mjs';
import {equipmentStyle} from '../render/figures/kit.mjs';

export function inspect(s,u){
  const b=chosen(s,u),f=s.factions[s.player],w=needWeights(s,b),d=demand(f,b);
  const name=b.name,gift=luxury(b),notes={
    nutrition:'Needs '+fmt(d.rations)+' rations each day before foraging.',
    hydration:'Needs '+fmt(d.water)+' water each day. Rivers supply water in the field.',
    shelter:'Rest in a settlement or build fortified walls.',
    trust:'Council representation, laws and memories shape trust.',
    standing:'Raise standing with a council seat, luxuries and local control.',
    security:'Ammunition and walls help. Raids and war make protection urgent.',
    medicine:'Carry Med-Stims and research clinics.'
  };
  const identity=`<div class="identity-row">
      ${portrait(b,'large')}<div><h3>${esc(name)}</h3><p>${esc(b.prominentLeader.name)} <span class="accent">· ${b.prominentLeader.trait}</span></p>
      <div class="resources-mini">${mini('people',b.pop,'Survivors')}${mini('scrapRifles',power(s,b),'Combat strength')}<span class="mini">${icon('pin')}${sites(b.regionId)}</span></div>
      <small>${esc(status(b))}</small></div>
    </div>
    ${sub('Core norms')}<div class="tags">${b.coreNorms.map(n=>'<span>'+esc(n)+'</span>').join('')}</div>
    <div class="key-meters">${numberBar('Health',b.health,'green')}${numberBar('Pride',b.pride,'amber')}</div>
    <div class="mood-label"><span>${b.isDominated?'Dominated':'Standard'} motivation</span><strong>${mood(b)} · ${pct(b.motivation)}</strong></div>
    ${meter(b.motivation,b.isDominated?'red segmented':'segmented')}
    ${sub('Memories & traumas')}<div class="tags memories">${b.traumas.map(t=>'<span>'+esc(t)+'</span>').join('')||'<small>No lasting memories yet.</small>'}</div>`;
  const needs=`<div class="needs">${sub('Seven needs','<small>Select for details</small>')}
    ${NEEDS.map(k=>`<button type="button" class="need" data-do="need:${k}" ${hint(notes[k]+' Select to see how motivation changes.')}><span>${title(k)}</span>${meter(b.needs[k],b.needs[k]<450?'red':'green')}<b>${pct(b.needs[k])}</b><small class="${w[k]>=4?'bad':''}">×${w[k]}</small>${icon('next')}</button>`).join('')}
    ${sub('Tribe policy',b.resentment?'<small class="bad">Resentment · '+pct(b.resentment)+'%</small>':'<small>Stable</small>')}
    <div class="button-row dense">
      ${command(s,{type:'Seat',bandId:b.id},f.council===b.id?'Seated':'Seat','scales','','Grant the council seat to improve standing.')}
      ${command(s,{type:'Gift',bandId:b.id},'Gift · 10','bottle-cap','','Spend 10 caps on '+gift.name+'. Standing target +'+pct(gift.standing)+' · Loyalty +'+pct(gift.loyalty)+'. Lowers resentment.')}
      ${command(s,{type:'Coerce',bandId:b.id},b.isDominated?'Release':b.pledge?'Break word':'Coerce','flag',b.isDominated?'primary':'danger',b.pledge?'Coercion will break your promise. Lose an extra 11 trust and take 13 resentment.':'Force obedience at the cost of trust. Prolonged coercion risks armed mutiny.')}
    </div></div>`;
  const customs=b.offers.length?`<div class="custom-choices">${b.offers.map(id=>command(s,{type:'Custom',bandId:b.id,custom:id},level(b,id)===3?'Celebrate '+CUSTOMS[id].name:CUSTOMS[id].name+' '+pips(level(b,id)+1),'star','',
    level(b,id)===3?'Mastered · +12 trust, +8 standing, −16 resentment.':'Per level · '+CUSTOMS[id].effect)).join('')}</div>`:
    '<div class="tags customs">'+(b.customs.length?b.customs.map(c=>'<span '+hint(CUSTOMS[c.id].effect+' per level')+'>'+CUSTOMS[c.id].name+' '+pips(c.level)+'</span>').join(''):'<small>Earn 100 Pride by exploring, salvaging, trading or defending a crossing.</small>')+'</div>';
  return shell('Band inspector','Survivor bands &nbsp; / &nbsp; '+sites(b.regionId),'three-friends',
    `<div class="inspector split">
    <div class="figure-card"><div class="figure-stage"></div><div class="figure-actions">${btn('model','Inspect','expand','tiny')}${btn('outfits','Models','three-friends','tiny')}</div></div>
    <div>${identity}</div>${needs}</div>
    <div class="custom-wrap">${sub(b.offers.length?'Choose a Custom · 100 Pride':'Customs','<div>'+btn('council',progress(b)||'Band council','three-friends','link requests-link','Band council · R')+btn('equipment','Equipment','rifle','link')+'</div>')}${customs}</div>`,
    'big inspect-panel',focusBand(s,u));
}

export function model(s,u){
  const b=chosen(s,u),style=equipmentStyle(b),missing=shortages(b);
  const gear=GEAR_KEYS.map(key=>`<div class="kit-line ${missing.includes(key)?'bad':''}">
    ${icon(resIcon[key])}<span>${resLabel(key)}</span><b>${b.gear[key]}</b></div>`).join('');
  return shell(esc(b.name),'Band model &nbsp; / &nbsp; '+sites(b.regionId),'camera',`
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
