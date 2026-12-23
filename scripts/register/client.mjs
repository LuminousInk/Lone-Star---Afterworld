import {crest,sprite} from '../../src/ui/icons.mjs';
import {stage} from '../../src/render/figures/atelier/stage.mjs';
import {portraitStudio} from '../../src/render/figures/studio.mjs';
import {dioramas} from './dioramas.mjs';

const $=id=>document.getElementById(id);
const data=JSON.parse($('register').textContent);
$('register').remove();
document.body.insertAdjacentHTML('beforeend',sprite());
const hosted=/^https?:$/.test(location.protocol);
const html=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=n=>String(n).padStart(2,'0');
const elder={...data.entries[0],...data.veterans,id:'dallas143',name:'Dallas · Day 143',tag:'143'};
const shelves={
  legends:{name:'Characters',rows:data.figures,label:'Name, role or post'},
  bands:{name:'Survivor bands',rows:[...data.entries,elder],label:'Nation, leader or band'},
  places:{name:'Locations',rows:[...data.places].sort((a,b)=>a.name.localeCompare(b.name)),label:'Town, ruin or site'},
  convoys:{name:'Convoys',rows:data.entries,label:'Nation or capital'}
};
const nation=id=>data.entries.find(o=>o.id===id);
const initial={legends:'marshal',bands:'tex_bos',places:'dallas',convoys:'lon_star'};
let kind='',current,mode='',shown=[],hero,survivor,yard,live,plate=false;
const frame=$('model'),bio=$('bio'),bar=$('bars'),tools=$('tools');
const canvas=document.createElement('canvas'),orbit=document.createElement('canvas');
for(const c of [canvas,orbit]){c.tabIndex=0;c.setAttribute('aria-label','3D model. Drag to turn, scroll or pinch to zoom.')}
function heading(item){return item.story?.name||item.name||item.role}
function short(item){
  return kind==='legends'?(item.story?item.role:'Armor variant'):kind==='places'?item.subject:
    kind==='convoys'?item.home:item===elder?'Veteran uniforms':item.leader;
}
function match(item,q){
  const tags=[heading(item),short(item),item.home,item.tag,item.id,item.story?.office,item.story?.perk,item.leader,
    item.bands?.map(b=>b.name+' '+b.trait).join(' '),item.river,item.ruin,item.station?.name];
  return fold(tags.join(' ')).includes(q);
}
function image(item){
  if(kind==='legends')return `<img class="face-thumb" alt="" src="${item.still}">`;
  if(kind==='places')return `<span class="place-num">${num(data.places.indexOf(item)+1)}</span>`;
  return `<span class="insignia" style="color:${item.color}">${crest(item===elder?'tex_bos':item.id)}</span>`;
}
function list(){
  const q=fold($('query').value.trim()),collection=shelves[kind],root=$('list');
  shown=collection.rows.filter(item=>match(item,q));
  root.innerHTML=shown.map(item=>`<button class="row" data-id="${item.id}" aria-pressed="${item===current}">
    ${image(item)}<span><strong>${html(heading(item))}</strong><small>${html(short(item))}</small></span></button>`).join('')||
    '<div class="empty">No match. Try another name.</div>';
  $('count').textContent=shown.length+' of '+collection.rows.length+' '+(kind==='bands'?'band pairs':collection.name.toLowerCase());
}
function setHeading(){
  const i=(kind==='places'?data.places:shelves[kind].rows).indexOf(current);
  document.title=heading(current)+' · Texas field register';
  document.body.dataset.shelf=kind;
  $('index-heading').textContent=shelves[kind].name;
  $('query').placeholder=shelves[kind].label;
  $('query').setAttribute('aria-label',shelves[kind].label);
  $('serial').textContent='TX / '+num(i+1)+'   '+(current.tag||'');
  $('picker').value=current.id;
  for(const b of document.querySelectorAll('[data-shelf]'))b.setAttribute('aria-pressed',b.dataset.shelf===kind);
  for(const b of document.querySelectorAll('.row'))b.setAttribute('aria-pressed',b.dataset.id===current.id);
  $('list').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  if(hosted){
    const target=kind==='places'?current.home[0]:kind==='legends'?'':current===elder?'tex_bos':current.id;
    $('play').hidden=false;
    $('play').href='./'+(target?'#nation-'+target:kind==='legends'?'#'+current.id:'');
    $('play').innerHTML=(kind==='legends'?'Use in game':target?'Choose nation':'Play Texas')+' <span>↗</span>';
  }
}
const action=(key,label,tip='',extra='')=>`<button data-act="${key}" ${tip?'aria-label="'+html(tip)+'" title="'+html(tip)+'"':''} ${extra}>${label}</button>`;
const turn=(key,label,tip)=>action(key,label,tip,'data-do="turn:'+key+'"');
const info=(key,value)=>`<div class="pair"><span>${html(key)}</span><b>${html(value)}</b></div>`;
const intro=(kicker,title,sub='')=>`<div class="eyebrow">${html(kicker)}</div><h2>${html(title)}</h2>${sub?'<p class="byline">'+html(sub)+'</p>':''}`;
const sub=text=>`<h3>${html(text)}</h3>`;
const coords=p=>p.join(' ');
function map(here,there){
  return `<svg class="locator" viewBox="-8 -4 310 292" aria-label="Position in Texas" role="img">
    <path d="${data.outline}"/>
    <g>${data.points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}</g>
    ${there?`<path d="M${coords(here)} L${coords(there)}" stroke-width="3" stroke="currentColor"/>
    <circle class="to" cx="${there[0]}" cy="${there[1]}" r="4.5"/>`:''}
    <circle class="area" cx="${here[0]}" cy="${here[1]}" r="12"/>
    <circle class="point" cx="${here[0]}" cy="${here[1]}" r="5"/>
  </svg>`;
}
const choose=(opts,label='Version')=>`<label class="version">${label}<select id="variant" aria-label="${label}">
  ${opts.map(([k,name])=>`<option value="${html(k)}" ${mode===k?'selected':''}>${html(name)}</option>`).join('')}</select></label>`;
