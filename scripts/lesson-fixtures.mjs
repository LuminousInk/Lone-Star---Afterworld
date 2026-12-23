// All real opening moves and both Eden branches, with no WebGL time cost.
// The independent clean-file test plays through the actual 3D controls.
import {sprite} from '../src/ui/icons.mjs';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf,free} from '../src/sim/world.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {firstWeek,practice} from '../src/ui/exercise.mjs';
import {primer} from '../src/ui/primer.mjs';
import {guideStart,guideOrder,guideTick,guideVisited} from '../src/ui/guide.mjs';
import {hud,fieldGuide} from '../src/ui/hud.mjs';

const cards=new Map(),main=document.getElementById('main');
document.body.classList.add('playing');
document.body.insertAdjacentHTML('afterbegin',sprite());
for(const contract of ['oath','paid']){
  const {state:s,lesson}=firstWeek();
  const capture=()=>cards.set('eden-'+contract+'-'+lesson.step,primer(s,{lesson}));
  for(const key of ['send','day','day','shelter',contract,'appoint','send','day','day','research','day',
    ...(contract==='oath'?['teach']:[]),'day',contract==='oath'?'records':'farms']){
    capture();
    const r=practice(s,lesson,key);
    if(!r.ok)throw Error(key+' '+r.reason);
  }
  capture();
}
let frame='';
for(const id of FACTIONS){
  const s=newGame(2077,id),b=bandsOf(s)[0],u={origin:id,band:b.id,region:b.regionId,pace:1,speed:0};
  u.guide=guideStart(s,b.id);
  const card=()=>cards.set(id+'-'+u.guide.page,fieldGuide(s,u));
  card();
  const cmd={type:'Move',bandId:b.id,targetRegionId:u.guide.target};
  if(!issue(s,cmd).ok)throw Error(id);
  guideOrder(s,u.guide,cmd);card();
  while(!free(b)){
    if(s.crisis)issue(s,{type:'CrisisChoice',choice:0});
    if(!tick(s))throw Error('Trip stalled');
    u.guide=guideTick(s,u.guide);
  }
  if(!frame&&s.factions[id].ideas.some(i=>i.unlocked&&!i.researched))frame=hud(s,{...u,region:b.regionId,guide:null});
  for(const panel of ['band','equipment','ideas','goals']){card();guideVisited(u.guide,panel)}
  card();
}
function put(name){
  if(cards.get(name).startsWith('<aside class="first-week"')){
    main.innerHTML=cards.get(name);
    return main.firstElementChild;
  }
  if(!main.querySelector('.hud-bottom'))main.innerHTML=frame;
  main.querySelector('.field-coach')?.remove();
  main.insertAdjacentHTML('beforeend',cards.get(name));
  return main.lastElementChild;
}
function measure(){
  const failures=[];
  let controls=0;
  for(const name of cards.keys()){
    const g=put(name),r=g.getBoundingClientRect(),buttons=Array.from(g.querySelectorAll('button'));
    const bar=main.querySelector('.hud-bottom');
    const top=main.querySelector('.hud-top')?.getBoundingClientRect().bottom||0,
      bottom=bar?.getBoundingClientRect().top||innerHeight;
    const nav=bar?.querySelector('.nav-toggle');
    if(nav)buttons.push(nav);
    const w=g.scrollWidth-g.clientWidth,h=g.scrollHeight-g.clientHeight;
    const issues=[];
    if(w>1||h>1)issues.push([w,h]);
    if(r.left<-.5||r.right>innerWidth+.5||r.top<top-.5||r.bottom>bottom+.5)
      issues.push('outside viewport');
    for(const button of buttons){
      controls++;
      const br=button.getBoundingClientRect();
      if(button.scrollWidth>button.clientWidth+1||button.scrollHeight>button.clientHeight+1||
         br.left<-.5||br.right>innerWidth+.5||br.top<-.5||br.bottom>innerHeight+.5)
        issues.push(button.getAttribute('data-do'));
    }
    if(issues.length)failures.push({name,issues});
  }
  return {fixtures:cards.size,controls,failures};
}
window.lessonScreens={put,measure};
