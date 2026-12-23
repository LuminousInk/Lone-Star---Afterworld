// Mobile layout probes use the real templates and the same worst-case
// fixtures as the desktop tests. The live WebGL test runs separately.
import './layout-fixtures.mjs';
import {FACTIONS} from '../src/sim/canon_texas.mjs';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {titleScreen,PAGE} from '../src/ui/title.mjs';
import {panel} from '../src/ui/panels.mjs';
import {hud} from '../src/ui/hud.mjs';
import {firstSurvey} from '../src/ui/first-orders.mjs';
const main=document.querySelector('#main'),modal=document.querySelector('#overlay');
const list=new Map();
for(const [i,key] of window.layout.names.entries())list.set(key,()=>window.layout.load(i));
list.set('Moment title',()=>{main.innerHTML=titleScreen({origin:'eden',seed:4294967295})});
for(const [i,origin] of FACTIONS.entries()){
  const u={origin,seed:4294967295,preview:origin,page:Math.floor(i/PAGE),query:'',group:'all',modal:'nations'};
  for(const tab of ['0:2','1:1','2:2','3:1']){
    list.set('Vote '+origin+' '+tab,()=>{
      const s=newGame(2077,origin),b=bandsOf(s)[0];
      modal.dataset.modal='vote';modal.innerHTML=panel(s,{origin,band:b.id,tab,modal:'vote'});
      modal.classList.add('visible');
    });
  }
  list.set('Survey '+origin,()=>{
    const s=newGame(2077,origin),b=bandsOf(s)[0];
    main.innerHTML=hud(s,{origin,band:b.id,region:firstSurvey(s,b),tray:'orders',speed:0,pace:1});
  });
  list.set('Title '+origin,()=>{main.innerHTML=titleScreen(u,{day:245})});
  list.set('Catalogue '+origin,()=>{
    modal.dataset.modal='nations';modal.innerHTML=panel(null,u);modal.classList.add('visible');
  });
}
for(const origin of ['tex_bos','eden'])for(const page of ['map','bands','orders','nav','tools','intel','stores','settings','help','credits','load','save','equipment','model','ideas','laws','briefing','workshop','goals','band','route','convoy','council','log','eden']){
  if(page==='eden'&&origin!=='eden')continue;
  list.set(page+'-'+origin,()=>{
    const s=newGame(2077,origin),b=bandsOf(s)[0],panelName=['map','bands','orders','nav','tools','intel','stores'].includes(page)?'':page;
    const u={origin,band:b.id,modal:panelName,region:s.factions[origin].capital,seed:s.seed,
      tray:page==='intel'?'orders':page,tools:page==='tools',intel:page==='intel'?s.factions[origin].capital:'',tab:'',speed:0,theme:'amber',page:0,dest:'',cargo:'water',amount:10};
    if(page==='orders')u.region=origin==='tex_bos'?'greenville':'austin';
    main.innerHTML=hud(s,u);
    if(panelName){modal.dataset.modal=panelName;modal.innerHTML=panel(s,u);modal.classList.add('visible')}
  });
}
const clean=()=>{
  modal.classList.remove('visible');modal.dataset.modal='';modal.replaceChildren();main.replaceChildren();
  document.body.dataset.theme='amber';
};
const load=name=>{
  clean();list.get(name)();
  const scope=document.querySelector('.panel')||document.querySelector('.drawn,.flyout:not([hidden]):not(nav),nav.menu-open')||main;
  return scope;
};
const describe=el=>el.className||el.dataset.do||el.tagName;
function check(name){
  const root=load(name),issues=[],w=innerWidth,h=innerHeight;
  const title=root.querySelector('.title-screen');
  const scroll=title||root;
  const scrollable=title||root.classList.contains('drawn')||root.classList.contains('panel')||root.classList.contains('flyout');
  const nodes=[...root.querySelectorAll('button,select,input,textarea,a')].filter(e=>e.offsetWidth);
  const report=(e,why,n=0)=>issues.push([describe(e),why,Math.ceil(n),e.textContent.trim().slice(0,45)]);
  if(scroll.scrollWidth>scroll.clientWidth+1)report(scroll,'page-wide',scroll.scrollWidth-scroll.clientWidth);
  if(scroll.scrollHeight>scroll.clientHeight+1&&(!scrollable||!['scroll','auto'].includes(getComputedStyle(scroll).overflowY)))report(scroll,'unreachable',scroll.scrollHeight-scroll.clientHeight);
  if(name.startsWith('tools-')){
    const tools=main.querySelector('.map-tools');
    if(tools.scrollHeight>tools.clientHeight)report(tools,'key travel',tools.scrollHeight-tools.clientHeight);
  }
  if(title){
    for(const type of title.querySelectorAll('.nation-switch strong,.title-dossier p')){
      if(type.clientWidth&&type.scrollWidth>type.clientWidth+1)report(type,'inscription',type.scrollWidth-type.clientWidth);
    }
  }
  const box=scroll.getBoundingClientRect();
  if(box.x<-.55||box.right>w+.55||box.y<-.55||box.bottom>h+.55)report(scroll,'viewport');
  for(const el of nodes){
    const r=el.getBoundingClientRect();
    if(r.x<-.55||r.right>w+.55)report(el,'wide',Math.max(-r.x,r.right-w));
    if(el.tagName==='BUTTON'&&(el.scrollWidth-el.clientWidth>1||el.scrollHeight-el.clientHeight>1)){
      report(el,'clip',Math.max(el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight));
    }
    if(!scrollable&&(r.y<-.55||r.bottom>h+.55))report(el,'height');
    // Verify exposed controls are not under another element.
    if(!el.disabled&&r.top>=box.top&&r.bottom<=box.bottom){
      const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      if(!el.contains(top))report(el,'covered by '+(top?describe(top):'nothing'));
    }
  }
  if(document.documentElement.scrollWidth!==w||document.documentElement.scrollHeight!==h)report(root,'document');
  return {name,controls:nodes.length,issues};
}
window.touchFixture={names:[...list.keys()],load,check};
