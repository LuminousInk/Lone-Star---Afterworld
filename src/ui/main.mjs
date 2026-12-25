import {campaignText} from './endgame.mjs';
import {newGame,serialize} from '../sim/state.mjs';
import {validLook} from '../sim/appearances.mjs';
import {stateHash} from '../sim/hash.mjs';
import {tick} from '../sim/tick.mjs';
import {issue,explain} from '../sim/commands.mjs';
import {FACTIONS,ORIGINS,REGIONS,sites} from '../sim/canon_texas.mjs';
import {reports} from './reports.mjs';
import {resizeIndex,tunePicture,tuneTo,browseNations,filterNations,muster,stepNation} from './catalog.mjs';
import {linkedMoment,enterMoment} from './moments.mjs';
import {chooseModel,wardrobe} from './wardrobe.mjs';
import {lead} from './advisors.mjs';
import {firstWeek,practice} from './exercise.mjs';
import {primer} from './primer.mjs';
import {planNode} from './trade-node.mjs';
import {inspection} from '../render/inspection.mjs';
import {workOrder} from '../sim/field.mjs';
import {portraitStudio} from '../render/figures/studio.mjs';
import {capital,bandsOf,bandById,explored,frontier,free} from '../sim/world.mjs';
import {createScene} from '../render/scene.mjs';
import {titleScreen,PAGE} from './title.mjs';
import {photoBar,photoAction} from './photography.mjs';
import {navigation} from './focus.mjs';
import {explainTouch,hideTip,showTip} from './tooltips.mjs';
import {compactDisplay} from './command-dock.mjs';
import {guideStart,guideOrder,guideTick,guideVisited,guideTip,teaching} from './guide.mjs';
import {hud} from './hud.mjs';
import {panel,destinations} from './panels.mjs';
import {sprite} from './icons.mjs';
import {btn,chosen,currentTown,bname} from './common.mjs';
import {sound,switchSound} from './sfx.mjs';
import {receiver} from './receiver.mjs';
import {landscape} from '../audio/landscape.mjs';
import {deskStatus,surroundings} from '../audio/desk.mjs';
import {connectSelector,connectDial} from './selector.mjs';
const DAY_MS=1200;
import {read,store,decodeCampaign,saveLocal,loadLocal,exportCampaign,importCampaign} from './storage.mjs';

const $=id=>document.getElementById(id);
const main=$('main'),modal=$('overlay'),canvas=$('tabletop'),markers=$('markers');
import {signalFlag} from '../render/signal-flag.mjs';
const signal=signalFlag();
const focusPath=navigation(main,modal);
document.body.insertAdjacentHTML('afterbegin',sprite());
const u={origin:'tex_bos',seed:2077,theme:'amber',detail:'auto',muted:false,crt:true,pauseOrder:true,political:false,labels:false,
  modal:'',tray:'',tools:false,intel:'',speed:0,pace:1,band:'',region:'',tab:'',dest:'',amount:10,cargo:'water',purchase:'',relocate:true,review:false,photo:false,lighting:'sunset',clean:false};
