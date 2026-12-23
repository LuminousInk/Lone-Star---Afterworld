// The whole nation display is a button. Short presses open the full list.
// A horizontal pull cycles through nations while keeping focus on that button.
export function connectSelector(root,select,pace){
  let drag,cancel,until=0;
  const glass=target=>target.closest('.nation-switch');
  root.addEventListener('pointerdown',e=>{
    if(root.inert||e.button!==0||!e.isPrimary)return;
    cancel=null;
    const button=glass(e.target);
    if(!button)return;
    drag={button,id:e.pointerId,x:e.clientX,step:0,slid:false};
    button.setPointerCapture(e.pointerId);
  });
  function slide(e){
    if(!drag||drag.id!==e.pointerId)return;
    const steps=Math.round((drag.x-e.clientX)/80);
    if(steps===drag.step)return;
    select(steps-drag.step);
    drag.step=steps;drag.slid=true;
  }
  root.addEventListener('pointermove',slide);
  root.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    slide(e);
    if(drag.slid)cancel=drag.button;
    drag=null;
  });
  const release=e=>{if(drag?.id===e.pointerId)drag=null};
  root.addEventListener('pointercancel',release);
  root.addEventListener('lostpointercapture',release);
  root.addEventListener('click',e=>{
    if(cancel&&e.detail&&glass(e.target)===cancel){
      e.preventDefault();e.stopPropagation();cancel=null;
    }
  },true);
  root.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!e.deltaY||root.inert)return;
    const target=e.target.closest('.nation-switch,.time-row .pace');
    if(!target)return;
    e.preventDefault();
    const now=performance.now();
    if(now<until)return;
    until=now+95;
    const dir=Math.sign(e.deltaY);
    if(target.matches('.pace'))pace(-dir);else select(dir);
  },{passive:false});
}
