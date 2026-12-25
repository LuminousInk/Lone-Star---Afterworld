import {esc} from './common.mjs';
import {icon} from './icons.mjs';
import {fasteners} from './mechanism.mjs';
import {program,stations,stamp} from '../audio/program.mjs';
import {backgrounded,dropNeedle,radioOn,setMix,sound,wake} from '../audio/desk.mjs';
import {decodeRecord} from '../audio/media.mjs';
import {read,store} from './storage.mjs';

const percent=am=>(am-500)/11;
function scale(){
  let ticks='';
  for(let n=500;n<=1600;n+=10){
    const x=percent(n);
    const main=n%100===0;
    const lit=stations.some(station=>station.am===n);
    ticks+='<i style="left:'+x+'%" class="'+(lit?'preset':main?'mark':n%50===0?'half':'')+'"></i>';
    if(n%200===0)ticks+='<b style="left:'+x+'%">'+n+'</b>';
  }
  return '<span class="am-scale" aria-hidden="true"><span>'+ticks+'<em></em></span></span>';
}
const knobs={music:'Radio',effects:'Effects',ambience:'Wasteland',film:'Prologue'};
function body(){
  const programs=stations.map((s,i)=>`<button data-station="${i}" aria-pressed="false">
    <span>${s.am} AM</span>${s.name}</button>`).join('');
  const songs=stations.map(({songs},j)=>`<div data-list="${j}" hidden>${songs.map((s,i)=>
    `<button data-record="${i}"><b>${esc(s.title)}</b><small>${esc(s.artist)} · ${s.year}</small><time>${stamp(s.seconds)}</time></button>`).join('')}</div>`).join('');
  return `<section class="radio-face">
    ${fasteners()}
    <div class="rf-head">
      <h2 id="radio-name">${icon('receiver')} Texas Radio</h2>
      <span class="rf-lamp"><i></i><span>Off air</span></span>
      <button aria-label="Close radio" class="rf-close" data-fn="close">${icon('close')}</button>
    </div>
    <div class="receiver-deck">
      ${scale()}
      <div class="presets">${programs}</div>
      <div class="air-play">
        <div class="rf-glass">
          <div aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>
          <div class="needle">
            <time class="played">0:00</time>
            <input aria-label="Seek in song" min="0" value="0" step="0.1" type="range">
            <time class="length"></time>
          </div>
        </div>
        <div class="volume-pot">
          <div class="pot">
            <span data-portrait="drum"></span>
            <input type="range" aria-label="Radio volume" min="0" max="100" data-mix="music">
          </div><span>Vol <output></output></span>
        </div>
      </div>
      <div class="rf-bank">
        <button data-fn="prev" aria-label="Previous track">${icon('previousRecord')}</button>
        <button data-fn="power"><i></i><span>Play</span></button>
        <button data-fn="next" aria-label="Next track">${icon('nextRecord')}</button>
        <button data-fn="list" aria-expanded="false" aria-controls="playlist">${icon('playlist')}<span>Tracks</span></button>
        <button data-fn="mix" aria-expanded="false" aria-controls="audio-mix">${icon('settings')}<span>Mix</span></button>
      </div>
      <div id="playlist" class="rollout" hidden>${songs}</div>
      <div id="audio-mix" class="rollout" hidden>
        <button data-fn="silence"></button>
        ${Object.entries(knobs).map(([k,label])=>`<label><span>${label}</span>
          <input aria-label="${label} level" data-mix="${k}" type="range" min="0" max="100">
          <output></output></label>`).join('')}
      </div>
      <p class="fault" role="alert" hidden></p>
    </div>
  </section>`;
}

