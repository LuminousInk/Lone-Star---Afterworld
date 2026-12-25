import {read,store,memoryOnly} from './storage.mjs';
import {skies,validView} from '../render/views.mjs';
import {sites} from '../sim/canon_texas.mjs';
import {icon} from './icons.mjs';
import {esc,chosen,iconBtn,bname} from './common.mjs';
const presets={noon:'Noon',sunset:'Sunset',moon:'Moonlight'};
const slotKey=(s,i)=>'exposure.'+s.player+'.'+i;
function saved(s,i){
  try{
    const v=JSON.parse(read(slotKey(s,i)));
    return validView(v)?v:null;
  }catch{return null}
}
function controls(s,u){
  const slots=[1,2,3].map(i=>{
    const view=saved(s,i);
    const name=view?esc(view.label):'Save this view';
    return `<div class="frame-slot"><b>0${i}</b>
      <button data-do="${view?'recall':'keep'}:${i}">${name}</button>
      ${view?iconBtn('keep:'+i,'save','Replace view '+i):''}
    </div>`;
  }).join('');
  return `<section class="lens-case" aria-label="Field camera">
    <button class="lens-switch" data-do="lens" aria-label="Weather and saved views" aria-expanded="${!!u.lensOpen}">
      ${icon('settings')}<span>${esc(u.sky||s.weather.type)}${u.still?' · Still':''}</span>
    </button>
    ${u.lensOpen?`<div class="lens-drawer">
      <h3>Weather</h3>
      <div class="sky-bank">${skies.map((sky,i)=>'<button data-do="sky:'+i+'" aria-pressed="'+((u.sky||'')===sky)+'">'+(sky||'Live')+'</button>').join('')}</div>
      <button class="stop-clock" data-do="still" aria-pressed="${!!u.still}">${icon(u.still?'play':'pause')}${u.still?'Resume motion':'Freeze motion'}</button>
      <h3>Saved views</h3>${slots}
      <small role="status">${memoryOnly()?'Available for this session only.':'Camera only · '+esc(s.weather.type)+' in campaign'}</small>
    </div>`:''}
  </section>`;
}
export function photoBar(s,u){
  if(u.clean)return '<button type="button" data-do="shutter" class="shutter-back" aria-label="Show camera controls">'+icon('camera')+'</button>';
  const b=chosen(s,u),current=u.lighting||'sunset';
  return controls(s,u)+`<div class="camera-strip">
    <div class="camera-subject">
      ${b?'<button data-do="focusBand" aria-label="Follow band · '+esc(b.name)+'">'+icon('target')+'<span>'+esc(bname(b))+'</span></button>':''}
      ${iconBtn('overview','map','Texas overview · M')}
      ${iconBtn('locate','pin','Visit the selected site')}
    </div>
    <div class="camera-light" role="group" aria-label="Height and lighting">
      ${iconBtn('elevation','elevation','Cycle roof, street and auto height · Page Up / Page Down')}
      ${Object.entries(presets).map(([id,name])=>'<button data-do="light:'+id+'" aria-pressed="'+(current===id)+'">'+name+'</button>').join('')}
    </div>
    <div class="camera-tools">
      ${iconBtn('shutter','expand','Hide the camera controls · H')}
      <button data-do="picture" class="expose">${icon('camera')} Capture</button>
      <button data-do="photo" class="leave-photo" aria-label="Return to command">${icon('close')} <span>Return</span></button>
    </div>
  </div>`;
}
function preview(photo,name,release){
  const {blob,width,height}=photo;
  const url=URL.createObjectURL(blob);
  const dialog=document.createElement('dialog');
  dialog.className='instant-print';
  dialog.setAttribute('aria-label','Photograph');
  dialog.innerHTML=`<img alt="Your 3D scene">
    <footer><span>${width} × ${height} · ${Math.ceil(blob.size/1024)} KB</span>
     <a class="expose" href="${url}" download="${name}">${icon('download')} Save JPG</a>
     <button aria-label="Return to camera">${icon('close')}</button>
    </footer>`;
  dialog.querySelector('img').src=url;
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.onclose=()=>{dialog.remove();release();setTimeout(()=>URL.revokeObjectURL(url),16000)};
  document.body.append(dialog);dialog.showModal();
}
let taking=false;
export function photoAction(id,s,u,scene,render){
  if(id==='lens'){u.lensOpen=!u.lensOpen;render();return true}
  if(id==='still'){u.still=!u.still;render();return true}
  if(/^sky:[0-3]$/.test(id)){u.sky=skies[Number(id.at(-1))];render();return true}
  if(/^(keep|recall):[1-3]$/.test(id)){
    const i=id.at(-1);
    if(id.startsWith('keep')){
      const v=scene.cam.bookmark(),light=u.lighting||'sunset';
      const name=v.band?bname(chosen(s,u)):v.zoom>13?'Texas':sites(u.region);
      const label=(name+' · '+presets[light]).slice(0,52);
      store(slotKey(s,i),JSON.stringify({...v,label,light,sky:u.sky||''}));
    }else{
      const v=saved(s,i);
      if(scene.cam.recall(v)){
        u.sky=v.sky;u.lighting=v.light;u.lensOpen=false;
        if(v.band&&s.bands.some(b=>b.id===v.band&&b.factionId===s.player))u.band=v.band;
      }
    }
    render();return true;
  }
  if(id==='elevation'){scene.cam.cycleHeight(u.region);return true}
  if(id.startsWith('light:')&&Object.hasOwn(presets,id.slice(6))){
    u.lighting=id.slice(6);render();return true;
  }
  if(id==='shutter'){u.clean=!u.clean;render();return true}
  if(id!=='picture')return false;
  if(taking)return true;
  taking=true;
  const release=()=>{taking=false;scene.dim(!!u.modal)};
  const trigger=document.querySelector('[data-do=picture]');
  if(trigger)trigger.textContent='Exposing…';
  const name='Texas-'+s.player+'-'+u.region+'-'+(u.lighting||'sunset')+'-day-'+s.day+'.jpg';
  // Give the pressed state a paint before the high-resolution pass.
  requestAnimationFrame(async()=>{
    try{
      if(!u.photo){release();return}
      const card=await scene.picture();
      if(!u.photo){release();return}
      scene.dim(true);preview(card,name,release);
      if(trigger)trigger.innerHTML=icon('camera')+' Capture';
    }catch{
      release();
      if(trigger)trigger.textContent='Retry';
    }
  });
  return true;
}
