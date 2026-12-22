import {ORIGINS,FACTIONS,sites} from '../sim/canon_texas.mjs';
import {btn,iconBtn,esc,hint} from './common.mjs';
import {icon,crest} from './icons.mjs';

export function titleScreen(u,recent){
  const o=ORIGINS[u.origin],base=FACTIONS.slice(0,6);
  const short={rose:'Rose',mohawk:'Gunner',oracle:'Mystic',halo:'Halo',scout:'Scout'};
  const label=u.outfit?short[u.outfit.look]+' · '+(u.outfit.ink?'Ink':'Metal'):'3D models';
  if(!base.includes(u.origin))base[base.length-1]=u.origin;
  const leader=o.leader.replace('Adjutant General ','Gen. ');
  return `<section class="title-screen" aria-label="Campaign setup">
  <div class="hero-paint"></div><div class="hero-fade"></div><div class="embers"></div>
  <div class="utility">${btn('outfits',label,'three-friends','tiny browse-models'+(u.outfit?' outfitted':''),u.outfit?'First band in a new campaign · Change model':'Browse 3D models')}${iconBtn('audio',u.muted?'mute':'sound',u.muted?'Enable sound':'Mute sound')}${iconBtn('help','help','Field manual')}${iconBtn('settings','settings','Settings')}</div>
  <div class="origin-pane">
    <header class="wordmark">
      <h1><span>AFTERWORLD</span><small><i></i>${icon('star')}<em>×</em> OWB TEXAS ${icon('star')}<i></i></small></h1>
    </header>
    <div class="title-dossier" aria-live="polite">
      <h2 class="${o.name.length>21?'long-name':''}">${esc(o.name)}</h2>
      <div class="start-post">${esc(leader)}<i></i>${esc(sites(o.home))}</div>
      <p>${esc(o.tension)}</p>
    </div>
    <nav class="origin-list" aria-label="Choose a starting nation">
      ${base.map(id=>{
        const n=ORIGINS[id];
        return `<button class="origin" aria-pressed="${u.origin===id}" data-origin="${id}"
          aria-label="${esc(n.name)}" ${hint(n.name+' · '+sites(n.home)+'\n'+n.specialty+' · '+(n.bands[0][3]+n.bands[1][3])+' survivors')}>
          ${crest(id)}
        </button>`
      }).join('')}
      <button data-do="nations" class="browse" aria-label="Browse all ${FACTIONS.length} nations">All ${FACTIONS.length} nations ${icon('next')}</button>
    </nav>
    <div class="start-line">
      <button class="start primary btn" data-do="begin">Begin campaign ${icon('arrow')}</button>
      <button class="load-title btn" data-do="load" aria-label="Load campaign">${icon('load')}Load</button>
    </div>
    <div class="seed-line">
      <label>Seed <input id="seed" aria-label="World seed" inputmode="numeric" maxlength="10" value="${u.seed}" spellcheck="false"></label>
      ${iconBtn('roll','dice','Randomize world seed')}
      ${recent?'<button class="continue" data-do="continue">Continue · Day '+recent.day+icon('next')+'</button>':'<button class="continue" data-do="moments">Try a moment '+icon('next')+'</button>'}
    </div>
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
