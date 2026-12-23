import {OFFICES,LEGENDS,legendIds,knownLegend,objective,TERM,RANK_DAYS,RANKS,rank,service,contactReady,appointed} from '../sim/legends.mjs';
import {ROTATION,LESSON,amends,advisorReason} from '../sim/advisors.mjs';
import {looks} from '../sim/appearances.mjs';
import {capital,bandsOf} from '../sim/world.mjs';
import {sites} from '../sim/canon_texas.mjs';
import {shell} from './panel-parts.mjs';
import {btn,esc,portrait,command,mini,choice,value} from './common.mjs';
import {icon} from './icons.mjs';

const officeOrder=['field','people','works'];
const seal={field:'target',people:'three-friends',works:'cog'};
const members=post=>legendIds.filter(id=>LEGENDS[id].post===post);
const roster=(s,id)=>s.advisors?.roster[id];
const postAt=(s,post)=>s.advisors?.posts[post];
const name=id=>esc(LEGENDS[id].name);
const order=(advisor,task,extra={})=>({type:'Advisor',advisor,task,...extra});
export function lead(s,post='field'){
  const choices=members(post);
  return postAt(s,post)?.id||choices.find(id=>roster(s,id))||choices.find(id=>contactReady(s,id))||choices[0];
}
function status(s,id){
  const r=roster(s,id);
  if(!r)return contactReady(s,id)?'Ready to join':'Radio by day '+LEGENDS[id].radio;
  if(r.terms==='broken')return 'Withdrew';
  if(r.terms==='oath')return 'Due day '+r.due;
  return appointed(s,id)?'In office':'On reserve';
}
function seats(s,selected){
  return '<div class="post-select" role="group" aria-label="Advisory posts">'+officeOrder.map(key=>{
    const occupant=postAt(s,key)?.id;
    const badge=occupant?portrait({look:occupant}):icon(seal[key]);
    const value=occupant?name(occupant):'Vacant';
    return `<button data-do="office:${key}" aria-pressed="${key===selected}">
      ${badge}<span>${OFFICES[key]}<small>${value}</small></span></button>`;
  }).join('')+'</div>';
}
function contacts(s,id,post){
  const names=members(post);
  return `<nav class="contact-list" aria-label="${OFFICES[post]} advisors">${names.map(k=>{
    const state=status(s,k);
    return `<button data-do="legend:${k}" aria-pressed="${k===id}" class="${appointed(s,k)?'serving':''}">
      ${portrait({look:k})}<span>${name(k)}<small class="${!roster(s,k)&&contactReady(s,k)?'contact-ready':''}">${esc(state)}</small></span>
      ${appointed(s,k)?icon('check'):''}</button>`;
  }).join('')}</nav>
  <div class="contact-picker">${choice('legend',names.map(k=>[k,LEGENDS[k].name+' · '+status(s,k)]),id,'Choose advisor')}</div>`;
}
function terms(s,id,r,u){
  const info=LEGENDS[id],goal=objective(s,id),due=r?.due||s.day+TERM-1;
  const task=esc(goal.label)+(goal.need>1&&r?' · '+goal.progress+'/'+goal.need:'');
  if(!r){
    if(!contactReady(s,id))return `<section class="contract"><h4>${icon('radio-tower')} Make contact</h4>
      <p>${esc(info.signal)} or wait for the radio call on day ${info.radio}.</p></section>`;
    const oath=order(id,'hire',{terms:'oath'}),paid=order(id,'hire',{terms:'paid'});
    const reason=advisorReason(s,oath);
    return `<section class="contract"><h4>Choose how to recruit ${name(id)}</h4>
      ${reason?'<p>'+esc(reason)+'</p>':`<p>Pay now or promise to <b>${task.charAt(0).toLowerCase()+task.slice(1)} by day ${due}</b>.</p>
        <small>Keep your word to earn 7 days of service. A broken promise costs ${amends(id)} caps to repair.</small>`}
      <div class="contract-row">${command(s,oath,'Make promise','check','primary')+command(s,paid,'Hire · '+info.fee+' caps','bottle-cap')}</div>
    </section>`;
  }
  if(r.terms==='broken')return `<section class="contract"><h4>Broken promise</h4>
    <p>${task}. The deadline passed on day ${due}. Pay restitution to bring ${name(id)} back.</p>
    <div class="contract-row">${command(s,order(id,'settle'),'Make amends · '+amends(id)+' caps','bottle-cap','primary')}</div></section>`;
  const active=appointed(s,id),slot=postAt(s,info.post),existing=slot.id;
  const title=active?'Relieve':existing?'Replace '+name(existing):'Appoint to '+OFFICES[info.post];
  const cmd=order(id,active?'relieve':'appoint');
  const help=slot.opens>s.day?'Post can change on day '+slot.opens+'.':active?'Keeps rank on reserve.':'This appointment lasts at least '+ROTATION+' days.';
  const state={kept:'Promise kept · 7 days credited',settled:'Restitution paid',paid:'Retainer paid'}[r.terms];
  return `<section class="contract">${r.terms==='oath'?
    `<p class="pledge-due"><b>By day ${due}</b> · ${task}</p>`:'<small>'+state+'</small>'}
    <div class="contract-row">${command(s,cmd,title,active?'back':'check',active?'':'primary')}<small>${help}</small></div>
    ${active&&rank(r)>0?lesson(s,id,r,u):''}</section>`;
}
function lesson(s,id,r,u){
  if(r.taught)return '<p class="one-lesson">Lesson given</p>';
  const peers=bandsOf(s).map(b=>[b,order(id,'teach',{bandId:b.id})]);
  const ready=peers.filter(([,c])=>!advisorReason(s,c));
  const [pupil,teach]=ready.find(([b])=>b.id===u.pupil)||ready[0]||[];
  const target=ready.length>1?choice('pupil',ready.map(([b])=>[b.id,b.name]),pupil.id,'Choose who learns'):'';
  const submit=pupil?command(s,teach,target?'Teach':'Teach '+esc(pupil.name),'book-cover','','','Teach '+pupil.name):'';
  return `<div class="one-lesson"><h4>One lesson · +${LESSON} Pride and +5 loyalty</h4>
    ${ready.length?'<div class="contract-row">'+target+submit+'</div>':
    `<p>Bring an idle band to ${esc(sites(s.factions[s.player].capital))} and resolve any pending Custom.</p>`}
  </div>`;
}
function sheet(s,id,u){
  const r=roster(s,id),info=LEGENDS[id],tier=rank(r),days=service(r);
  const earned=tier===2?days+' service days':days+' / '+RANK_DAYS[tier+1]+' days to '+RANKS[tier+1];
  return `<article class="advisor-file" aria-live="polite">
    <div class="contact-bio">
      <button class="contact-model" data-do="advisorView" aria-label="View ${name(id)} in 3D">${portrait({look:id})}<span>${icon('expand')} View 3D</span></button>
      <div><small>${esc(looks[id])}${r?' · '+RANKS[tier]:''}</small>
        <h3>${name(id)}</h3><blockquote>“${esc(info.voice)}”</blockquote></div>
    </div>
    <div class="contact-perk">
      <h4>${icon('star')} ${esc(info.perk)}<small>${appointed(s,id)?'Active':'While in office'}</small></h4>
      <p>${esc(info.description(info.values[tier]))}</p>
      ${r?'<small>'+earned+'</small>':''}
    </div>
    ${terms(s,id,r,u)}
  </article>`;
}
export function advisors(s,u){
  const id=knownLegend(u.legend)?u.legend:lead(s),{post}=LEGENDS[id];
  const total=officeOrder.filter(k=>postAt(s,k)?.id).length;
  return shell('Legendary advisors',total+' of 3 posts filled','star',
    seats(s,post)+`<div class="advisor-desk">${contacts(s,id,post)}${sheet(s,id,u)}</div>`,
    'advisor-panel',mini('caps',value(capital(s)?.stock.caps||0,'caps'),'Caps in the capital')+btn('advisorHelp','Rules','help','advisor-help'));
}
export function advisorHelp(){
  return shell('How advisors work','13 guest characters','star',`<div class="advisor-notes">
    <h3>Make contact</h3><p>Pick a portrait to see who’s listening. Each traveler responds to a deed. Wait long enough and they’ll radio you on their own.</p>
    <h3>Agree on terms</h3><p>Spend caps or promise to help within ${TERM} days. A promise starts now, even if the recruit stays on reserve. Keep it for seven extra days of service credit. Miss it and the advisor leaves until you make amends.</p>
    <h3>Give them a post</h3><p>Choose one person for each of Field, People and Works. Their skill applies to your society only while they serve. After ${ROTATION} days, you can replace them without losing their experience.</p>
    <h3>Pass on a skill</h3><p>At ${RANK_DAYS[1]} days of service, a Veteran gains a stronger skill and can teach one band in the capital, once. At ${RANK_DAYS[2]}, the skill reaches Legend rank.</p>
    <small>These optional travelers have original stories. Your nation leader and band leaders keep their roles. Choosing an outfit only changes a band’s appearance.</small>
  </div>`,'small-panel');
}
