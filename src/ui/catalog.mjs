import {counter} from './mechanism.mjs';
import {nations,PAGE,GROUPS,morning} from './title.mjs';
import {ORIGINS,FACTIONS,sites} from '../sim/canon_texas.mjs';
import {newGame} from '../sim/state.mjs';
import {bandsOf} from '../sim/world.mjs';
import {reports} from './reports.mjs';
import {shell,tabs} from './panel-parts.mjs';
import {icon,crest} from './icons.mjs';
import {esc,pad,art,sub,choice,btn,iconBtn} from './common.mjs';

// Keep the browser's address bar and the game's pager out of the
// roster. Always use even pages where two columns are visible.
export function capacity(width,height){
  const columns=width>=536?2:1;
  const room=height*(width<=985?.95:1)-(height<440?151:212);
  return Math.min(PAGE,Math.max(2,Math.floor(room/(height<440?59:62)))*columns);
}
export function resizeIndex(u,width,height){
  if(!u.browse)return false;
  const slots=capacity(width,height);
  if(slots===u.slots)return false;
  const {matches,id}=nationPage(u);
  u.slots=slots;
  u.page=Math.floor(Math.max(0,matches.indexOf(id))/slots);
  u.preview=id||'';
  return true;
}

export function nationPage(u){
  const matches=nations(u),size=u.browse&&u.slots||PAGE;
  const page=Math.max(0,Math.min(u.page||0,Math.ceil(matches.length/size)-1));
  const rows=matches.slice(page*size,page*size+size);
  const id=rows.includes(u.preview)?u.preview:rows[0],o=ORIGINS[id];
  return {matches,page,rows,id,o,size};
}

// Arrow keys follow the visible two-column bank. Jumping between banks
// should keep the same position, truncated on the shorter final page.
export function stepNation(u,key,columns){
  const {matches,id,size}=nationPage(u);
  if(!id)return '';
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns,
    PageUp:-size,PageDown:size,Home:-matches.length,End:matches.length}[key];
  if(!Number.isInteger(delta))return '';
  const i=Math.min(matches.length-1,Math.max(0,matches.indexOf(id)+delta));
  u.page=Math.floor(i/size);u.preview=matches[i];
  return u.preview;
}

// The player can inspect both founding bands without starting a campaign.
// This short-lived scenario never becomes the game or its save.
export function muster(u,id=nationPage(u).id){
  const bands=bandsOf(newGame(u.seed,id));
  if(u.outfit)Object.assign(bands[0],u.outfit);
  return bands;
}

function bandReview(u,id,o){
  const bands=muster(u,id),b=bands[u.recruit];
  return `<div class="dossier-glass muster-studio">
    <div class="muster-title">
      <button class="visual-mode" data-do="muster:close">${icon('back')} Back</button>
      <h3>${esc(o.name)}</h3>
    </div>
    <div class="muster-tabs" role="group" aria-label="Starting bands">
      ${bands.map((item,i)=>`<button data-do="muster:${i}" aria-pressed="${i===u.recruit}">${esc(item.name)}</button>`).join('')}
    </div>
    <div class="figure-stage"></div>
    <div class="muster-caption">
      <span>${esc(b.prominentLeader.name)} · ${b.pop} survivors</span>
      <span>${b.coreNorms.map(esc).join(' · ')}</span>
    </div>
    <div class="maneuvers">
      <div class="preview-bar" role="group" aria-label="Movement">
        <button data-do="turn:watch" aria-pressed="true">Watch</button>
        <button data-do="turn:march" aria-pressed="false">March</button>
        <button data-do="turn:motion">Play</button>
        ${iconBtn('turn:step','skip','Advance animation one frame')}
      </div>
      <div class="angle-bar" role="group" aria-label="Camera">
        ${iconBtn('turn:left','prev','Turn left')}
        ${btn('turn:whole','Both','','tiny')}${btn('turn:kit','Kit','','tiny')}${btn('turn:head','Head','','tiny')}
        ${iconBtn('turn:right','next','Turn right')}
      </div>
    </div>
  </div>`;
}