function variants(item){
  if(kind==='bands')return item.bands.map((b,i)=>[String(i),b.name]);
  if(kind==='convoys')return [['water','Water tanker'],['ammo','Ammunition'],['rations','Covered supplies']];
  if(kind==='places'){
    const options=item.home.flatMap(id=>[['capital-'+id,nation(id).name],['built-'+id,'Upgraded · '+nation(id).name]]);
    if(item.station)return [['intact','As found'],['restored','Restored'],['stripped','Stripped']];
    if(item.vault)return [['vault-sealed','Sealed'],['vault-refuge','Refuge'],['vault-emptied','Emptied']];
    options.push(['original',item.ruin||item.wreck?'Ruins':'Empty camp']);
    return options;
  }
  return [];
}
function legendFile(item){
  const t=item.story,head=intro(t?t.office+' advisor':'Alternate armor',heading(item),t?item.role:'Equipment design');
  const facts=t?`<blockquote>“${html(t.voice)}”</blockquote>
    ${sub(t.perk)}<p>${html(t.benefit)}</p>
    ${sub('Make contact')}<p>${html(t.signal)} or wait until day ${t.radio}.</p>
    ${info('Retainer',t.fee+' caps')+info('Alternative','Make a promise')}
    <details><summary>Legend rank</summary><p>After 30 days of service, the benefit increases.</p><p>${html(t.legend)}</p></details>`:
    '<p>This is a different finish and frame for a band. In the game, choose 3D models, then Use at start. It changes the figure on the map. The band still needs power armor in its equipment ledger.</p>';
  return head+facts+`<button class="detail-link" data-act="print">${plate?'Return to 3D':'View studio print'} <span>↗</span></button>`;
}
function bandFile(item){
  const b=item.bands[+mode],late=item===elder;
  const equipment=data.labels.filter(([k])=>b.gear[k]>0).map(([k,label])=>info(label,b.gear[k])).join('');
  return intro(item.name,b.name,b.leader+' · '+b.trait)+
    `<div class="norms">${b.norms.map(n=>'<span>'+html(n)+'</span>').join('')}</div>
    ${info('Band size',b.pop+' people')+info('Uniform',b.equipment)}
    ${late?info('Customs',b.customs.length):''}
    ${sub('Equipment carried')}${equipment}
    ${late?'<p>This uniform was recorded after 142 days in a Dallas campaign, seed 2082. Earned Customs add the ribbons.</p>':
      sub('First survey')+'<p>'+html(item.home)+' → '+html(item.to)+' · '+item.days+(item.days===1?' day':' days')+' · '+item.fuel+' fuel</p>'+
      '<details><summary>About '+html(item.name)+'</summary>'+map(item.fromXY,item.toXY)+'<p>'+html(item.briefing)+'</p></details>'}
    <button class="detail-link" data-place="${item.homeId}">Inspect ${html(item.home)} <span>↗</span></button>`;
}
function placeFile(item){
  const owner=nation(mode.slice(mode.indexOf('-')+1));
  const desc=item.station?item.station.description:item.vault?'A sealed entrance under the hills. A band can pump out the water and furnish a refuge or strip the lockers.':
    owner?owner.briefing:item.ruin?'A ruin to survey and scavenge. Inspect the surrounding approaches before sending a band.':'An unoccupied site and the routes that reach it.';
  return intro('Texas · Site '+num(data.places.indexOf(item)+1),item.name,owner?owner.name:item.subject)+
    `<p>${html(desc)}</p>${map(item.xy)}
    ${item.river?info('Waterway',item.river):''}${item.station?info('Repair time',item.station.days+' days'):''}
    ${owner?info('Leader',owner.leader):''}
    <details><summary>Connected routes</summary><p>${item.nearby.map(html).join(' · ')}</p></details>
    ${owner?'<button class="detail-link" data-nation="'+owner.id+'">Inspect bands <span>↗</span></button>':''}`;
}
function convoyFile(item){
  const [title,copy]=({
    water:['Water tanker','The cylindrical tank carries drinking water. Under drought orders, a shipment can buy time for a town with empty cisterns.'],
    ammo:['Ammunition truck','An olive cover and ammunition crates mark this load. Armed bands burn through ammunition in a fight.'],
    rations:['Supply hauler','A covered bed carries rations and general cargo. A settlement can ship supplies to a cache along a band’s route.']
  })[mode];
  return intro(item.name,title,item.home)+'<p>'+copy+'</p>'+sub('First road out')+
    map(item.fromXY,item.toXY)+info('From',item.home)+info('Toward',item.to)+
    '<p>A convoy makes a return trip. To move people permanently, choose migration.</p>'+
    `<button class="detail-link" data-nation="${item.id}">Inspect bands <span>↗</span></button>`;
}

