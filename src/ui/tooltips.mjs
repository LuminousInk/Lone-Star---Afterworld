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
