import {nations,PAGE,GROUPS,storyArt} from './title.mjs';
import {ORIGINS,FACTIONS,sites} from '../sim/canon_texas.mjs';
import {reports} from './reports.mjs';
import {shell,tabs,line} from './panel-parts.mjs';
import {icon,crest} from './icons.mjs';
import {esc,pad,art,sub,choice,btn} from './common.mjs';

export function catalog(s,u){
  const group=u.group||'all',matches=nations(u);
  const page=Math.max(0,Math.min(u.page,Math.ceil(matches.length/PAGE)-1));
  const rows=matches.slice(page*PAGE,page*PAGE+PAGE);
  const id=rows.includes(u.preview)?u.preview:rows[0],o=ORIGINS[id];
  const list=rows.map(key=>{
    const item=ORIGINS[key];
    return `<button class="nation-option" data-preview="${key}" aria-pressed="${id===key}">
      ${crest(key)}<span><strong>${esc(item.name)}</strong><small>${esc(item.leader)}</small></span>
      </button>`;
  }).join('');
  return shell('Choose a nation',FACTIONS.length+' campaigns','flag',`
    <div class="catalog-filters">
      ${tabs(Object.entries(GROUPS),group,'group')}
      ${choice('group',Object.entries(GROUPS),group,'Nation group')}
      <input type="search" id="nation-search" placeholder="Search nations or leaders" aria-label="Search nations or leaders" maxlength="60" value="${esc(u.query)}">
    </div>
    <div class="nation-columns"><div class="nation-index">
      <div class="nation-grid">${list||'<p>No matches. Try a shorter name or choose All nations.</p>'}</div>
      <div class="catalog-pages" ${matches.length>PAGE?'':'hidden'}>${btn('newer','Previous','prev','tiny','',page===0?'First page':'')}
      <span>${matches.length?(page*PAGE+1)+'–'+(page*PAGE+rows.length)+' of '+matches.length:'0 results'}</span>
      ${btn('older','Next','next','tiny','',matches.length<=(page+1)*PAGE?'Last page':'')}</div>
    </div>
    ${o?`<div class="nation-preview">
      <button class="back-to-list" data-do="nationList">${icon('next')} Browse nations</button>
      ${art(storyArt(o),'roster-art')}
      <div class="nation-info">
        <span class="kicker">${o.tag} &nbsp; / &nbsp; ${GROUPS[o.group]}</span><h3>${esc(o.name)}</h3>
        <p class="leader">${esc(o.leader)}</p>
        ${line('Canon seat',esc(o.capital))}${line(o.route?'Texas entry':'Map region',esc(sites(o.home)))}
        <p>${esc(o.tension)}</p>
        <small>${esc(o.bands[0][0])} &nbsp; · &nbsp; ${esc(o.bands[1][0])}</small>
      </div>
      ${btn('select:'+id,'Choose '+esc(o.short),'arrow','primary full')}
    </div>`:'<div class="nation-preview blank">'+icon('map')+'</div>'}
    </div>`,'catalog');
}

// On a phone the index and the dossier form one column. A selection
// should reveal the nation and its confirmation even on the final page.
export function revealNation(modal,list=false){
  if(!matchMedia('(max-width:985px)').matches)return;
  const frame=modal.querySelector('.catalog');
  if(!frame)return;
  const section=frame.querySelector(list?'.catalog-filters':'.nation-preview');
  if(!section)return;
  if(list)frame.scrollTop=0;
  else{
    frame.scrollTop+=section.getBoundingClientRect().top-frame.querySelector('.panel-head').getBoundingClientRect().bottom-5;
    section.querySelector('[data-do^="select:"]')?.focus({preventScroll:true});
  }
}
export function filterNations(s,u,modal,query){
  u.query=query;u.page=0;u.preview='';
  // Keep the real input in place so virtual keyboards and composition
  // do not reset with each keystroke.
  const template=document.createElement('template');
  template.innerHTML=catalog(s,u);
  modal.querySelector('.nation-columns').replaceWith(template.content.querySelector('.nation-columns'));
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
