import {icon} from './icons.mjs';
import {esc,chosen,iconBtn} from './common.mjs';
const presets={noon:'Noon',sunset:'Sunset',moon:'Moonlight'};
export function photoBar(s,u){
  if(u.clean)return '<button type="button" data-do="shutter" class="shutter-back" aria-label="Show camera controls">'+icon('camera')+'</button>';
  const b=chosen(s,u),current=u.lighting||'sunset';
  return `<div class="camera-strip">
    <div class="camera-subject">
      ${b?'<button data-do="focusBand" aria-label="Follow band">'+icon('target')+esc(b.name)+'</button>':''}
      ${iconBtn('overview','map','Texas overview · M')}
      ${iconBtn('locate','pin','Visit the selected site')}
    </div>
    <div class="camera-light" role="group" aria-label="Lighting">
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