function index(u){
  const group=u.group||'all',{matches,page,rows,id,size}=nationPage(u);
  const list=rows.map(key=>{
    const item=ORIGINS[key];
    return `<button class="nation-option" style="--signal:${item.color}" data-preview="${key}" aria-pressed="${id===key}">
      <span class="enamel-mark">${crest(key)}</span>
      <span class="tuner-label"><strong>${esc(item.name)}</strong><small>${esc(item.leader.replace('Adjutant General ','Gen. '))}</small></span>
      </button>`;
  }).join('');
  return `<div class="catalog-filters">
      ${tabs(Object.entries(GROUPS),group,'group')}
      ${choice('group',Object.entries(GROUPS),group,'Nation group')}
      <input type="search" id="nation-search" placeholder="Search nations or leaders" aria-label="Search nations or leaders" maxlength="60" value="${esc(u.query)}">
    </div>
    <div class="nation-index">
      <div class="nation-grid">${list||'<p>No matches. Try a shorter name or choose All nations.</p>'}</div>
      <div class="catalog-pages" ${matches.length>size?'':'hidden'}>${btn('newer','Previous','prev','tiny','',page===0?'First page':'')}
      <span>${matches.length?(page*size+1)+'–'+(page*size+rows.length)+' of '+matches.length:'0 results'}</span>
      ${btn('older','Next','next','tiny','',matches.length<=(page+1)*size?'Last page':'')}</div>
    </div>`;
}
function signal(id){
  const o=ORIGINS[id];
  return `<div class="radio-mark" data-ensign="${id}" role="img" aria-label="${esc(o.name)} · campaign flag"></div>`;
}
function frequencies(id){
  const number=FACTIONS.indexOf(id)+1, n=FACTIONS.length;
  return `<div class="frequency">
    <div class="station"><span aria-hidden="true">${counter(number,2)}<b>/</b>${counter(n,2)}</span></div>
    <button data-do="tune:prev" aria-label="Previous nation">${icon('prev')}</button>
    <div id="dial" class="tuning-dial" role="slider" tabindex="0" aria-label="Nation"
      aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${number}"
      aria-valuetext="${esc(ORIGINS[id].name)}, ${number} of ${n}" data-portrait="scale">
      <span aria-hidden="true" data-portrait="drum" style="--turn:${(number-1)/n}turn"></span>
    </div>
    <button data-do="tune:next" aria-label="Next nation">${icon('next')}</button>
  </div>`;
}

function presentation(u,id,o){
  const site=sites(o.home);
  return `<div class="dossier-glass broadcast">
    ${morning(id,u.outfit)}
    ${signal(id)}
    <div class="nation-info" role="status" aria-atomic="true">
      <span class="call-sign">${esc(o.specialty)}</span>
      <h3 class="${o.name.length>19?'long-name':''}" data-legend="${esc(o.name)}">${esc(o.name)}</h3>
      <p class="leader">${esc(o.leader)} <i></i> ${esc(o.route?'Near '+site:site)}</p>
      <p class="charge">${esc(o.tension)}</p>
    </div>
  </div>`;
}

export function catalog(s,u){
  if(u.browse)return shell('All nations','','flag',index(u),'catalog show-list',
    `<button data-do="nationList" class="back-to-list">${icon('back')} Back</button>`);
  const {id,o}=nationPage(u);
  const tools=u.muster?'':`<button type="button" class="visual-mode" data-do="muster:open" aria-label="Inspect both starting bands in 3D">${icon('cube')} View 3D</button>`;
  return shell('Choose a nation','','flag',`
    <div class="nation-preview" style="--signal:${o.color}">
      ${u.muster?bandReview(u,id,o):presentation(u,id,o)}
      <div class="issue-orders">
        <button data-do="nationList" class="plate-key show-index">${icon('list')}<span class="stencil" data-legend="Browse">Browse</span></button>
        ${frequencies(id)}
        <button type="button" data-do="select:${id}" class="plate-key choose-here" aria-label="Choose ${esc(o.name)}">
          <span class="plunger" aria-hidden="true"></span>
          <span class="stencil confirmation" data-legend="Choose nation">Choose <span>nation</span></span>
        </button>
      </div>
    </div>`,'catalog receiver'+(u.muster?' inspecting':''),tools);
}