function syncView(s){
  if(!s||!live)return;
  const cast=kind==='legends',places=kind==='places'||kind==='convoys';
  const press=(k,on)=>tools.querySelector('[data-act="'+k+'"]')?.setAttribute('aria-pressed',String(on));
  if(cast){
    ['all','upper','face','reference'].forEach((k,i)=>press(k,s.crop===i));
    press('walk',s.walking);press('turn',s.spin);press('paint',!s.material);
  }else if(places)press('spin',s.spin);
  if(cast||places){
    const play=tools.querySelector('[data-act="play"]');
    if(play)play.textContent=(cast?!s.paused:s.running)?'Pause':'Play';
  }
  if(plate)$('material').textContent='Studio print';
  else if(cast)$('material').textContent=s.joints+' joints · '+(s.material?'Metal':'Ink');
  else $('material').textContent=places?'Diorama':'Field kit';
}
function contents(){
  bio.innerHTML=({legends:legendFile,bands:bandFile,places:placeFile,convoys:convoyFile})[kind](current);
  bio.scrollTop=0;
}
function show(){
  frame.replaceChildren();
  survivor?.hide();yard?.hide();
  tools.classList.toggle('preview-bar',kind==='bands');
  $('alert').hidden=true;$('hint').hidden=plate;
  tools.hidden=plate;
  const opts=variants(current);
  bar.innerHTML=opts.length>1?choose(opts,kind==='bands'?'Band':kind==='convoys'?'Cargo':'Scene'):'';
  bar.hidden=!bar.innerHTML;
  const spin=action('spin','Orbit'),play=action('play','Play'),reset=action('reset','Reset');
  setHeading();contents();
  try{
    if(plate){
      frame.innerHTML=`<img alt="${html(heading(current))} · Studio render" class="print" src="${current.still}">`;
      $('material').textContent='Studio print';return;
    }
    if(kind==='legends'){
      tools.innerHTML='<div>'+action('all','Full')+action('upper','Kit')+action('face','Head')+'</div>'+
        '<div>'+play+action('walk','March')+action('turn','Orbit')+action('paint','Ink')+
        (current.id==='rose'?action('reference','Art'):'')+'</div>';
      frame.append(canvas);
      if(!hero)hero=stage(canvas,syncView);
      live=hero;
      live.select(current.id);
      if(current.id==='rose')live.act('reference');
      else if(!live.stats().material)live.act('paint');
      syncView(live.stats());
    }else if(kind==='bands'){
      tools.innerHTML='<div>'+turn('whole','Full')+turn('kit','Kit')+turn('head','Head')+'</div>'+
        '<div>'+turn('motion','Play')+turn('watch','Watch')+turn('march','March')+turn('reset','Reset')+'</div>';
      survivor??=portraitStudio();live=survivor;
      survivor.attach(frame,current.bands[+mode]);
      syncView(live.stats());
    }else{
      tools.innerHTML='<div>'+action('farther','−','Zoom out')+action('closer','+','Zoom in')+'</div><div>'+play+spin+reset+'</div>';
      frame.append(orbit);
      if(!yard)yard=dioramas(orbit,syncView);
      live=yard;
      live.show(current,kind,mode);
    }
  }catch(error){
    frame.replaceChildren();
    const img=kind==='legends'?current.still:kind==='bands'?current.bands[+mode].image:'';
    if(img)frame.innerHTML=`<img alt="${html(heading(current))}" class="print" src="${img}">`;
    $('alert').textContent='The 3D view needs WebGL2. Enable hardware acceleration and reopen this file.';
    $('alert').hidden=false;tools.hidden=true;live=null;
    console.error(error);
  }
}
function open(k,id,version='',write=true){
  if(!Object.hasOwn(shelves,k))k='legends';
  const rows=shelves[k].rows,change=k!==kind;
  kind=k;current=rows.find(o=>o.id===id)||rows.find(o=>o.id===initial[k])||rows[0];
  initial[k]=current.id;plate=false;
  const options=variants(current);
  mode=options.find(([key])=>key===version)?.[0]||options[0]?.[0]||'';
  if(change){
    $('picker').innerHTML=rows.map(item=>`<option value="${item.id}">${html(heading(item))}</option>`).join('');
  }
  if(change||!shown.includes(current)){$('query').value='';list()}
  show();
  if(write&&document.documentElement.scrollTop>10)window.scrollTo(0,0);
  if(write)try{history.replaceState(null,'','#'+[kind,current.id,mode].filter(Boolean).join('/'))}catch{}
}
function fromLink(){
  const [k,id,v]=location.hash.slice(1).split('/');
  if(data.figures.some(item=>item.id===k))open('legends',k,'',false);
  else if(nation(k))open('bands',k,'',false);
  else open(k||'legends',id,v,false);
}
function act(key){
  if(key==='previous'||key==='next'){
    const pool=shown.length?shown:shelves[kind].rows;
    const n=pool.indexOf(current),by=key==='next'?1:-1;
    const item=pool[n<0?0:(n+by+pool.length)%pool.length];
    open(kind,item.id,kind==='convoys'||kind==='bands'?mode:'');return;
  }
  if(key==='print'){
    plate=!plate;show();
    if(frame.getBoundingClientRect().top<0)$('workbench').scrollIntoView({block:'start'});
    return;
  }
  if(!live||plate)return;
  if(kind==='bands'){
    survivor.control(key);
    if(['head','kit','whole','reset'].includes(key)){
      for(const b of tools.querySelectorAll('div:first-child button'))
        b.setAttribute('aria-pressed',String(b.dataset.act===(key==='reset'?'whole':key)));
    }
  }else live.act(key);
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button');if(!el)return;
  const {shelf,id,act:cmd,place,nation:origin}=el.dataset;
  if(shelf)open(shelf,initial[shelf]);
  else if(id)open(kind,id,kind==='convoys'?mode:'');
  else if(place)open('places',place,'capital-'+(current===elder?'tex_bos':current.id));
  else if(origin)open('bands',origin);
  else if(cmd)act(cmd);
  else if(el.id==='help')$('about').showModal();
});
document.addEventListener('change',e=>{
  if(e.target.id==='picker')open(kind,e.target.value);
  if(e.target.id==='variant')open(kind,current.id,e.target.value);
});
document.addEventListener('keydown',e=>{
  if($('about').open||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='SELECT')return;
  if(e.target.id==='query'){
    if(e.key==='Enter'&&shown.length){e.preventDefault();open(kind,shown[0].id)}
    if(e.key==='Escape'){$('query').value='';list()}
    return;
  }
  if(e.key==='/'){e.preventDefault();$('query').focus();return}
  if(e.target.tagName==='CANVAS'){
    const key=({ArrowLeft:'left',ArrowRight:'right',Home:kind==='legends'?'home':'reset',' ':'play'})[e.key];
    if(key){e.preventDefault();act(key);return}
  }
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();act(e.key==='ArrowLeft'?'previous':'next');
  }
});
$('query').addEventListener('input',list);
$('build').textContent='Game build '+document.querySelector('meta[name=game-build]').content.slice(0,12);
window.addEventListener('hashchange',fromLink);
window.TexasRegister=Object.freeze({selection:()=>({kind,id:current.id,mode,plate}),stats:()=>live?.stats()});
fromLink();