let titleStamp='';
let s=null,scene=null,studio=null,shed=null,recent=null,started=false,modalHistory=[],toastTimer=0,lastTick=0;
const preferences=['theme','detail','muted','crt','pauseOrder','labels'];
try{
  const opt=JSON.parse(read('settings')||'{}');
  for(const k of preferences)if(typeof opt[k]===typeof u[k])u[k]=opt[k];
  if(!['green','amber','contrast'].includes(u.theme))u.theme='amber';
  if(!['auto','full','battery'].includes(u.detail))u.detail='auto';
}catch{}
function applyPrefs(){
  document.body.dataset.theme=u.theme;
  document.body.classList.toggle('crt',u.crt);
  store('settings',JSON.stringify(Object.fromEntries(preferences.map(k=>[k,u[k]]))));
}
const radio=receiver({
  muted:()=>u.muted,
  toggleMute:off=>{u.muted=off;applyPrefs()},
  activated(){hideTip()},
  dismissed(){lastTick=performance.now();if(u.modal==='settings')render()}
});
function audio(id='click'){if(!u.muted)sound(id)}
function toast(text,duration=3200){
  const t=$('toasts');clearTimeout(toastTimer);t.textContent=text;t.classList.add('show');
  toastTimer=setTimeout(()=>t.classList.remove('show'),duration);
}
explainTouch(toast);
function saved(){
  try{recent=loadLocal('auto')}catch{recent=null}
}
function autosave(){
  if(!s||u.lesson)return;
  if(!saveLocal(s,u.practice?'practice':u.inMoment?'moment':'auto')&&!u.storageWarn){
    u.storageWarn=true;toast('Browser storage blocked. Use Export save to keep this campaign.',6000);
  }
}
function setSpeed(n){
  if(n)u.pace=n;
  u.speed=n;lastTick=performance.now();
}
function close(force=false){
  if(!force&&['crisis','ending'].includes(u.modal))return;
  if(u.modal==='briefing')u.briefed=true;
  if(!force&&modalHistory.length)Object.assign(u,modalHistory.pop());
  else{u.modal='';modalHistory=[]}
  render();
}
function open(name,remember=false,tab=''){
  if(s?.crisis&&name!=='crisis')return;
  guideVisited(u.guide,name);
  if(remember&&u.modal)modalHistory.push({modal:u.modal,tab:u.tab,page:u.page});
  else modalHistory=[];
  setSpeed(0);u.modal=name;u.tab=tab;u.page=0;
  if(name==='equipment'){u.lot=1;u.gearSlot='scrapRifles'}
  if(name==='advisors'&&!u.legend)u.legend=lead(s);
  if(name==='workshop')u.town=tab==='capital'?s.factions[s.player].capital:currentTown(s,u)?.regionId;
  if(name==='archive')u.file='';
  if(name==='nations'){
    tuneTo(u,u.origin);u.muster=false;u.recruit=0;
  }
  if(name==='route'||name==='convoy'){
    u.road='';u.abandon=false;u.leaveCache=true;
    const options=destinations(s,u,name==='route');
    u.dest=options.find(o=>o.id===u.region)?.id||options[0]?.id||'';
  }
  render();
}
function render(){
  const previous=focusPath.snapshot();
  const known=s&&explored(s.factions[s.player],u.region)?REGIONS[u.region]:null;
  surroundings(s?landscape(known,s.weather.type,u.modal?.47:1):null);
  hideTip();
  main.inert=!!u.modal;markers.inert=!!u.modal||!!u.lesson&&!teaching(u.lesson);
  document.body.classList.toggle('playing',!!s);
  document.body.classList.toggle('diorama',!!u.photo);
  if(!s||u.photo||u.review||u.speed)u.tray='';
  if(!s||u.modal||u.tray||u.review||u.photo)u.tools=false;
  if(u.region!==u.intel||u.tray!=='orders')u.intel='';
  if(!s){
    // Keep the screen, focus and controls in place through settings changes.
    const title=titleScreen(u,recent);
    if(title!==titleStamp){main.innerHTML=title;titleStamp=title}
  }else{
    titleStamp='';
    if(!bandById(s,u.band))u.band=bandsOf(s)[0]?.id||'';
    if(!u.region)u.region=s.factions[s.player].capital||ORIGINS[s.player].home;
    if(s.crisis&&!u.lesson)u.modal='crisis';
    if(s.result&&!u.review)u.modal='ending';
    if(u.modal)setSpeed(0);
    if(u.lesson){
      u.region=u.lesson.to;
      main.innerHTML=primer(s,u);
    }else if(u.photo){
      main.innerHTML=photoBar(s,u);
    }else if(u.review){
      main.innerHTML='<div class="review-bar">'+btn('verdict','Campaign result','star','primary')+btn('overview','Overview','map')+btn('log','Field log','book-cover')+btn('export','Export save','save')+'</div>';
    }else main.innerHTML=hud(s,u);
    scene.sync(s,u);
    scene.dim(!!u.modal);
  }
  modal.innerHTML=u.modal?panel(s,u):'';
  modal.classList.toggle('visible',!!u.modal);
  modal.dataset.modal=u.modal;
  signal.attach(u.modal==='nations'?modal:null,u.detail==='battery');
  const stage=modal.querySelector('.figure-stage');
  if(stage){
    studio??=portraitStudio();
    if(s)studio.attach(stage,chosen(s,u));
    else{
      const bands=muster(u);
      studio.attach(stage,bands[u.recruit],bands[1-u.recruit],u.recruit);
    }
  }else studio?.hide();
  const site=modal.querySelector('.site-stage');
  if(site){shed??=inspection();shed.attach(site,u.region,site.dataset.mode)}
  else shed?.hide();
  focusPath.restore(previous,u.modal,modalHistory.length);
}
function select(hit){
  if(!s||u.modal)return;
  if(u.lesson){
    if(teaching(u.lesson)&&hit.region===u.lesson.to)lessonAction('send');
    return;
  }
  // Tapping outside a menu dismisses it without selecting an unseen place.
  if(u.tools||['stores','nav'].includes(u.tray)){u.tools=false;u.tray='';render();return}
  if(hit.band&&bandById(s,hit.band)?.factionId===s.player)u.band=hit.band;
  if(hit.region)u.region=hit.region;
  u.tools=false;
  if(u.photo){if(u.clean){u.clean=false;render()}else if(hit.band){scene.focusBand(u.band);render()}return}
  if(u.review){scene.cam.center(u.region,3.1);return}
  setSpeed(0);u.tray=hit.band?'bands':'orders';
  audio('select');render();
}
function hover(hit,e){
  if(u.lesson||u.modal||u.photo||!s||!hit){hideTip();return}
  const f=s.factions[s.player],r=REGIONS[hit.region];
  const surveyed=explored(f,r.id);
  let txt=surveyed?r.name+(r.ruin?' · '+r.ruin:'')+(r.river?' · '+r.river+' River':''):
    frontier(f,r.id)?r.name+' · Uncharted. Click to explore.':'Beyond the survey frontier';
  if(e?.target===canvas)canvas.style.cursor='pointer';
  showTip(txt,e);
}
function start(state,brief=true,inMoment=false,training=null){
  setSpeed(0);
  const previous={origin:u.origin,seed:u.seed,outfit:u.outfit};
  Object.assign(u,{inMoment,guide:null,lesson:training?.lesson,practice:!!training,prior:training?previous:null,origin:state.player,seed:state.seed,band:bandsOf(state)[0]?.id,
    region:state.factions[state.player].capital||ORIGINS[state.player].home,
    legend:'',pupil:'',modal:brief?'briefing':'',tray:'',tools:false,intel:'',review:false,photo:false,idea:null,political:false,purchase:'',cargo:'water',amount:10,relocate:true,briefed:!brief});
  modalHistory=[];
  if(!scene){
    try{
      scene=createScene(canvas,markers,{select,hover,enabled:()=>!!s&&!u.modal});
    }catch(err){
      console.error(err);s=null;u.modal='';u.lesson=null;u.practice=false;render();
      modal.innerHTML='<section class="panel small-panel" role="alert"><div class="panel-body"><h2>WebGL2 unavailable</h2><p>Use a current desktop browser with hardware acceleration enabled, then reopen this file.</p>'+btn('menu','Return to title','back')+'</div></section>';
      modal.classList.add('visible');return;
    }
  }
  if(brief&&u.outfit)issue(state,{type:'SetLook',bandId:u.band,...u.outfit});
  u.outfit=null;
  s=state;scene.active(true);
  const opening=Math.max(innerHeight<540?3.02:2.18,Math.min(4.6,1.84*innerHeight/innerWidth));
  scene.cam.center(u.region,opening,true);
  render();autosave();
}
function goMenu(){
  autosave();setSpeed(0);scene?.active(false);s=null;u.modal='';u.review=false;u.photo=false;
  if(u.practice&&u.prior)Object.assign(u,u.prior);
  u.guide=null;u.lesson=null;u.practice=false;u.prior=null;
  saved();render();
}
function lessonAction(action){
  const continuing=action==='keep'&&u.lesson.step==='finish';
  // Closing a linked lesson returns reloads to the menu, where both the
  // player's auto-save and an optional practice save can be resumed.
  if((action==='exit'||continuing)&&location.hash==='#learn'){
    try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
  }
  if(action==='exit'){
    goMenu();main.querySelector('[data-do="learn"]')?.focus({preventScroll:true});return;
  }
  if(continuing){
    u.lesson=null;u.region=chosen(s,u).regionId;u.legend='scout';
    u.guide=guideStart(s,u.band,true);
    scene.cam.center(u.region,4.6);render();autosave();
    if(!u.storageWarn)toast('Practice continues. Use Load → Practice to return.',4000);
    return;
  }
  const result=practice(s,u.lesson,action);
  if(!result.ok){toast(result.reason);return}
  if(s.crisis)audio('alarm');
  else if(action==='send')audio('march');
  else if(['teach','appoint','research','shelter'].includes(action))audio('chime');
  render();
  main.querySelector('.first-week h2')?.focus({preventScroll:true});
}
function selectBand(id,focus=true){
  const b=bandById(s,id);
  if(!b||b.factionId!==s.player)return;
  u.band=id;u.region=b.regionId;
  if(focus){
    if(scene.cam.distance<1.15)scene.focusBand(id);
    else scene.cam.center(b.regionId,Math.min(scene.cam.distance,5.35));
  }
}
function oneDay(){
  if(!s||s.crisis||s.result)return false;
  const units=bandsOf(s).map(b=>[b.id,b.order.type,b.offers.length,b.regionId,b.pledge?.key]);
  const battleCount=s.battles[0]?.day;
  const weather=s.weather.type;
  if(!tick(s))return false;
  if(weather!==s.weather.type&&s.weather.type==='Rad-storm'&&!s.crisis)audio('static');
  const walking=u.guide?.page==='travel';
  u.guide=guideTick(s,u.guide);
  let stop=walking&&u.guide?.page!=='travel';
  for(const [id,order,offers,loc,pledge] of units){
    const band=bandById(s,id);
    if(!band){stop=true;continue}
    if(pledge&&!band.pledge){
      const kept=band.lastPledge?.kept;
      audio(kept?'chime':'alarm');toast(bname(band)+(kept?' kept its promise.':' lost faith in your word.'),4200);stop=true;
    }
    if(!offers&&band.offers.length){audio('chime');toast(bname(band)+' earned a Custom. Open Bands to choose.');stop=true}
    if(order!=='Idle'&&free(band)){
      if(u.pauseOrder)stop=true;
      if(!s.crisis&&!s.result&&u.band===id)audio('arrival');
      if(u.band===id){
        if(order==='Move'&&!band.offers.length&&!s.crisis&&!s.result)
          toast(bname(band)+' reached '+sites(band.regionId)+'.',2500);
        u.region=band.regionId;
        if(loc!==band.regionId&&!u.photo&&!scene.cam.following(id)){
          scene.cam.center(u.region,Math.max(1.3,Math.min(scene.cam.distance,6.3)));
        }
      }
    }
  }
  const fight=s.battles[0];
  if(fight&&fight.day!==battleCount&&!s.crisis&&!s.result)
    toast((fight.won?'Victory at ':'Defeat at ')+sites(fight.regionId)+' · J to review the battle',4800);
  if(s.crisis||s.result||fight?.day!==battleCount){audio(s.result?s.result.victory?'victory':'loss':s.crisis?'alarm':'battle');stop=true}
  if(stop)setSpeed(0);
  if(s.day%7===0||stop||!u.speed)autosave();
  render();return true;
}
function execute(cmd){
  const result=issue(s,cmd);
  if(!result.ok){toast(campaignText(s,result.reason));return result}
  guideOrder(s,u.guide,cmd);
  if(workOrder(cmd)||['Move','Attack','Scavenge','Convoy','Migrate'].includes(cmd.type)){
    const b=bandById(s,cmd.bandId);
    u.modal='';u.tray='';modalHistory=[];
    audio(['Convoy','Migrate'].includes(cmd.type)?'engine':cmd.type==='Scavenge'?'scanner':workOrder(cmd)?'hammer':'march');
    if(b){
      u.region=b.order.targetRegionId;
      const action=cmd.type==='Move'?bname(b)+' to '+sites(u.region):bname(b)+' · '+cmd.type;
      const prompt=u.speed?'':compactDisplay()?'Tap ▶ or Next day.':'Choose Play or Next day.';
      toast(action+(prompt?'\n'+prompt:''));
    }
  }else if(cmd.type==='CrisisChoice'){
    u.modal='';modalHistory=[];audio('select');toast(s.history.at(-1).label);
  }else if(cmd.type==='Research'){u.idea=cmd.idea;audio('scanner')}
  else if(cmd.type==='Custom'){audio('chime');toast(s.log[0]?.text||'Custom adopted.')}
  else if(cmd.type==='Pledge'||cmd.type==='Advisor'){audio('chime');toast(s.log[0]?.text,4000)}
  else if(cmd.type==='Parley'){audio('chime');toast('The council accepted your water. Reputation +15.')}
  else if(cmd.type==='Law'){
    if(u.modal==='vote'){Object.assign(u,modalHistory.pop()||{modal:'laws'});u.tab=String(cmd.slot)}
    audio('stamp');toast(s.log[0]?.text||'Law enacted.');
  }
  else if(cmd.type==='Manufacture'||cmd.type==='Build'){audio('hammer');toast('Production started at '+sites(cmd.regionId)+'.')}
  else if(cmd.type==='Equip'){u.gearSlot=cmd.item;audio('caps')}
  else if(cmd.type==='Gift')audio('caps');
  autosave();render();return result;
}
function change(field,v){
  if(field==='dest'||field==='band')u.road='';
  if(field==='group'){u.page=0;u.preview='';u.query=''}
  if(field==='band'){
    selectBand(v,false);
    if(['route','convoy'].includes(u.modal)){u.dest=destinations(s,u,u.modal==='route')[0]?.id||''}
  }else u[field]=field==='amount'?Number(v):v;
  if(field==='cargo'||field==='dest')u.purchase='';
  render();
}
function coachAction(id){
  setSpeed(0);
  if(id==='guide:off'){
    u.guide=null;
    if(u.modal==='help')close(true);else render();
    return;
  }
  if(id==='guide:on'){
    u.guide=guideStart(s,u.band);
    u.tray='';u.tools=false;u.briefed=true;close(true);
    main.querySelector('.coach-panel h2')?.focus({preventScroll:true});
    return;
  }
  const g=u.guide,tip=guideTip(s,g);
  if(!tip||u.modal)return;
  const b=bandById(s,g.band);
  if(tip.action==='done'){
    u.guide=null;
    if(scene.cam.following(b.id))scene.cam.center(b.regionId,4.6);
    render();audio('chime');return;
  }
  u.band=b.id;u.region=b.regionId;u.tray='';
  if(tip.action==='survey'){
    u.region=g.target;u.tray='orders';render();
    main.querySelector('.orders .primary:not(:disabled)')?.focus({preventScroll:true});
  }else if(tip.action==='travel'){
    g.focused=true;scene.focusBand(g.band);render();
  }else{
    if(tip.action==='ideas')u.idea=null;
    open(tip.action);
  }
}
function tune(amount,latch=true){
  if(s||u.modal!=='nations'||u.browse||!amount)return;
  if(latch)audio('latch');
  const selecting=document.activeElement?.classList.contains('choose-here');
  tunePicture(modal,u,amount);
  if(u.muster){
    const bands=muster(u);
    studio.attach(modal.querySelector('.figure-stage'),bands[u.recruit],bands[1-u.recruit],u.recruit);
    studio.control('whole');
  }
  signal.attach(modal,u.detail==='battery');
  if(selecting)modal.querySelector('.choose-here').focus({preventScroll:true});
}
connectDial(modal,tune,FACTIONS.length);
function flipIndex(search=false){
  browseNations(u);
  resizeIndex(u,innerWidth,innerHeight);render();
  const frame=modal.querySelector('.catalog');
  frame.scrollTop=0;
  const sel=u.browse?(search?'#nation-search':'.nation-option[aria-pressed=true]'):'#dial';
  frame.querySelector(sel)?.focus({preventScroll:true});
}
window.addEventListener('resize',()=>{
  if(u.modal==='nations'&&u.browse&&resizeIndex(u,innerWidth,innerHeight))render();
});
function act(id,initial=''){
  if(!id)return;
  if(id==='radio'){radio.open();return}
  if(u.lesson){if(id.startsWith('learn:'))lessonAction(id.slice(6));return}
  if(s&&id.startsWith('guide:')){coachAction(id);return}
  if(!s&&id==='learn'){
    const week=firstWeek();start(week.state,false,false,week);return;
  }
  if(['nav','stores'].includes(u.tray)&&!id.startsWith('tray:')&&id!=='fold')u.tray='';
  if(s&&id==='advisorView'&&u.modal==='advisors'){
    hideTip();
    wardrobe({start:u.legend,list:[u.legend],metal:true,leave(){modal.querySelector('.contact-model')?.focus({preventScroll:true})}});
    return;
  }
  if(s&&id.startsWith('office:')){u.legend=lead(s,id.slice(7));render();return}
  if(s&&id.startsWith('legend:')){u.legend=id.slice(7);render();return}
  if(id==='advisorHelp'||id==='advisors'){open(id,true);return}
  if(id==='outfits'){
    const b=s&&chosen(s,u);
    setSpeed(0);studio?.hide();hideTip();
    chooseModel(b,initial,{execute,render,toast,locked:!!s?.result,setup:s?null:u});return;
  }
  if(!s&&id==='moments'){open('moments',true);return}
  if(!s&&(id==='resumeMoment'||id.startsWith('play:'))){
    enterMoment(id==='resumeMoment'?'':id.slice(5),{start,open,toast,selectBand,render});return;
  }
  if(id==='begin'){
    if(started)return;
    started=true;titleStamp='';
    main.querySelector('.title-screen').classList.add('engaged');
    main.querySelector('.start').textContent='Preparing Texas…';
    requestAnimationFrame(()=>requestAnimationFrame(()=>{started=false;start(newGame(u.seed,u.origin))}));return;
  }
  if(id==='continue'&&recent){start(recent,false);return}
  if(id==='roll'){u.seed=crypto.getRandomValues(new Uint32Array(1))[0];render();return}
  if(id==='audio'||id==='crt'||id==='pauseOrder'){
    const k=id==='audio'?'muted':id;u[k]=!u[k];applyPrefs();if(id==='audio')radio.muteChanged();render();if(id==='audio')audio('stop');return;
  }
  if(id.startsWith('scout:')&&u.modal==='briefing'){
    const target=id.slice(6);
    if(!frontier(s.factions[s.player],target))return;
    u.region=target;u.tray='orders';
    scene.cam.center(target,4.2);
    close();return;
  }
  if(id==='close'||id==='dismiss'){close();return}
  if(id==='menu'){goMenu();return}
  if(id==='saveLocal'){toast(saveLocal(s)?'Quick save written.':'Saved in this tab. Export a file before closing.');render();return}
  if(id==='export'){exportCampaign(s);toast('Campaign exported.');return}
  if(id==='copyCode'){
    const box=$('save-code');box.focus();box.select();
    const copy=()=>toast(document.execCommand('copy')?'Campaign code copied.':'Press Ctrl+C or ⌘C to copy the selection.');
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(box.value).then(()=>toast('Campaign code copied.'),copy);
    else copy();
    return;
  }
  if(id==='restoreCode'){
    try{start(decodeCampaign($('save-code').value),false);toast('Campaign restored from code.')}
    catch(err){toast('Import failed. '+err.message,5500)}
    return;
  }
  if(id==='import'){$('upload').click();return}
  if(id.startsWith('load:')){
    try{const slot=id.slice(5),next=loadLocal(slot);start(next,false,false,slot==='practice'?{}:null);toast('Campaign loaded.')}catch(e){toast(e.message)}return;
  }
  if(['settings','save','load','help','credits','archive','code'].includes(id)){
    open(id,!!u.modal);return;
  }
  if(id==='nations'){open(id);return}
  if(id==='nationList'){flipIndex();return}
  if(id==='tune:prev'||id==='tune:next'){tune(id==='tune:prev'?-1:1,false);return}
  if(!s&&u.modal==='nations'&&id.startsWith('muster:')){
    if(id==='muster:open'){u.recruit=0;u.muster=true}
    else if(id==='muster:close')u.muster=false;
    else{
      u.recruit=Number(id.slice(7));
      tunePicture(modal,u,0);
      const bands=muster(u);
      studio.attach(modal.querySelector('.figure-stage'),bands[u.recruit],bands[1-u.recruit],u.recruit);
      if(studio.stats().zoom===0)studio.control('kit');
      return;
    }
    render();
    const frame=modal.querySelector('.catalog');
    frame.scrollTop=0;
    if(id.endsWith(':open')||id.endsWith(':close'))frame.querySelector('.visual-mode')?.focus({preventScroll:true});
    return;
  }
  if(id.startsWith('turn:')){studio?.control(id.slice(5));return}
  if(id.startsWith('select:')&&!s){
    u.origin=id.slice(7);close(true);return;
  }
  if(id==='older'||id==='newer'){u.page+=id==='older'?1:-1;render();return}
  if(!s)return;
  if(id.startsWith('node:')){u.node=id.slice(5);open('node',true);return}
  if(id.startsWith('plan:')){planNode(id.slice(5),s,u,open);return}
  if(id==='tools'){
    u.tray='';u.tools=!u.tools;render();
    if(!u.tools)main.querySelector('.view-options')?.focus({preventScroll:true});
    return;
  }
  if(id==='capitalWorkshop'){
    open('workshop',false,'capital');return;
  }
  if(id==='labels'){u.labels=!u.labels;applyPrefs();render();return}
  if(id==='intel'){u.intel=u.intel===u.region?'':u.region;render();return}
  if(id==='pace'){
    u.pace=u.pace===4?1:u.pace*2;
    if(u.speed)setSpeed(u.pace);
    render();return;
  }
  if(id==='fold'||id.startsWith('tray:')){
    const next=id.slice(5),prior=u.tray;
    u.tray=prior===next?'':next;setSpeed(0);render();
    if(!u.tray&&prior)main.querySelector('[data-do="tray:'+prior+'"]')?.focus({preventScroll:true});
    return;
  }
  if(['focusBand','locate','home','overview','day','photo'].includes(id)||id.startsWith('loc:'))u.tray='';
  if(id==='armory'){open('equipment');return}
  if(id==='lot:1'||id==='lot:5'){u.lot=Number(id.slice(4));render();return}
  if(id.startsWith('consider:')){open('vote',true,id.slice(9));return}
  if(id.startsWith('need:')||id.startsWith('improve:')){open('condition',true,id.split(':')[1]);return}
  if(id.startsWith('advice:')){u.region=chosen(s,u).regionId;open(id.slice(7),true);return}
  if(id==='model'||id==='council'){open(id,true);return}
  if(id==='fieldHere'){u.region=chosen(s,u).regionId;open('field',true);return}
  if(id.startsWith('rotateSite:')){shed?.turn(id.endsWith('left')?.48:-.48);return}
  if(id==='review'){u.review=true;close(true);return}
  if(id==='verdict'){u.review=false;open('ending');return}
  if(id==='fileNext'||id==='filePrev')return;
  if(id==='day'){setSpeed(0);oneDay();return}
  if(id==='north'){scene.cam.north();return}
  if(id==='overview'||id==='home'||id==='photo')u.tools=false;
  if(id==='photo'){setSpeed(0);u.photo=!u.photo;u.clean=false;u.lensOpen=false;u.sky='';u.still=false;render();return}
  if(u.photo&&photoAction(id,s,u,scene,render))return;
  if(id==='home'){
    scene.cam.north();
    u.region=s.factions[s.player].capital;scene.cam.center(u.region,4.6);render();return
  }
  if(id==='overview'){scene.cam.overview();render();return}
  if(id==='zoomIn'||id==='zoomOut'){scene.cam.changeZoom(id==='zoomIn'?.72:1.38);return}
  if(id==='political'){u.political=!u.political;render();return}
  if(id==='locate'||id.startsWith('loc:')||id==='focusBand'){
    if(id.startsWith('loc:'))u.region=id.slice(4);
    if(id==='focusBand'){if(!chosen(s,u))return;u.region=chosen(s,u).regionId;scene.focusBand(u.band);close(true);return}
    scene.cam.center(u.region,2.4);close(true);return;
  }
  open(id);
}
document.addEventListener('click',e=>{
  if(e.target===modal){close();return}
  const el=e.target.closest('button');if(!el||el.disabled)return;
  const a=el.dataset;
  if(a.do==='fileNext'||a.do==='filePrev'){
    const entries=reports(s);
    const i=entries.findIndex(x=>x.title===modal.querySelector('[data-field="file"]').value);
    u.file=entries[i+(a.do==='fileNext'?1:-1)]?.title;render();return;
  }
  if(a.do!=='audio'&&!a.region)audio(switchSound(el));
  if(a.cmd)execute(JSON.parse(a.cmd));
  else if(a.do)act(a.do);
  else if(a.band){u.tray='';selectBand(a.band);render()}
  else if(a.inspect){selectBand(a.inspect,false);open('band')}
  else if(a.group){u.group=a.group;u.page=0;u.preview='';u.query='';render()}
  else if(a.preview){
    tuneTo(u,a.preview);render();modal.querySelector('.catalog').scrollTop=0;
    modal.querySelector('.choose-here').focus({preventScroll:true});
  }
  else if(a.idea){u.idea=a.idea;render()}
  else if(a.tab!=null){u.tab=a.tab;u.page=0;render()}
  else if(a.detail){u.detail=a.detail;applyPrefs();render()}
  else if(a.theme){u.theme=a.theme;applyPrefs();render()}
  else if(a.speed!=null){u.tray='';setSpeed(Number(a.speed));render()}
});
document.addEventListener('input',e=>{
  if(e.target.id==='nation-search'){
    studio?.hide();
    filterNations(s,u,modal,e.target.value);
    modal.querySelector('.catalog').scrollTop=0;
  }
  if(e.target.id==='seed'){
    e.target.value=e.target.value.replace(/\D/g,'').slice(0,10);
    u.seed=Math.min(4294967295,Number(e.target.value));if(Number(e.target.value)>u.seed)e.target.value=u.seed;
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset.field)change(el.dataset.field,el.type==='checkbox'?el.checked:el.value);
});
$('upload').addEventListener('change',async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{const next=await importCampaign(file);start(next,false);toast('Portable campaign loaded.')}
  catch(err){toast('Import failed. '+err.message,5500)}
});
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return;
  if(e.code==='KeyT'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat&&!e.target.closest('textarea,input,select,[contenteditable]')){
    e.preventDefault();audio('key');radio.open();return;
  }
  if(u.lesson){
    if(e.key==='Escape'){e.preventDefault();lessonAction('exit')}
    if(e.key==='Enter'&&!e.repeat&&!e.target.closest('button')&&main.querySelector('[data-do="learn:day"]')){
      e.preventDefault();lessonAction('day');
    }
    return;
  }
  if(e.key==='Tab'){focusPath.cycle(e);return}
  if(u.modal==='nations'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
    if(e.key==='Escape'){
      if(u.muster){e.preventDefault();act('muster:close');return}
      if(u.browse){
        e.preventDefault();
        if(e.target.id==='nation-search'&&e.target.value){
          e.target.value='';filterNations(s,u,modal,'');
        }else flipIndex();
        return;
      }
    }
    if(e.isComposing)return;
    if(e.target.id==='nation-search'&&['Enter','ArrowDown'].includes(e.key)){
      const first=modal.querySelector('.nation-option');
      if(first){e.preventDefault();if(e.key==='Enter')first.click();else first.focus()}
      return;
    }
    if(!/INPUT|SELECT|TEXTAREA|CANVAS/.test(e.target.tagName)){
      if(e.key==='/'){
        e.preventDefault();
        if(!u.browse)flipIndex(true);else modal.querySelector('#nation-search').focus();
        return;
      }
      if(e.key==='Enter'&&e.target.id==='dial'){
        e.preventDefault();modal.querySelector('.choose-here').click();return;
      }
      if(/^Arrow(Up|Down|Left|Right)$|^Page(Up|Down)$|^Home$|^End$/.test(e.key)){
        e.preventDefault();
        if(!u.browse){
          const i=FACTIONS.indexOf(u.preview);
          tune({ArrowUp:1,ArrowDown:-1,ArrowLeft:-1,ArrowRight:1,
            PageUp:-PAGE,PageDown:PAGE,Home:-i,End:FACTIONS.length-i-1}[e.key]);
        }else{
          const grid=modal.querySelector('.nation-grid');
          const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
          if(e.target.dataset.preview)u.preview=e.target.dataset.preview;
          if(stepNation(u,e.key,columns)){
            audio('latch');render();
            const active=modal.querySelector('.nation-option[aria-pressed=true]');
            active.focus({preventScroll:true});active.scrollIntoView({block:'nearest'});
          }
        }
        return;
      }
    }
  }
  if(e.key==='Escape'){e.preventDefault();if(u.photo)act(u.lensOpen&&!u.clean?'lens':'photo');else if(u.modal)close();else if(u.intel)act('intel');else if(u.tray)act('fold');else if(u.tools)act('tools');else if(u.review)act('verdict');else open('settings');return}
  if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&s){e.preventDefault();act('saveLocal');return}
  if(e.ctrlKey||e.altKey||e.metaKey||u.modal||e.repeat)return;
  if(!s){
    if(e.code==='ArrowUp'||e.code==='ArrowDown'){
      e.preventDefault();cycleNation(e.code==='ArrowDown'?1:-1);
    }
    if(e.code==='Enter'&&e.target.tagName!=='BUTTON'){audio('engage');act('begin')}return;
  }
  if(e.code==='KeyV'){e.preventDefault();act('photo');return}
  if(u.photo&&['KeyF','KeyP','KeyH'].includes(e.code)){act(({KeyF:'focusBand',KeyP:'picture',KeyH:'shutter'})[e.code]);return}
  if(u.photo||u.review){
    const a=({KeyM:'overview',Equal:'zoomIn',Minus:'zoomOut'})[e.code];
    if(a)act(a);return;
  }
  if(e.code==='Space'&&e.target.matches('button:focus-visible:not([data-speed])'))return;
  if(e.code==='Space'){e.preventDefault();audio(u.speed?'stop':'start');setSpeed(u.speed?0:u.pace);render();return}
  if(e.code==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();audio('pin');act('day');return}
  if(['1','2','4'].includes(e.key)){audio('pin');setSpeed(Number(e.key));render();return}
  const action=({KeyB:'band',KeyR:'council',KeyF:'focusBand',KeyG:'equipment',KeyL:'laws',KeyI:'ideas',KeyC:'convoy',KeyJ:'log',KeyN:'advisors',KeyM:'overview',Home:'home',KeyH:'help',Equal:'zoomIn',Minus:'zoomOut'})[e.code];
  if(action){e.preventDefault();act(action)}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s){setSpeed(0);autosave();render()}});
