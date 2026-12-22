import {ORIGINS,FACTIONS,sites} from '../sim/canon_texas.mjs';
import {btn,iconBtn,pad} from './common.mjs';
import {icon,crest} from './icons.mjs';

export function titleScreen(u,recent){
  const o=ORIGINS[u.origin],index=FACTIONS.indexOf(u.origin);
  const short={rose:'Rose',mohawk:'Gunner',oracle:'Mystic',halo:'Halo',scout:'Scout'};
  const label=u.outfit?short[u.outfit.look]+' · '+(u.outfit.ink?'Ink':'Metal'):'3D models';
  const start=Math.min(Math.floor(index/5)*5,FACTIONS.length-5);
  return `<section class="title-screen" aria-label="Campaign setup">
  <div class="hero-paint"></div><div class="hero-fade"></div><div class="embers"></div>
  <div class="utility">${btn('outfits',label,'three-friends','tiny browse-models'+(u.outfit?' outfitted':''),u.outfit?'First band in a new campaign · Change model':'Browse 3D models')}${iconBtn('audio',u.muted?'mute':'sound',u.muted?'Enable sound':'Mute sound')}${iconBtn('help','help','Field manual')}${iconBtn('settings','settings','Settings')}</div>
  <div class="origin-pane">
    <header class="wordmark">
      <h1><span>AFTERWORLD</span><small><i></i>${icon('star')}<em>×</em> OWB TEXAS ${icon('star')}<i></i></small></h1>
    </header>
    <div class="choose"><span>Choose your origin</span><i></i><button data-do="nations" class="browse" aria-label="Browse all 39 nations">${icon('map')} All ${FACTIONS.length} nations ${icon('next')}</button></div>
    <nav class="origin-list" aria-label="Playable origins">
     ${FACTIONS.slice(start,start+5).map(id=>{
      const n=ORIGINS[id],selected=u.origin===id;
      return `<button class="origin ${n.group==='core'?'':'extended'} ${selected?'selected':''}" aria-pressed="${selected}" data-origin="${id}">
        ${crest(id)}
        <span class="origin-name"><strong>${n.name.length>22?n.short:n.name}</strong><span>${n.leader.replace('Adjutant General ','Gen. ')}</span></span>
        <span class="origin-location">${icon('pin')}${sites(n.home)}</span>
        ${selected?'<span class="notch"></span>':''}
      </button>`
    }).join('')}
    </nav>
    <div class="start-line">
      <button class="start primary btn" data-do="begin">Begin campaign ${icon('arrow')}</button>
      <button class="load-title btn" data-do="load" aria-label="Load campaign">${icon('load')}Load</button>
    </div>
    <div class="seed-line">
      <label>World seed <input id="seed" aria-label="World seed" inputmode="numeric" maxlength="10" value="${u.seed}" spellcheck="false"></label>
      ${iconBtn('roll','dice','Randomize world seed')}
      <span class="rule"></span>
      ${recent?'<button class="continue" data-do="continue">Continue · Day '+pad(recent.day,3)+icon('next')+'</button>':'<button class="continue" data-do="moments">Try a moment '+icon('next')+'</button>'}
    </div>
  </div>
  <div class="title-dossier" aria-live="polite">
    <div class="title-kicker">${icon('pin')} ${sites(o.home)}<span></span> ${o.specialty}</div>
    <p>${o.tension}</p>
    <div class="dossier-foot">${icon('three-friends')} ${o.bands[0][3]+o.bands[1][3]} survivors <i></i> ${icon('flag')} 2 bands</div>
  </div>
  </section>`;
}

export const GROUPS={all:'All nations',core:'Original five',texas:'Texas',expedition:'Expeditions',alternate:'Alternate starts'};
const plain=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,' ').toLowerCase().trim();
export function nations(u){
  const search=plain(u.query);
  return FACTIONS.filter(id=>{
    const o=ORIGINS[id];
    return (!u.group||u.group==='all'||o.group===u.group)&&
      plain([o.name,o.short,o.leader,o.capital,o.tag,o.specialty,sites(o.home),o.id==='hand'?'Hand Gang':''].join(' ')).includes(search);
  });
}
export const PAGE=12;
export function storyArt(o){
  if(o.id==='eden'||o.id==='feast')return 4;
  if(['shale','crusher','ironmongers','austin','choir'].includes(o.id))return 5;
  if(['taa','carthage','lubbock','bayou','lanius','lon_star','hand','patrolmen','pecos','maws','desperados'].includes(o.id))return 2;
  if(['rose','houston','executives','baggers','cherokee','tubeheads'].includes(o.id))return 3;
  if(['alamo','enclave','cypher','lastpatrol','assassin','soviet'].includes(o.id))return 1;
  return 0;
}
