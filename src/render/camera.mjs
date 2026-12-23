import * as T from '../../vendor/three.module.min.js';
import {orderFrame} from './order-frame.mjs';
import {boardGestures} from './gestures.mjs';
import {ground,berths} from './geo.mjs';
import {chest,cameraRange} from './approach.mjs';
import {regionAt,onLand,worldPoint,centers} from './texas_mesh.mjs';

export function tabletop(canvas,terrain,handlers){
  const camera=new T.PerspectiveCamera(36,innerWidth/innerHeight,.035,80);
  const focus=new T.Vector3(),dest=new T.Vector3(),lock=new T.Vector3();
  let tracking=null,trackAngle=0;
  const aim=new T.Vector2(),drift=new T.Vector2();
  let distance=18.8,zoom=18.8,pitch=62,tilt=62,yaw=0,azimuth=0,atOverview=false,multi=null;
  const held=new Set(),ray=new T.Raycaster(),pointer=new T.Vector2();
  function resize(){
    camera.aspect=(canvas.clientWidth||innerWidth)/(canvas.clientHeight||innerHeight);
    camera.updateProjectionMatrix();
    if(atOverview)overview();
  }
  function chartDistance(){
    const width=18.75/camera.aspect+.65;
    const short=innerHeight<510?15.9*innerHeight/Math.max(165,innerHeight-144):0;
    return Math.min(52,Math.max(19.8,Math.min(23,30/camera.aspect),width,short));
  }
  function clamp(){
    dest.x=T.MathUtils.clamp(dest.x,-5.68,5.68);dest.z=T.MathUtils.clamp(dest.z,-5.55,5.55);
    if(tracking&&!tracking.parent){
      // A convoy replaces the walking group while it is loaded. Keep the
      // same band centred through either change of model and subject size.
      const previous=tracking;
      tracking=previous.userData.band?handlers.track(previous.userData.band):null;
      if(tracking&&!!tracking.userData.axles!==!!previous.userData.axles){
        const ratio=zoom/cameraRange(previous,camera.aspect);
        zoom=cameraRange(tracking,camera.aspect)*T.MathUtils.clamp(ratio,.9,2);
        tilt=tracking.userData.axles?9.2:4.2;
      }
    }
    zoom=T.MathUtils.clamp(zoom,tracking?.userData.axles?.4:.064,Math.max(23,chartDistance()));
    if(tracking){
      // Ease into a three-quarter view on reaching camp. If the player
      // has orbited independently, respect the framing they chose.
      const d=tracking.userData;
      if(!d.axles&&Number.isFinite(d.angle)&&d.angle!==trackAngle){
        if(Math.cos(azimuth-trackAngle)>.99999)
          azimuth=d.angle+Math.round((yaw-d.angle)/(Math.PI*2))*Math.PI*2;
        trackAngle=d.angle;
      }
      dest.copy(tracking.position);dest.y+=tracking.userData.axles?.087:chest(zoom);
    }else dest.y=ground(dest.x,dest.z)*Math.min(1,6/zoom)+.016*(1-T.MathUtils.smoothstep(zoom,.12,.55));
    tilt=T.MathUtils.clamp(tilt,1.5,73);
  }
  function north(){
    // Set the nearest full turn, so resetting north never spins through a full circle.
    azimuth=Math.round(yaw/(Math.PI*2))*Math.PI*2;
  }
  function overview(immediate=false){
    tracking=null;atOverview=true;north();
    dest.set(0,0,.67);zoom=chartDistance();tilt=64;
    clamp();if(immediate){yaw=azimuth=0;focus.copy(dest);pitch=tilt;distance=zoom;update(0)}
  }
  function arrivalTilt(id,pitch){
    if(zoom<.65||zoom>3.88||pitch>=42)return pitch;
    const si=Math.sin(azimuth),co=Math.cos(azimuth);
    // A cliff just in front of a band can hide the entire base while a
    // centre-line ray still reaches the settlement. Check the bases at
    // framing time only, leaving free orbit and tracking under user control.
    for(let phi=pitch;phi<43;phi+=2){
      const horizontal=zoom*Math.cos(phi*Math.PI/180),h=dest.y+zoom*Math.sin(phi*Math.PI/180);
      const x=dest.x+horizontal*si,z=dest.z+horizontal*co;
      let hidden=false;
      for(const [a,b] of berths[id].slice(0,2)){
        const y=ground(a,b)+.016;
        for(let k=1;k<21&&!hidden;k++){
          const t=k/21;
          for(const side of [-.059,0,.059]){
            const px=(a+co*side)*(1-t)+x*t,pz=(b-si*side)*(1-t)+z*t;
            if(ground(px,pz)+Math.min(.06,.103*t)>y*(1-t)+h*t){hidden=true;break}
          }
        }
      }
      if(!hidden)return phi;
    }
    return 43;
  }
  function center(id,d=4.7,immediate=false){
    tracking=null;atOverview=false;
    if(!centers[id])return;
    dest.copy(worldPoint(id));zoom=d;tilt=d<2?21:d<3.9?35:d<8?47:58;
    dest.x+=d*.01;dest.z+=d*.023;clamp();tilt=arrivalTilt(id,tilt);
    if(immediate){yaw=azimuth=0;focus.copy(dest);distance=zoom;pitch=tilt;update(0)}
  }
  function plan(from,to,box){
    const shot=orderFrame({width:canvas.clientWidth,height:canvas.clientHeight,box,
      yaw:azimuth,fov:camera.fov,ground,from:worldPoint(from,.26),to:worldPoint(to,.105)});
    if(!shot)return;
    tracking=null;atOverview=false;
    dest.set(shot.x,0,shot.z);zoom=shot.distance;tilt=shot.tilt;clamp();
  }
  function follow(obj,immediate=false){
    if(!obj)return;
    atOverview=false;tracking=obj;lock.copy(obj.position);zoom=cameraRange(obj,camera.aspect);tilt=obj.userData.axles?9.2:4.2;
    const angle=obj.userData.axles?.63:obj.userData.angle;
    trackAngle=angle;
    azimuth=angle+Math.round((yaw-angle)/(Math.PI*2))*Math.PI*2;
    clamp();
    if(immediate){focus.copy(dest);distance=zoom;pitch=tilt;yaw=azimuth;update(0)}
  }
  // Keep the tracked figure in the uncovered part of the glass, including
  // in landscape. A small change of gaze preserves the physical lens.
  function compose(box){
    aim.set(0,0);
    if(!box||!tracking)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const span=Math.tan(camera.fov*Math.PI/360);
    if(w&&h)aim.set(Math.atan((box.top+box.bottom-h)*span/h),
      Math.atan((box.left+box.right-w)*span/h));
  }
  function changeZoom(delta){atOverview=false;zoom*=delta;if(zoom>3.5)tracking=null;tilt+=Math.log(delta)*10.5;clamp()}
  function moving(){
    if(interacting()||drift.distanceToSquared(aim)>1e-6)return true;
    if(held.size&&handlers.enabled()){
      for(const code of held)if(/^Key[WASDZXQE]$/.test(code))return true;
    }
    const threshold=.001*distance;
    return Math.abs(distance-zoom)>threshold||Math.abs(pitch-tilt)>.065||
      Math.abs(yaw-azimuth)>.001||focus.distanceToSquared(dest)>threshold*threshold;
  }
  function update(dt,seconds=dt){
    if(handlers.enabled()){
      const speed=dt*zoom*.45;
      const dx=(held.has('KeyD')-held.has('KeyA'))*speed,dz=(held.has('KeyS')-held.has('KeyW'))*speed;
      if(dx||dz){tracking=null;atOverview=false}
      dest.x+=Math.cos(yaw)*dx+Math.sin(yaw)*dz;
      dest.z+=Math.cos(yaw)*dz-Math.sin(yaw)*dx;
      if(held.has('KeyZ'))azimuth-=dt*1.45;
      if(held.has('KeyX'))azimuth+=dt*1.45;
      if(held.has('KeyQ'))tilt-=30*dt;
      if(held.has('KeyE'))tilt+=30*dt;
    }
    clamp();
    // Keep held-key inputs bounded without prolonging the glide by
    // several seconds on a slower software renderer.
    const damp=1-Math.exp(-seconds*9.1);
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
      // The marker at the centre is narrower than the town behind it.
      // Check both sides of an approaching city as well as the central ray.
      // Tracking a band retains its low sightline down the road.
      const span=tracking?0:.26*T.MathUtils.smoothstep(distance,.31,.89);
      const ux=Math.cos(yaw)*span,uz=-Math.sin(yaw)*span;
      for(let i=2;i<=24;i++){
        const k=i/24,px=focus.x+dx*k,pz=focus.z+dz*k;
        let surface=ground(px,pz);
        if(span>0){
          const q=1.-k;
          for(const s of [-1,-.55,.55,1]){
            const h=ground(px+ux*q*s,pz+uz*q*s);
            surface=Math.max(surface,Math.min(h+.026*k,focus.y+distance*k*.81));
          }
        }
        const y=surface+Math.min(.064,distance*.107)*k*k;
        eye.y=Math.max(eye.y,focus.y+(y-focus.y)/k);
      }
    }
    if(!tracking)aim.set(0,0);
    drift.lerp(aim,damp);
    camera.lookAt(focus);
    if(drift.lengthSq()>1e-9){camera.rotateY(drift.y);camera.rotateX(drift.x)}
    camera.updateMatrixWorld();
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
  // Invert the perspective projection onto a plane through the focus.
  // Lock the original two-finger midpoint as zoom or heading changes.
  function anchor(at){
    const scale=2*Math.tan(T.MathUtils.degToRad(camera.fov/2))/canvas.clientHeight;
    const dy=(at.y-canvas.clientHeight/2)*scale,dx=(at.x-canvas.clientWidth/2)*scale;
    const r=T.MathUtils.degToRad(tilt);
    const k=zoom/Math.max(.33,Math.sin(r)+dy*Math.cos(r));
    const x=k*dx*Math.sin(r),z=k*dy;
    return new T.Vector3(x*Math.cos(azimuth)+z*Math.sin(azimuth),0,z*Math.cos(azimuth)-x*Math.sin(azimuth));
  }
  const interacting=boardGestures(canvas,handlers.markers,{
    enabled:handlers.enabled,clearHover:()=>handlers.hover(null),hover:e=>handlers.hover(cast(e,false),e),
    tap(e,pin){
      const hit=pin?{region:pin}:cast(e,true);
      if(hit)handlers.select(hit);
    },
    startDrag:(shift,touch)=>({orbit:shift||touch&&!!tracking,origin:dest.clone(),azimuth,tilt,yaw}),
    move(drag,dx,dy){
      atOverview=false;
      if(drag.orbit){
        azimuth=drag.azimuth-dx*.007;tilt=drag.tilt+dy*.14;
      }else{
        tracking=null;const d=zoom*.65/canvas.clientHeight,orthogonal=dy/Math.max(.15,Math.sin(pitch*Math.PI/180));
        dest.x=drag.origin.x-(dx*Math.cos(drag.yaw)+orthogonal*Math.sin(drag.yaw))*d;
        dest.z=drag.origin.z-(orthogonal*Math.cos(drag.yaw)-dx*Math.sin(drag.yaw))*d;
      }
    },
    startPinch(p){
      multi={p,zoom,tilt,lock:tracking||tilt<16?null:dest.clone().add(anchor(p))};
    },
    pinch(p,da){
      atOverview=false;
      const ratio=multi.p.span/p.span;
      zoom=multi.zoom*ratio;
      if(zoom>3.5)tracking=null;
      tilt=multi.tilt+(p.y-multi.p.y)*.135+Math.log(ratio)*10.5;
      azimuth+=da;clamp();
      if(!tracking&&multi.lock){
        dest.copy(multi.lock).sub(anchor({x:p.x,y:multi.p.y}));
        if(zoom>17)dest.lerp(new T.Vector3(0,0,.67),T.MathUtils.smoothstep(zoom,17,chartDistance()));
        clamp();
      }
    }
  });
  canvas.addEventListener('dblclick',e=>{if(e.sourceCapabilities?.firesTouchEvents)return;const hit=cast(e,true);if(hit&&handlers.enabled()){if(hit.band)follow(handlers.track(hit.band));else center(hit.region,2.14)}});
  addEventListener('keydown',e=>{
    if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return;
    if(handlers.enabled())held.add(e.code);
  });
  addEventListener('keyup',e=>held.delete(e.code));
  addEventListener('blur',()=>held.clear());
  resize();overview(true);
  function following(id){return !!id&&tracking?.userData.band===id}
  return {camera,update,screen,resize,interacting,moving,center,plan,compose,follow,following,overview,north,changeZoom,get yaw(){return yaw},get distance(){return distance},get pitch(){return pitch}};
}
