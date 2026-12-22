// One pointer can start on a moving label and the other on the board.
// Keep both captures on the fixed canvas, outside the rebuilt label tree.
const xy=e=>({x:e.clientX,y:e.clientY});
function pair([a,b]){
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.max(14,Math.hypot(b.x-a.x,b.y-a.y)),
    angle:Math.atan2(b.y-a.y,b.x-a.x)};
}
export function boardGestures(canvas,markers,hooks){
  const contacts=new Map();
  let drag=null,pinch=null;
  function resetPair(){
    const positions=[...contacts.values()];
    pinch=positions.length>1?pair(positions):null;
    if(pinch){
      drag=null;
      hooks.startPinch(pinch);
    }else{
      // Lifting one finger after pinching begins a fresh pan, never a tap.
      drag=positions.length?{...positions[0],moved:true,mode:hooks.startDrag(false,true)}:null;
    }
  }
  function down(e){
    if(!hooks.enabled()||contacts.has(e.pointerId))return;
    const touch=e.pointerType==='touch';
    const pin=e.target.closest('[data-region]')?.dataset.region;
    if(pin&&!touch)return; // Keep desktop click, double click and keyboard activation.
    if(touch)e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    contacts.set(e.pointerId,xy(e));hooks.clearHover();
    if(contacts.size>1){resetPair();return}
    drag={...xy(e),button:e.button,pin,touch,mode:hooks.startDrag(e.shiftKey,touch)};
  }
  function move(e){
    if(!hooks.enabled())return;
    if(!contacts.has(e.pointerId)){
      if(!contacts.size&&e.pointerType==='mouse')hooks.hover(e);
      return;
    }
    contacts.set(e.pointerId,xy(e));
    if(pinch){
      const next=pair([...contacts.values()]);
      const da=next.angle-pinch.angle;
      hooks.pinch(next,Math.atan2(Math.sin(da),Math.cos(da)));
      pinch=next;
    }else if(drag){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(Math.hypot(dx,dy)>(drag.touch?7:4))drag.moved=true;
      if(!drag.moved)return;
      hooks.move(drag.mode,dx,dy);
    }
    if(e.pointerType==='mouse')canvas.style.cursor='grabbing';
  }
  function finish(e){
    if(!contacts.delete(e.pointerId))return;
    const tap=e.type==='pointerup'&&drag&&!drag.moved&&drag.button===0&&hooks.enabled()&&
      Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=(drag.touch?7:4);
    const pin=drag?.pin;
    resetPair();
    if(!contacts.size)canvas.style.cursor='';
    if(tap)hooks.tap(e,pin);
  }
  const options={passive:false};
  canvas.addEventListener('pointerdown',down,options);
  markers.addEventListener('pointerdown',down,options);
  // A browser may synthesize a click after pointerup despite preventDefault.
  markers.addEventListener('click',e=>{if(e.pointerType==='touch'&&e.detail)e.stopPropagation()},true);
  canvas.addEventListener('pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,finish);
  canvas.addEventListener('pointerleave',hooks.clearHover);
  addEventListener('blur',()=>{contacts.clear();resetPair();canvas.style.cursor=''});
  return ()=>contacts.size>0;
}
