import {ORIGINS,FACTIONS,sites} from '../sim/canon_texas.mjs';
import {btn,iconBtn,esc} from './common.mjs';
import {icon,crest} from './icons.mjs';
import {counter,fasteners,grille} from './mechanism.mjs';

export function titleScreen(u,recent){
  const o=ORIGINS[u.origin];
  const short={rose:'Rose',mohawk:'Gunner',oracle:'Mystic',halo:'Halo',scout:'Scout',
    t51:'T-51',patrol:'Patrol',foundry:'Foundry',recon:'Recon',flint:'Lens',ribbon:'Scarf',marshal:'Marshal',
    ranger:'Ranger',witch:'Witch',duelist:'Duelist',warden:'Warden'};
  const label=u.outfit?short[u.outfit.look]+' · '+(u.outfit.ink?'Ink':'Metal'):'3D models';
  const leader=o.leader.replace('Adjutant General ','Gen. ');
  const index=FACTIONS.indexOf(u.origin)+1;
  const key=(id,name,cls='',aria='')=>`<button class="plate-key ${cls}" data-do="${id}" aria-label="${aria||name}">
    <span class="plunger" aria-hidden="true"></span>
    <span class="stencil" data-legend="${name}">${name}</span>
    <span class="studs" aria-hidden="true"></span></button>`;
  return `<section class="title-screen casing" aria-label="Campaign setup">
  ${fasteners()}
  <div class="tube-deck">
    <div class="tube-frame">
      <div class="tube-glass">
        <div class="hero-paint"></div><div class="hero-fade"></div><div class="embers"></div>
        <header class="wordmark">
      <h1><span>AFTERWORLD</span><small><i></i>${icon('star')}<em>×</em> OWB TEXAS ${icon('star')}<i></i></small></h1>
        </header>
      </div>
    </div>
    <div class="utility">
      <span class="seed-plate"><small>World seed</small>${counter(u.seed,4)}</span>
      ${grille()}
      ${btn('outfits',label,'three-friends','tiny browse-models'+(u.outfit?' outfitted':''),u.outfit?'First band in a new campaign · Change model':'Browse 3D models')}${iconBtn('settings','settings','Settings')}
    </div>
  </div>
  <div class="instrument-column">
    <div class="origin-pane">
    <div class="title-dossier" aria-live="polite">
      <button type="button" data-do="nations" id="select-origin" class="nation-switch" aria-label="Change nation · ${esc(o.name)} · ${FACTIONS.length} playable nations">
        <span class="selector-line"><span>Nation <span class="station-number">${String(index).padStart(2,'0')}</span></span><span class="browse">${FACTIONS.length} nations ${icon('next')}</span></span>
        <span class="operator-line">${crest(u.origin)}
        <span class="name-block">
          <strong class="${o.name.length>21?'long-name':''}">${esc(o.name)}</strong>
          <span class="start-post">${esc(leader)}<i></i>${esc(sites(o.home))}</span>
        </span>
        </span>
      </button>
      <p>${esc(o.tension)}</p>
    </div>
    <div class="console-keys${recent?' saved':''}">
      ${recent?key('continue','Continue · Day '+recent.day,'continue'):''}
      ${key('begin','Begin campaign','start')}
      ${key('load','Load game','load-title','Load campaign')}
      ${key('learn',recent?'Tutorial':'Learn to play','sample learn')}
      ${key('moments',recent?'Moments':'Try a moment','sample')}
    </div>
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
