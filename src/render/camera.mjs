import * as T from '../../vendor/three.module.min.js';
import {ground} from './geo.mjs';
import {chest,cameraRange} from './approach.mjs';
import {regionAt,onLand,worldPoint,centers} from './texas_mesh.mjs';

export function tabletop(canvas,terrain,handlers){
  const camera=new T.PerspectiveCamera(36,innerWidth/innerHeight,.035,80);
  const focus=new T.Vector3(),dest=new T.Vector3(),lock=new T.Vector3();
  let tracking=null;
  let distance=18.8,zoom=18.8,pitch=62,tilt=62,yaw=0,azimuth=0,drag=null;
  const held=new Set(),ray=new T.Raycaster(),pointer=new T.Vector2();
  function resize(){camera.aspect=(canvas.clientWidth||innerWidth)/(canvas.clientHeight||innerHeight);camera.updateProjectionMatrix()}
  function clamp(){
    dest.x=T.MathUtils.clamp(dest.x,-5.68,5.68);dest.z=T.MathUtils.clamp(dest.z,-5.55,5.55);
    if(tracking&&!tracking.parent)tracking=tracking.userData.band?handlers.track(tracking.userData.band):null;
    zoom=T.MathUtils.clamp(zoom,tracking?.userData.axles?.4:.064,23);
    if(tracking){
      dest.copy(tracking.position);dest.y+=tracking.userData.axles?.087:chest(zoom);
    }else dest.y=ground(dest.x,dest.z)*Math.min(1,6/zoom)+.016*(1-T.MathUtils.smoothstep(zoom,.12,.55));
    tilt=T.MathUtils.clamp(tilt,1.5,73);
  }
  function north(){
    // Set the nearest full turn, so resetting north never spins through a full circle.
    azimuth=Math.round(yaw/(Math.PI*2))*Math.PI*2;
  }
  function overview(immediate=false){
    tracking=null;north();
    dest.set(0,0,.67);zoom=Math.min(23,Math.max(19.8,30/camera.aspect));tilt=64;
    clamp();if(immediate){yaw=azimuth=0;focus.copy(dest);pitch=tilt;distance=zoom;update(0)}
  }
  function center(id,d=4.7,immediate=false){
    tracking=null;
    if(!centers[id])return;
    dest.copy(worldPoint(id));zoom=d;tilt=d<2?21:d<3.9?35:d<8?47:58;
    dest.x+=d*.01;dest.z+=d*.023;clamp();
    if(immediate){yaw=azimuth=0;focus.copy(dest);distance=zoom;pitch=tilt;update(0)}
  }
  function follow(obj,immediate=false){
    if(!obj)return;
    tracking=obj;lock.copy(obj.position);zoom=cameraRange(obj,camera.aspect);tilt=obj.userData.axles?9.2:4.2;
    const angle=obj.userData.axles?.63:obj.userData.angle;
    azimuth=angle+Math.round((yaw-angle)/(Math.PI*2))*Math.PI*2;
    clamp();
    if(immediate){focus.copy(dest);distance=zoom;pitch=tilt;yaw=azimuth;update(0)}
  }
  function changeZoom(delta){zoom*=delta;if(zoom>3.5)tracking=null;tilt+=Math.log(delta)*10.5;clamp()}
  function update(dt){
    if(handlers.enabled()){
      const speed=dt*zoom*.45;
      const dx=(held.has('KeyD')-held.has('KeyA'))*speed,dz=(held.has('KeyS')-held.has('KeyW'))*speed;
      if(dx||dz)tracking=null;
      dest.x+=Math.cos(yaw)*dx+Math.sin(yaw)*dz;
      dest.z+=Math.cos(yaw)*dz-Math.sin(yaw)*dx;
      if(held.has('KeyZ'))azimuth-=dt*1.45;
      if(held.has('KeyX'))azimuth+=dt*1.45;
      if(held.has('KeyQ'))tilt-=30*dt;
      if(held.has('KeyE'))tilt+=30*dt;
    }
    clamp();
    const damp=1-Math.exp(-dt*9.1);
    if(tracking){
      // Match translation exactly. Damping then applies to the approach,
      // yaw and zoom without losing a walking unit at a close focal length.
      focus.add(tracking.position).sub(lock);
      lock.copy(tracking.position);
    }
    focus.lerp(dest,damp);distance+=damp*(zoom-distance);pitch+=damp*(tilt-pitch);
    yaw+=damp*(azimuth-yaw);
    const near=.004+.031*T.MathUtils.smoothstep(distance,.25,.97);
    if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
    const r=T.MathUtils.degToRad(pitch),flat=distance*Math.cos(r);
    camera.position.set(focus.x+flat*Math.sin(yaw),focus.y+distance*Math.sin(r),focus.z+flat*Math.cos(yaw));
    // Protect the near plane and the line of sight when climbing the
    // high desert. A focus point on the far side of a ridge stays visible.
    if(distance<4.1&&pitch<37){
      const eye=camera.position,dx=eye.x-focus.x,dz=eye.z-focus.z;
      for(let i=3;i<=18;i++){
        const k=i/18;
        const y=ground(focus.x+dx*k,focus.z+dz*k)+Math.min(.055,distance*.107)*k*k;
        eye.y=Math.max(eye.y,focus.y+(y-focus.y)/k);
      }
    }
    camera.lookAt(focus);camera.updateMatrixWorld();
  }
  function screen(v) {
    const pt=v.clone().project(camera);
    return {x:Math.round((pt.x+1)*canvas.clientWidth/2),y:Math.round((1-pt.y)*canvas.clientHeight/2),visible:Math.abs(pt.x)<1&&Math.abs(pt.y)<1&&pt.z<1};
  }
  function cast(e,withUnits){
    const rect=canvas.getBoundingClientRect();
    pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
    ray.setFromCamera(pointer,camera);
    if(withUnits){
      const entity=handlers.pick(ray);if(entity)return entity;
    }
    const hit=ray.intersectObject(terrain,false)[0];
    if(hit&&onLand(hit.point.x,hit.point.z))return {region:regionAt(hit.point.x,hit.point.z),point:hit.point};
    return null;
  }
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();if(!handlers.enabled())return;
    const point=cast(e,false)?.point;
    const before=zoom;changeZoom(Math.exp(T.MathUtils.clamp(e.deltaY,-190,190)*.0015));
    if(point&&!tracking)dest.lerp(point,1-zoom/before);
    if(zoom>17)dest.lerp(new T.Vector3(0,0,.73),.26);
  },{passive:false});
  canvas.addEventListener('pointerdown',e=>{
    if(!handlers.enabled())return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,origin:dest.clone(),moved:false,button:e.button,orbit:e.shiftKey,azimuth,tilt,yaw};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!handlers.enabled())return;
    if(!drag){handlers.hover(cast(e,false),e);return}
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>4)drag.moved=true;
    if(drag.moved){
      if(drag.orbit){
        azimuth=drag.azimuth-dx*.007;tilt=drag.tilt+dy*.14;
      }else{
        tracking=null;const d=zoom*.65/canvas.clientHeight,orthogonal=dy/Math.sin(pitch*Math.PI/180);
        dest.x=drag.origin.x-(dx*Math.cos(drag.yaw)+orthogonal*Math.sin(drag.yaw))*d;
        dest.z=drag.origin.z-(orthogonal*Math.cos(drag.yaw)-dx*Math.sin(drag.yaw))*d;
      }
      canvas.style.cursor='grabbing';
    }
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag)return;
    if(!drag.moved&&drag.button===0&&handlers.enabled()){
      const hit=cast(e,true);if(hit)handlers.select(hit);
    }
    drag=null;canvas.style.cursor='';
  });
  canvas.addEventListener('pointercancel',()=>drag=null);
  canvas.addEventListener('pointerleave',()=>handlers.hover(null));
  canvas.addEventListener('dblclick',e=>{const hit=cast(e,true);if(hit&&handlers.enabled()){if(hit.band)follow(handlers.track(hit.band));else center(hit.region,2.14)}});
  addEventListener('keydown',e=>{
    if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return;
    if(handlers.enabled())held.add(e.code);
  });
  addEventListener('keyup',e=>held.delete(e.code));
  addEventListener('blur',()=>held.clear());
  resize();overview(true);
  return {camera,update,screen,resize,center,follow,overview,north,changeZoom,get yaw(){return yaw},get distance(){return distance},get pitch(){return pitch}};
}