// One receiver outlives the main and overlay DOM. Tuning or seeking never
// calls an order, advances the day or changes the portable campaign.
export function receiver({muted,toggleMute,activated,dismissed}){
  let saved;
  try{saved=JSON.parse(read('receiver'))}catch{}
  const show=program(saved),{memory}=show;
  const ui=document.createElement('dialog');
  ui.className='radio-case';ui.id='broadcast';ui.setAttribute('aria-labelledby','radio-name');
  ui.innerHTML=body();document.body.append(ui);
  const one=s=>ui.querySelector(s),many=s=>ui.querySelectorAll(s);
  let player=null,side=null,queue=Promise.resolve(),clock=0;
  const seek=one('.needle input'),error=one('.fault');
  const power=one('[data-fn=power]'),volume=one('.pot input');
  let id='',busy=false,serial=0,intent=false,film=false,drag=null;
  const stopped=()=>document.hidden||muted()||film;
  const save=()=>store('receiver',JSON.stringify(memory));
  const live=()=>intent&&!stopped()&&!!player;

  function mix(){
    setMix(memory.mix,muted());
    for(const slider of many('[data-mix]')){
      const v=memory.mix[slider.dataset.mix];
      slider.value=String(v);slider.setAttribute('aria-valuetext',v+' percent');
      slider.style.setProperty('--frac',v+'%');
      slider.closest('label,.volume-pot').querySelector('output').textContent=v;
    }
    one('.pot span').style.transform='rotate('+(memory.mix.music*2.6-130)+'deg)';
    one('[data-fn=silence]').textContent=muted()?'Unmute all':'Mute all';
    one('[data-fn=silence]').setAttribute('aria-pressed',String(muted()));
  }
  function updateTime(){
    if(!ui.open)return;
    const t=show.time();
    seek.value=String(t);
    seek.style.setProperty('--frac',100*t/show.track().seconds+'%');
    seek.setAttribute('aria-valuetext',stamp(t)+' of '+stamp(show.track().seconds));
    one('.played').textContent=stamp(t);
  }
  function status(){
    const on=live();
    document.body.classList.toggle('tuned',on);
    ui.classList.toggle('transmitting',on);
    one('.rf-lamp span').textContent=muted()?'Muted':busy?'Tuning':on?'On air':'Off air';
    power.querySelector('span').textContent=muted()?'Unmute':intent?'Pause':'Play';
    power.setAttribute('aria-label',muted()?'Unmute and play radio':intent?'Pause radio':'Play radio');
    radioOn(on);
  }
  function draw(){
    const song=show.track();
    const h=one('.rf-glass h3');
    h.textContent=song.title;
    h.classList.toggle('long',song.title.length>26);
    one('.rf-glass p').textContent=song.artist+' · '+song.year;
    one('.length').textContent=stamp(song.seconds);
    seek.max=String(song.seconds);
    one('.am-scale em').style.left=percent(show.dial().am)+'%';
    many('[data-station]').forEach((e,i)=>e.setAttribute('aria-pressed',String(i===memory.station)));
    many('[data-list]').forEach((node,i)=>{
      node.hidden=i!==memory.station;
      node.querySelectorAll('button').forEach((e,j)=>e.setAttribute('aria-current',String(i===memory.station&&j===show.index())));
    });
    updateTime();status();
  }
  function fault(){
    busy=false;intent=false;status();
    error.textContent='No signal. Press Play to retry or choose another song.';
    error.hidden=false;
  }
  function tick(){
    if(!live()||id!==show.track().id)return;
    show.seek(player.time());updateTime();
  }
  function lift(remember=true){
    clearInterval(clock);clock=0;
    if(player){
      if(remember&&id===show.track().id)show.seek(player.time());
      player.stop();player=null;
    }
    serial++;busy=false;
  }
  function silence(){lift();status()}
  function play(){
    if(!intent||stopped())return silence();
    const attempt=++serial,want=show.track().id;
    busy=true;error.hidden=true;status();
    const context=wake();
    // Rapid station switches coalesce. Never let a late MP3 decode start an
    // earlier song or keep multiple uncompressed songs in the audio graph.
    queue=queue.then(async()=>{
      if(attempt!==serial)return;
      if(id!==want||!side){
        id='';side=null;
        const record=await decodeRecord(context,want);
        if(attempt!==serial)return;
        side=record;id=want;
      }
      player=dropNeedle(side,show.time(),()=>{
        if(attempt!==serial)return;
        clearInterval(clock);clock=0;player=null;
        show.skip(1);draw();save();
        if(intent&&!stopped()){sound('static');play()}
      });
      busy=false;clock=setInterval(tick,170);status();
    }).catch(()=>{
      if(attempt===serial){id='';side=null;fault()}
    });
  }
  function tune(action,sfx='static'){
    if(muted())toggleMute(false);
    sound(sfx);lift();
    action();intent=true;
    draw();save();play();
  }
  function powerSwitch(){
    if(muted()||!intent)tune(()=>{},'tune');
    else{
      sound('stop');intent=false;silence();save();
    }
  }
  function suspend(){
    if(intent&&!stopped()){
      if(!player&&!busy)play();
    }else silence();
  }
  function open(){
    if(ui.open)return;
    activated();draw();mix();
    ui.showModal();power.focus({preventScroll:true});
  }
  function close(){
    if(!ui.open)return;
    sound('stop');save();ui.close();dismissed();
  }
  function subpanel(name){
    for(const [id,kind] of [['playlist','list'],['audio-mix','mix']]){
      const content=one('#'+id);
      const expanded=kind===name&&content.hidden;
      content.hidden=!expanded;
      one('[data-fn='+kind+']').setAttribute('aria-expanded',String(expanded));
    }
    sound('key');
  }
  ui.addEventListener('click',e=>{
    e.stopPropagation();
    if(e.target===ui){close();return}
    const el=e.target.closest('button');if(!el)return;
    const {station,record,fn}=el.dataset;
    if(station!=null){tune(()=>show.change(+station),'tune');return}
    if(record!=null){tune(()=>show.change(memory.station,+record));return}
    if(fn==='close')close();
    if(fn==='power')powerSwitch();
    if(fn==='next'||fn==='prev')tune(()=>show.skip(fn==='next'?1:-1));
    if(fn==='list'||fn==='mix')subpanel(fn);
    if(fn==='silence'){
      toggleMute(!muted());mix();suspend();status();
      if(!muted())sound('stop');
    }
  });
  ui.addEventListener('cancel',e=>{e.preventDefault();close()});
  ui.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(!e.repeat&&e.code==='KeyT'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();close()}
  });
  ui.addEventListener('input',e=>{
    e.stopPropagation();
    const el=e.target;
    if(el===seek){
      show.seek(Number(seek.value));updateTime();
      if(player){lift(false);play()}
    }else if(el.dataset.mix){
      memory.mix[el.dataset.mix]=+el.value;mix();
    }
  });
  ui.addEventListener('change',e=>{
    e.stopPropagation();save();
    sound(e.target===seek?'static':'pin');
  });
  function adjust(v){
    const now=memory.mix.music;
    memory.mix.music=Math.max(0,Math.min(100,Math.round(v)));
    if(now!==memory.mix.music)mix();
  }
  volume.addEventListener('pointerdown',e=>{
    e.preventDefault();volume.focus({preventScroll:true});
    drag={x:e.clientX,y:e.clientY,v:memory.mix.music};
    volume.setPointerCapture(e.pointerId);
  });
  volume.addEventListener('pointermove',e=>{
    if(drag)adjust(drag.v+((e.clientX-drag.x)+(drag.y-e.clientY))*.69);
  });
  volume.addEventListener('lostpointercapture',()=>{
    if(drag){save();sound('pin');drag=null}
  });
  volume.addEventListener('wheel',e=>{
    e.preventDefault();adjust(memory.mix.music-3*Math.sign(e.deltaY));save();
  },{passive:false});
  document.addEventListener('visibilitychange',()=>{
    backgrounded(document.hidden);suspend();if(document.hidden)save();
  });
  window.addEventListener('pagehide',()=>{silence();save()});
  window.addEventListener('pageshow',e=>{if(e.persisted)suspend()});
  mix();draw();
  return {
    open,close,get opened(){return ui.open},
    muteChanged(){mix();suspend();status()},
    cinema(on){film=on;suspend()},
    snapshot:()=>({station:show.dial().am,track:show.track().id,time:show.time(),mix:{...memory.mix},
      on:live(),busy,intent,routed:!!player,duration:side?.duration||0,error:!error.hidden})
  };
}
