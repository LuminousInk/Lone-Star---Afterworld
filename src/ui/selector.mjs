// The whole nation display is a button. Short presses open the full list.
// A horizontal pull cycles through nations while keeping focus on that button.
export function connectSelector(root,select,pace){
  let drag,cancel,until=0;
  const glass=target=>target.closest('.nation-switch,.screen-control');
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
    const target=e.target.closest('.nation-switch,.screen-control,.time-row .pace');
    if(!target)return;
    e.preventDefault();
    const now=performance.now();
    if(now<until)return;
    until=now+95;
    const dir=Math.sign(e.deltaY);
    if(target.matches('.pace'))pace(-dir);else select(dir);
  },{passive:false});
}

// The outer ring turns through 39 mechanical detents. The centre has a
// linear throw so a thumb can scrub horizontally or vertically without
// hunting for the rim. A swipe over the glass only turns one way at once.
export function connectDial(root,advance,count){
  let drag,lastWheel=-Infinity;
  const wrap=n=>Math.atan2(Math.sin(n),Math.cos(n));
  const pick=e=>e.target.closest('.tuning-dial,.broadcast');
  root.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||e.target.closest('button,a,input'))return;
    const host=pick(e);
    if(!host)return;
    const r=host.getBoundingClientRect(),cx=r.x+r.width*.5,cy=r.y+r.height*.5;
    const glass=host.matches('.broadcast');
    const x=e.clientX,y=e.clientY;
    const linear=glass||Math.hypot(x-cx,y-cy)<r.width*.24;
    drag={host,id:e.pointerId,glass,linear,cx,cy,x,y,angle:Math.atan2(y-cy,x-cx),total:0,tick:0,r};
    host.setPointerCapture(e.pointerId);
    if(!glass)host.focus({preventScroll:true});
  });
  function turn(e){
    if(e.pointerId!==drag?.id)return;
    const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(d.glass)d.total=-dx/Math.min(122,d.r.width*.23);
    else if(d.linear){
      if(!d.axis&&Math.hypot(dx,dy)>3)d.axis=Math.abs(dx)>=Math.abs(dy)?'x':'y';
      if(d.axis)d.total=(d.axis==='x'?dx:-dy)/17;
    }else{
      const x=e.clientX-d.cx,y=e.clientY-d.cy;
      const angle=Math.atan2(y,x);
      if(Math.hypot(x,y)>d.r.width*.14)d.total+=wrap(angle-d.angle)*count/(Math.PI*2);
      d.angle=angle;
    }
    const next=Math.round(d.total);
    if(next!==d.tick){advance(next-d.tick);d.tick=next;d.moved=true}
  }
  root.addEventListener('pointermove',turn);
  root.addEventListener('pointerup',e=>{
    if(e.pointerId!==drag?.id)return;
    turn(e);
    const {glass,linear,x,y,cx,moved}=drag;
    drag=null;
    if(!glass&&!moved&&Math.hypot(x-e.clientX,y-e.clientY)<5)
      advance(!linear&&x<cx?-1:1);
  });
  const release=e=>{if(drag?.id===e.pointerId)drag=null};
  root.addEventListener('pointercancel',release);
  root.addEventListener('lostpointercapture',release);
  root.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!e.deltaY||!pick(e))return;
    e.preventDefault();
    if(performance.now()-lastWheel<95)return;
    lastWheel=performance.now();advance(Math.sign(e.deltaY));
  },{passive:false});
}
