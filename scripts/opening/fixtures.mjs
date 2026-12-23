import {catalog,capacity} from '../../src/ui/catalog.mjs';
import {titleScreen} from '../../src/ui/title.mjs';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';
import {sprite} from '../../src/ui/icons.mjs';

// The same HTML and CSS as the release, without spinning up 78 WebGL
// contexts. Animated controls and picking have their own full browser run.
document.body.insertAdjacentHTML('beforeend',sprite());
const modal=document.getElementById('overlay'),main=document.getElementById('main');
const dark={group:'all',query:'',page:0,seed:2077};
const cases={};
for(const [i,id] of FACTIONS.entries()){
  const opt={...dark,preview:id,origin:id,page:Math.floor(i/12)};
  cases[id+'-cover']={title:true,markup:titleScreen(opt)};
  cases[id]={markup:catalog(null,opt)};
  for(const recruit of [0,1])cases[id+'-'+recruit]={markup:catalog(null,{...opt,muster:true,recruit})};
}
cases.list={markup:catalog(null,{...dark,browse:true})};
cases.empty={markup:catalog(null,{...dark,browse:true,query:'zz nm'})};
cases.single={markup:catalog(null,{...dark,browse:true,query:'Eden'})};
function put(id){
  const {title,markup}=cases[id];
  const list=id==='list'||id==='empty'||id==='single';
  main.innerHTML=title?markup:'';
  modal.innerHTML=title?'':list?catalog(null,{...dark,browse:true,slots:capacity(innerWidth,innerHeight),
    query:id==='empty'?'zz nm':id==='single'?'Eden':''}):markup;
  modal.dataset.modal=title?'':'nations';
  modal.classList.toggle('visible',!title);
  return title?main:modal;
}
function measure(ids=[]){
  let fixtures=0,controls=0,maxX=0,maxY=0;
  const failures=[];
  const check=ids.length?ids:Object.keys(cases);
  const width=window.innerWidth,height=window.innerHeight;
  const mobile=width<=985||height<705;
  for(const id of check){
    const root=put(id);
    const panel=root.querySelector('.catalog');
    const bad=(reason,el)=>{
      if(failures.length>300)return;
      const box=el.getBoundingClientRect();
      failures.push({id,reason,what:el.dataset.do||el.dataset.preview||el.className||el.tagName,
        bounds:[box.x,box.y,box.width,box.height].map(Math.round),scroll:[el.scrollWidth,el.scrollHeight]});
    };
    fixtures++;
    for(const element of root.querySelectorAll('button,select,input,.nation-info,.radio-mark,.muster-title,.muster-tabs,.dossier-glass,.issue-orders,.catalog-filters,.catalog,.title-dossier,.tuner-label,.nation-grid,.issue-site,.muster-caption,.wordmark')){
      const r=element.getBoundingClientRect();
      if(!r.width||!r.height)continue;
      const control=element.matches('button,select,input');
      if(control)controls++;
      if(r.left<-.57||r.right>width+.57||element.scrollWidth>element.clientWidth+1)bad('width',element);
      if((!panel||!mobile)&&(r.top<-.57||r.bottom>height+.57))bad('off screen',element);
      if(element.scrollHeight>element.clientHeight+1&&element!==panel&&!element.matches('select,input'))bad('height',element);
      if(element===panel&&!mobile&&element.scrollHeight>element.clientHeight+1)bad('scroll',element);
      if(element.matches('.wordmark')){
        const box=element.firstElementChild.firstElementChild.getBoundingClientRect();
        const glass=root.querySelector('.tube-glass').getBoundingClientRect();
        if(box.left<glass.left||box.right>glass.right||box.top<glass.top||box.bottom>glass.bottom)bad('lettering',element);
      }
    }
    const title=root.querySelector('.nation-info'),badge=root.querySelector('.radio-mark');
    if(badge&&title.getBoundingClientRect().top<badge.getBoundingClientRect().bottom-1)bad('emblem',title);
    if(title&&title.getBoundingClientRect().bottom>title.parentElement.getBoundingClientRect().bottom+1)bad('copy',title);
    const viewer=root.querySelector('.broadcast .visual-mode');
    if(title){
      const glass=title.parentElement.getBoundingClientRect();
      const key=viewer.getBoundingClientRect();
      const overlaps=e=>{
        const box=e.getBoundingClientRect();
        return key.x<box.right&&key.right>box.x&&key.bottom>box.y&&key.y<box.bottom;
      };
      if(key.width<70||key.height<36||parseFloat(getComputedStyle(viewer).fontSize)<14)bad('hidden viewer label',viewer);
      if(overlaps(badge)||overlaps(title)||overlaps(root.querySelector('.panel-tools')))bad('covered viewer',viewer);
      if(glass.width<1119&&glass.width>glass.height*1.371&&key.top<glass.y+glass.height*.5)bad('key over portrait',viewer);
    }
    const model=root.querySelector('.muster-studio .figure-stage');
    if(model){
      const dock=root.querySelector('.maneuvers');
      if(dock.getBoundingClientRect().bottom>model.parentElement.getBoundingClientRect().bottom+1)bad('movement',dock);
      if(model.offsetHeight<125)bad('low stage',model);
    }
    const action=root.querySelector('.issue-orders');
    if(panel&&action){
      const remainder=action.getBoundingClientRect().bottom-panel.getBoundingClientRect().bottom;
      if(remainder>1)bad('dial below panel',action);
      maxY=Math.max(remainder,maxY);
      maxX=Math.max(panel.scrollWidth-panel.clientWidth,maxX);
    }
  }
  return {fixtures,controls,maxX,maxY:Math.round(maxY),failures};
}
window.selectorScreens={measure,put};
