import {ORIGINS,FACTIONS,sites} from '../sim/canon_texas.mjs';
import {btn,iconBtn,hint,pad,esc} from './common.mjs';
import {icon,crest} from './icons.mjs';

export function titleScreen(u,recent){
  const o=ORIGINS[u.origin];
  return `<section class="title-screen" aria-label="Campaign setup">
  <div class="hero-paint"></div><div class="hero-fade"></div><div class="embers"></div>
  <div class="utility">${iconBtn('audio',u.muted?'mute':'sound',u.muted?'Enable sound':'Mute sound')}${iconBtn('help','help','Field manual')}${iconBtn('settings','settings','Settings')}</div>
  <div class="origin-pane">
    <header class="wordmark">
      <h1><span>AFTERWORLD</span><small><i></i>${icon('star')}<em>×</em> OWB TEXAS ${icon('star')}<i></i></small></h1>
    </header>
    <div class="choose"><span>Choose your origin</span><i></i><span>${pad(FACTIONS.indexOf(u.origin)+1)} / 05</span></div>
    <nav class="origin-list" aria-label="Playable origins">
     ${FACTIONS.map(id=>{
      const n=ORIGINS[id],selected=u.origin===id;
      return `<button class="origin ${selected?'selected':''}" aria-pressed="${selected}" data-origin="${id}">
        ${crest(id)}
        <span class="origin-name"><strong>${n.name}</strong><span>${n.leader}</span></span>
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
      ${recent?'<button class="continue" data-do="continue">Continue · Day '+pad(recent.day,3)+icon('next')+'</button>':'<span>Single player</span>'}
    </div>
  </div>
  <div class="title-dossier" aria-live="polite">
    <div class="title-kicker">${icon('pin')} ${sites(o.home)}<span></span> ${o.specialty}</div>
    <p>${o.tension}</p>
    <div class="dossier-foot">${icon('three-friends')} ${o.bands[0][3]+o.bands[1][3]} survivors <i></i> ${icon('flag')} 2 bands</div>
  </div>
  </section>`;
}
