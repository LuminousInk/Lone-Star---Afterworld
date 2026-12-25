import {ORIGINS,FACTIONS,sites} from '../sim/canon_texas.mjs';
import {btn,iconBtn,esc} from './common.mjs';
import {icon,crest} from './icons.mjs';
import {counter,fasteners,grille} from './mechanism.mjs';

// The camera follows the front file. Picking a guest changes the first
// band only, even in a formation led by the second crew.
export const frontTwo=new Set('houston ironmongers assassin pecos carthage pursuant tubeheads lastpatrol patrolmen desperados baggers hand painted territories enclave'.split(' '));
export function company(id,outfit){
  const far='far-'+id;
  const one=frontTwo.has(id)?far:id,two=frontTwo.has(id)?id:far;
  const first=outfit?'look-'+outfit.look:one;
  return frontTwo.has(id)?[first,two]:[two,first];
}
// A few windblown cinders. Positions depend only on the illustration,
// never on simulation randomness or the player’s save.
function ash(){
  let pieces='';
  for(let i=0;i<24;i++){
    const scale=i%6===1?1.75:i%3===1?1.2:.83;
    pieces+=`<i style="left:${(i*79+7)%113-16}%;bottom:${(i*29+5)%66}%;--rise:${20+(i*36)%50}cqh;--gust:${7+(i*11)%22}cqw;--fleck:${scale}px;animation-duration:${5.4+(i*4.811)%6}s;animation-delay:-${(i*.81+1.9)%9}s"></i>`;
  }
  return `<span class="embers" aria-hidden="true">${pieces}</span>`;
}
const embers=ash();
export function morning(id,outfit){
  const [far,near]=company(id,outfit);
  return `<span class="horizon" aria-hidden="true"></span>
    <span class="daybreak" aria-hidden="true"></span>
    <span class="company" aria-hidden="true" data-company="${id}">
      <span class="outrider" data-portrait="${far}"></span>
      <span class="standard-bearer" data-portrait="${near}"></span>
    </span>
    <span class="blowback" aria-hidden="true"></span>${embers}`;
}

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
        ${morning(u.origin,u.outfit)}
        <header class="wordmark">
      <h1><span>AFTERWORLD</span><small><i></i>${icon('star')}<em>×</em> OWB TEXAS ${icon('star')}<i></i></small></h1>
        </header>
        <label class="screen-control" aria-hidden="true" for="select-origin"></label>
      </div>
    </div>
    <div class="utility">
      <span class="seed-plate"><small>World seed</small>${counter(u.seed,4)}</span>
      ${grille()}
      <button data-do="radio" type="button" class="btn air-button" aria-label="Texas Radio · T">${icon('receiver')}<span>Radio</span></button>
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
      ${key('learn',recent?'Tutorial':'Play tutorial','sample learn')}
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