window.addEventListener('pagehide',autosave);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();setSpeed(0);autosave();toast('WebGL context lost. The game is paused.',10000)});
canvas.addEventListener('webglcontextrestored',()=>{render();toast('Tabletop restored.')});
setInterval(()=>{
  if(!s||u.modal||radio.opened||!u.speed||s.result||document.hidden)return;
  const now=performance.now(),interval=DAY_MS/u.speed;
  if(now-lastTick>=interval){lastTick=now;oneDay()}
},50);
// Read-only snapshots and normal validated commands for reproducible local tests.
window.__OWB_3D__=Object.freeze({
  state:()=>s?structuredClone(s):null,ui:()=>structuredClone(u),hash:()=>s?stateHash(s):null,
  snapshot:()=>s?serialize(s):null,stats:()=>scene?.stats(),screen:id=>scene?.screen(id),
  audio:()=>({...deskStatus(),radio:radio.snapshot()}),
  figure:()=>studio?.stats(),site:()=>shed?.stats(),unitScreen:id=>scene?.unitScreen(id),
  command:c=>s&&!u.lesson?execute(c):{ok:false,reason:'Start a campaign first.'},
  explain:c=>s?explain(s,c):'No campaign',step:()=>!u.modal&&!u.lesson&&!radio.opened&&oneDay()
});
function cycleNation(delta){
  if(s||u.modal||started)return;
  const n=FACTIONS.length;
  u.origin=FACTIONS[(FACTIONS.indexOf(u.origin)+delta%n+n)%n];
  audio('latch');
  // Keep the live selector in place to retain focus and pointer capture.
  const fresh=document.createElement('template');
  titleStamp=titleScreen(u,recent);
  fresh.innerHTML=titleStamp;
  for(const key of ['.operator-line','.title-dossier p','.station-number','.company']){
    main.querySelector(key).replaceWith(fresh.content.querySelector(key));
  }
  main.querySelector('#select-origin').setAttribute('aria-label',fresh.content.querySelector('#select-origin').getAttribute('aria-label'));
}
connectSelector(main,cycleNation,direction=>{
  if(!s||u.modal||u.lesson||u.photo||u.review)return;
  const modes=[1,2,4],mode=modes[modes.indexOf(u.pace||1)+direction];
  if(!mode)return;
  u.pace=mode;
  audio('pin');
  if(u.speed)setSpeed(mode);
  render();
});
applyPrefs();saved();render();
function openTitleLink(){
  if(s||u.modal)return;
  const key=location.hash.slice(1),moment=linkedMoment(key);
  if(key==='learn')act('learn');
  else if(moment)open('moments',false,moment);
  else if(key==='nations'||key.startsWith('nations-')&&FACTIONS.includes(key.slice(8))){
    if(key!=='nations')u.origin=key.slice(8);
    open('nations');
  }
  else if(key.startsWith('nation-')&&FACTIONS.includes(key.slice(7))){
    u.origin=key.slice(7);render();
  }
  else if(validLook(key))act('outfits',key);
}
window.addEventListener('hashchange',openTitleLink);
openTitleLink();
