import {bandsOf,capital} from '../sim/world.mjs';
import {fmt} from '../sim/constants.mjs';
import {LEGENDS,service,bonus} from '../sim/legends.mjs';
import {read} from './storage.mjs';
import {btn,portrait,esc,mini} from './common.mjs';
import {icon,crest} from './icons.mjs';

const stepButton=(action,label,ico='',style='primary')=>btn('learn:'+action,label,ico,style);
const nextDay=()=>stepButton('day','Next day','skip');
const chapter=['Survey','Needs','People','Ideas','Council','Your turn'];
function faces(bands){
  return '<div class="practice-crews">'+bands.map(b=>
    `<div>${portrait(b)}<strong>${esc(b.name.replace(/^Eden /,''))}</strong><small>${b.pop} people</small></div>`
  ).join('')+'</div>';
}
function reading(b){
  return `<div class="practice-reading">
    <span><b>${b.gear.fuel}</b> fuel</span>
    <span><b>${fmt(b.pride)}</b> Pride</span>
    <span><b>${fmt(b.motivation)}</b> motivation</span>
  </div>`;
}
function mara(){
  return `<div class="practice-contact">${portrait({look:'scout'})}
    <div><h3>${LEGENDS.scout.name}</h3><small>Field advisor</small></div></div>`;
}
function practiceVote(s){
  return s.crisis.choices.map((c,i)=>`<button class="practice-vote" data-do="learn:${i?'farms':'records'}">
    <strong>${esc(c.label)} ${icon('next')}</strong>
    <small>${i?esc(c.detail):'Future projects take 2 fewer days. +8 scrap, +10 caps.'}</small></button>`).join('');
}
function needButtons(l,b){
  return ['nutrition','shelter','hydration'].map(k=>`<button class="practice-need" data-do="learn:${k}">
    <span>${k==='nutrition'?'Food':k==='shelter'?'Shelter':'Water'}</span>
    <strong>${fmt(l.initial[k])} ${icon('arrow')} ${fmt(b.needs[k])}</strong></button>`).join('');
}
function lessonContent(s,l){
  const bands=bandsOf(s),[watch,medical]=bands,stock=capital(s).stock;
  const recruit=s.advisors?.roster.scout,idea=s.factions.eden.ideas.find(x=>x.id==='irrigation');
  switch(l.step){
    case 'junction':return [0,'Start with two bands',
      `You lead Eden. Keep your people alive and unite Texas. Bands travel and work together. Leave the medics home in Junction and tap Brady on the map to send the Watch.`,
      faces(bands),stepButton('send','Send the Watch to Brady','arrow'),
      'Practice only. Your campaign save stays safe.'];
    case 'enroute':return [0,'Orders take time',
      `The bikes just used 1 of your ${l.fuel} fuel. The trip takes two days. You can plan as long as you like while paused. Advance one day now.`,
      reading(watch),nextDay(),'Next day advances once. Play runs the clock.'];
    case 'arrive':return [0,'One day to Brady',
      'A band on the road has to eat, drink and sleep. Finding safe shelter is harder away from home. Watch what changes when they arrive.',
      reading(watch),nextDay()];
    case 'needs':return [1,'What fell the most?',
      'The Watch made it. Seven needs affect each band’s motivation. Compare the readings before and after travel. Pick the one that fell.',
      '',needButtons(l,watch),l.hint?'Food and water rose. Look at where they slept.':'Motivation affects work and combat. Check the trend before a long trip.'];
    case 'contact':return [2,'A voice on the radio',
      `Shelter fell from ${fmt(l.initial.shelter)} to ${fmt(watch.needs.shelter)}. The survey earned Pride and a call from a scout. Mara will join if you pay or promise to survey another place by day ${s.day+13}.`,
      mara(),stepButton('oath','Promise to scout','check')+stepButton('paid','Pay 10 caps','bottle-cap',''),
      `You have ${fmt(stock.caps)} caps. Keeping a promise also earns 7 days of service.`];
    case 'seat':return [2,'Give Mara a job',
      'Recruiting puts Mara on reserve. Appoint her to Field and the first band to reach each new place earns 5 extra Pride. At 100 Pride, choose one of three Customs.',
      mara(),stepButton('appoint','Appoint to Field','star'),
      'Find her later under Manage → Advisors. A post can change hands after 3 days.'];
    case 'next':return [2,'A second survey',
      `Tap Ballinger on the map. The route crosses the Colorado River. ${recruit.terms==='oath'?'Reaching Ballinger will keep your promise to Mara.':'The Watch will benefit from Mara’s trail marks.'}`,
      reading(watch),stepButton('send','Send the Watch to Ballinger','arrow'),
      'On the full map, select a band and tap a nearby marker to explore.'];
    case 'crossing':return [3,'Follow the river',
      'An Idea is a project you can research. What your people discover shapes which projects they can try. The Watch is looking for a river crossing.',
      reading(watch),nextDay()];
    case 'river':return [3,'One day to Ballinger',
      `The Watch is carrying ${watch.gear.fuel} fuel. Find a crossing and your people might learn how to put river water to work.`,
      reading(watch),nextDay(),'New discoveries appear under Manage → Ideas.'];
    case 'idea':return [3,'A new Idea',
      `The Watch mapped the river. ${esc(idea.name)} is now available. It gives river towns 2 extra rations and 3 extra water each day once research finishes.`,
      `<div class="practice-reading"><span>${mini('scrap',fmt(idea.cost.scrap))} scrap</span><span>${mini('caps',fmt(idea.cost.caps))} caps</span><span>${idea.cost.days} days</span></div>`,
      stepButton('research','Start research','light-bulb'),
      `Junction holds ${fmt(stock.scrap)} scrap and ${fmt(stock.caps)} caps.`];
    case 'credit':return [3,recruit.terms==='kept'?'You kept your word':'The Watch made it',
      `Mara now has ${service(recruit)} days of service. ${recruit.terms==='kept'?'Seven came from keeping your promise. One more day makes her a Veteran.':'At 10 days she becomes a Veteran and can teach a band in the capital.'} The Watch gained Pride for the survey.`,
      reading(watch),nextDay()];
    case 'lesson':return [3,'Pass it on',
      `Mara is a Veteran. Her surveys now add ${bonus(s,'scout')} Pride. She can teach one band in Junction. The medics are on watch with ${fmt(medical.pride)} Pride. A lesson adds 25 Pride and 5 loyalty.`,
      mara(),stepButton('teach','Teach the Field Medics','book-cover'),
      'Each advisor gets one lesson. You choose who benefits.'];
    case 'council':return [4,'Listen to the people',
      `The medics have ${fmt(medical.pride)} Pride. Back home, Eden’s farmers and researchers both need workers. When a crisis comes up, the clock stops for your decision.`,
      faces(bands),nextDay()];
    case 'crisis':return [4,esc(s.crisis.title),esc(s.crisis.canonContext),'',practiceVote(s)];
    case 'finish':return [5,l.choice?'The farms come first':'The records are safe',
      (l.choice?'Your towns produce more food.':'Your next research projects will finish sooner.')+
      ' Keep playing to learn the main controls with Eden. Your long-term goal is to unite three trade nodes and keep motivation at 60 for 30 days without paying tribute.',
      reading(watch),stepButton('keep','Keep playing','arrow')+stepButton('exit','Title screen','back',''),
      `${read('practice')?'Keep playing replaces your prior practice save.':'Keep playing creates a separate practice save.'} Return through Load → Practice.`];
    default:throw Error('Unknown first-week step');
  }
}
export function primer(s,u){
  const l=u.lesson,[index,title,copy,details,actions,foot]=lessonContent(s,l);
  return `<aside class="first-week" data-step="${l.step}" aria-label="Learn to play">
    <header>${crest('eden')}<strong>Eden tutorial</strong><span>Day ${s.day}</span>
      <button data-do="learn:exit" aria-label="Exit lesson" title="Exit lesson">${icon('close')}</button></header>
    <div class="practice-track" aria-hidden="true">${chapter.map((_,i)=>'<i class="'+(i<=index?'passed':'')+'"></i>').join('')}</div>
    <article aria-live="polite">
      <small class="practice-index">${index+1} / ${chapter.length} &nbsp; ${chapter[index]}</small>
      <h2 tabindex="-1">${title}</h2>
      <p>${copy}</p>${details}
      <div class="practice-choices">${actions}</div>
      ${foot?'<small class="practice-foot">'+esc(foot)+'</small>':''}
    </article>
  </aside>`;
}
