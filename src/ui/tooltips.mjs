// On touchscreens a disabled button cannot be clicked or focused. Surface
// its actual simulation reason after a short tap, ignoring scroll and pinch.
export function explainTouch(toast){
  let touch=null;
  document.addEventListener('pointerdown',e=>{
    touch=null;
    if(e.pointerType==='mouse')return;
    hideTip();
    const button=e.target.closest('button:disabled[data-disabled-reason]');
    if(button&&e.isPrimary)touch={button,x:e.clientX,y:e.clientY,id:e.pointerId};
  },true);
  document.addEventListener('pointerup',e=>{
    if(!touch||e.pointerId!==touch.id)return;
    const {button,x,y}=touch;touch=null;
    if(button.isConnected&&button.disabled&&Math.hypot(x-e.clientX,y-e.clientY)<12)
      toast(button.dataset.disabledReason,4200);
  },true);
  document.addEventListener('pointercancel',()=>{touch=null},true);
}
const tip=document.getElementById('tip'),canvas=document.getElementById('tabletop');
function hideTip(){tip.hidden=true}
function showTip(text,e){
  if(!text||!e){hideTip();return}
  tip.textContent=text;tip.hidden=false;
  const w=tip.offsetWidth,h=tip.offsetHeight;
  tip.style.left=Math.min(innerWidth-w-12,Math.max(12,e.clientX+14))+'px';
  tip.style.top=(e.clientY+h+25>innerHeight?Math.max(10,e.clientY-h-13):e.clientY+18)+'px';
}
document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch')return;
  const x=e.target.closest('[data-tip]');
  if(x)showTip(x.dataset.tip,e);
  else if(!e.target.closest('#markers')&&e.target!==canvas)hideTip();
});
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-tip]'))hideTip()});
document.addEventListener('focusin',e=>{
  const el=e.target.closest('[data-tip]');
  if(el&&el.matches(':focus-visible')){
    const r=el.getBoundingClientRect();showTip(el.dataset.tip,{clientX:r.left+10,clientY:r.bottom});
  }
});
document.addEventListener('focusout',hideTip);
export {hideTip,showTip};