// Archive search is a separate mode. Exiting it always gives the dial
// all 39 positions, including after a query returned no matches.
export function tuneTo(u,id){
  if(!FACTIONS.includes(id))return;
  u.preview=id;u.browse=false;u.group='all';u.query='';
  u.page=Math.floor(FACTIONS.indexOf(id)/PAGE);
}
export function browseNations(u){
  if(u.browse)tuneTo(u,u.returnStation);
  else{
    u.returnStation=nationPage(u).id;
    u.slots=PAGE;u.browse=true;u.muster=false;u.recruit=0;
  }
}
export function filterNations(s,u,modal,query){
  u.query=query;u.page=0;u.preview='';
  // Keep the real input for composition and virtual keyboards.
  const template=document.createElement('template');
  template.innerHTML=index(u);
  modal.querySelector('.nation-index').replaceWith(template.content.querySelector('.nation-index'));
}

export function archive(s,u){
  const list=reports(s);
  const page=list.find(x=>x.title===u.file)||list.find(x=>x.site===u.region)||list[0];
  const i=list.indexOf(page);
  return shell('Texas field archive',list.length+' reports','book-cover',`
    <div class="archive-flex">
    <div class="archive-nav">${choice('file',list.map(x=>[x.title,x.title]),page.title,'Field report')}
      <p>${s?'Survey Texas to uncover more reports. The map marks the place of contact, which can be far from a group’s home.':'Read the background of each society and the sites your bands can discover.'}</p>
      ${sub('Wiki reference')}<p>${esc(page.article)}</p><small>Old World Blues Wiki<br>Revision ${page.revision}<br>CC BY-SA 4.0</small>
    </div>
    <div class="archive-report">${art(page.art,'report-art')}<h3>${esc(page.title)}</h3><p>${esc(page.first)}</p><p>${esc(page.second)}</p></div></div>
    <div class="bottom-row">${btn('filePrev','Previous','prev','','',i===0?'First field report':'')}<span class="kicker">${pad(i+1)} / ${pad(list.length)}</span>${btn('fileNext','Next','next','','',i+1===list.length?'Last field report':'')}</div>`,'archive');
}

// Index and picture modes are distinct. Keep the real dial mounted while
// tuning so keyboard focus, pointer capture and the detents stay together.
export function tunePicture(modal,u,amount){
  if(u.browse)return false;
  const n=FACTIONS.length;
  const id=FACTIONS[(FACTIONS.indexOf(u.preview)+amount%n+n)%n];
  const dial=modal.querySelector('#dial');
  if(!dial||!id)return false;
  tuneTo(u,id);
  const template=document.createElement('template');
  template.innerHTML=catalog(null,u);
  const to=sel=>template.content.querySelector(sel);
  const from=sel=>modal.querySelector(sel);
  if(u.muster){
    for(const sel of ['.muster-title h3','.muster-caption'])from(sel).replaceWith(to(sel));
    for(const button of modal.querySelectorAll('.muster-tabs button')){
      const target=to('[data-do="'+button.dataset.do+'"]');
      button.textContent=target.textContent;
      button.setAttribute('aria-pressed',target.getAttribute('aria-pressed'));
    }
    if(!amount)return true;
  }else{
    for(const sel of ['.company','.radio-mark'])from(sel).replaceWith(to(sel));
    from('.nation-info').innerHTML=to('.nation-info').innerHTML;
  }
  for(const sel of ['.station','.choose-here'])from(sel).replaceWith(to(sel));
  from('.nation-preview').style.setProperty('--signal',ORIGINS[id].color);
  for(const attr of ['aria-valuenow','aria-valuetext'])dial.setAttribute(attr,to('#dial').getAttribute(attr));
  const knob=dial.firstElementChild;
  const rotation=parseFloat(knob.style.getPropertyValue('--turn'));
  knob.style.setProperty('--turn',rotation+amount/n+'turn');
  return true;
}
