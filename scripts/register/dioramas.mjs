// Display the game meshes above the small piece of terrain that supports them.
// One renderer is reused for every district, work site and truck.
import * as T from '../../vendor/three.module.min.js';
import {place} from '../../src/render/places.mjs';
import {squad,surface,lit} from '../../src/render/miniatures.mjs';
import {townScale,centers,ground} from '../../src/render/geo.mjs';
import {suspend} from '../../src/render/suspension.mjs';
import {graphicsDevice} from '../../src/render/resolution.mjs';

const clamp=T.MathUtils.clamp;
function platform(id,radius){
  const [x,z]=id?centers[id]:[0,0],dy=id?ground(x,z):0,u=id?townScale[id]:1;
  const seat=(a,b)=>id?(ground(x+a*u,z+b*u)-dy)/u:0;
  const soil=new T.Color(0x766149),earth=new T.Color(0x382c21),brass=new T.Color(0xaf7c35);
  const rim=new T.Color(0x282924),edge=new T.Color(0x4c3920),p=[],c=[],ix=[];
  const seg=160,rings=40;
  for(let ring=0;ring<=rings+4;ring++)for(let j=0;j<seg;j++){
    const band=ring-rings,t=j/seg*Math.PI*2;
    const r=band<=0?radius*ring/rings:radius-[0,0,.0007,.0007,.006][band];
    const a=r*Math.cos(t),b=r*Math.sin(t);
    const h=band<=0?seat(a,b)-.00075:-[0,.021,.022,.024,.036][band];
    const grain=.52+.22*Math.sin(a*2971+b*217)+.12*Math.cos(b*679-a*115);
    const color=band>0?(band===3||band===1&&j%10===0?brass:band===2?edge:rim):
      (ring===rings&&j%4===0?brass:soil.clone().lerp(earth,grain));
    const n=p.length/3;
    p.push(a,h,b);c.push(color.r,color.g,color.b);
    if(ring>0){
      const next=j===seg-1?n-seg+1:n+1;
      ix.push(n-seg,next,n,next-seg,next,n-seg);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  geo.setIndex(ix);geo.computeVertexNormals();
  const base=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.93}));
  base.receiveShadow=true;base.userData.owned=true;
  return base;
}
// A district is made of many InstancedMesh batches. Fit each instance,
// including towers, cranes and axle groups, instead of the unscaled archetype.
function envelope(model,radius){
  const points=[],corner=new T.Vector3(),local=new T.Matrix4(),matrix=new T.Matrix4();
  model.updateMatrixWorld(true);
  model.traverseVisible(part=>{
    if(!part.isMesh||part.material?.transparent)return;
    if(!part.geometry.boundingBox)part.geometry.computeBoundingBox();
    const b=part.geometry.boundingBox;
    if(b.isEmpty())return;
    for(let i=0;i<(part.isInstancedMesh?part.count:1);i++){
      if(part.isInstancedMesh){part.getMatrixAt(i,local);matrix.multiplyMatrices(part.matrixWorld,local)}
      else matrix.copy(part.matrixWorld);
      for(let c=0;c<8;c++){
        corner.set(c&1?b.max.x:b.min.x,c&2?b.max.y:b.min.y,c&4?b.max.z:b.min.z).applyMatrix4(matrix);
        // Ignore below-ground stilts attached to buildings on uneven land.
        points.push(corner.x,Math.max(-.036,corner.y),corner.z);
      }
    }
  });
  for(let i=0;i<64;i++){
    const x=radius*Math.cos(i*Math.PI/32),z=radius*Math.sin(i*Math.PI/32);
    points.push(x,0,z,x,-.036,z);
  }
  return new Float32Array(points);
}
function fit(camera,points,state){
  const tangent=Math.tan(T.MathUtils.degToRad(camera.fov*.5));
  const scaleX=1/(.92*camera.aspect*tangent),scaleY=1/(.885*tangent);
  const cy=Math.cos(state.yaw),sy=Math.sin(state.yaw),cp=Math.cos(state.pitch),sp=Math.sin(state.pitch);
  // An orthonormal basis pointing towards the viewer. Solve for the nearest
  // perspective camera that leaves both top and bottom margins intact.
  let horizontal=0,upper=0,lower=0;
  for(let i=0;i<points.length;i+=3){
    const x=points[i],y=points[i+1],z=points[i+2],along=x*sy+z*cy;
    const depth=along*cp+y*sp,lift=y*cp-along*sp;
    horizontal=Math.max(horizontal,depth+Math.abs(x*cy-z*sy)*scaleX);
    upper=Math.max(upper,depth+lift*scaleY);
    lower=Math.max(lower,depth-lift*scaleY);
  }
  const distance=Math.max(horizontal,(upper+lower)/2)/state.zoom;
  const offset=(upper-lower)/(2*scaleY);
  const target=new T.Vector3(-sy*sp,cp,-cy*sp).multiplyScalar(offset);
  camera.position.set(distance*sy*cp,distance*sp,distance*cy*cp).add(target);
  camera.lookAt(target);camera.updateMatrixWorld();
  state.focus={distance,offset,samples:points.length/3};
}
function discard(object){
  if(!object)return;
  object.removeFromParent();
  object.traverse(p=>{
    if(p.isInstancedMesh)p.dispose();
    if(p.userData.owned)p.geometry.dispose();
    if(p.material&&p.material!==surface&&p.material!==lit&&!p.material.userData.keep)p.material.dispose();
  });
}
export function dioramas(canvas,notify){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const gl=renderer.getContext(),{software}=graphicsDevice(gl);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.002,12);
  const sun=new T.DirectionalLight(0xffdda5,3.67),blue=new T.DirectionalLight(0xa5d4ff,1.15);
  sun.position.set(-.48,.64,.36);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-.42,right:.42,bottom:-.42,top:.42,near:.066,far:2});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00023;sun.shadow.normalBias=.00039;
  blue.position.set(.33,.16,.47);
  const rim=new T.DirectionalLight(0xffb453,3.47);rim.position.set(.45,.14,-.46);
  const lantern=new T.PointLight(0xff9a32,.0029,.234,1.83);
  scene.add(new T.HemisphereLight(0xe6f0ff,0xb38c68,1.34),sun,rim,blue,lantern);
  const clock={value:0},at=new T.Vector3(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const state={id:'',mode:'',frames:0,yaw:0,pitch:0,zoom:1,running:false,spin:false};
  let truck=false,model,base,drag,visible=false,dirty=false,raf=0,last=0,bounds;
  function reset(){
    Object.assign(state,{yaw:truck?.64:.47,pitch:truck?.18:.41,zoom:1,spin:false});
  }
  function draw(now){
    raf=0;
    if(!visible||!canvas.isConnected||document.hidden||!model)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=renderer.getPixelRatio();
    if(!w||!h)return;
    if(dirty||now-last>(software?165:32)){
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
      const dt=clamp((now-last)/1000,0,.12);
      if(state.spin)state.yaw+=dt*.35;
      if(state.running)clock.value+=dt;
      if(truck)suspend(model,()=>0,0,state.running?dt*.14:0);
      else model.userData.updatePlace(clock.value,at,.5);
      if(dirty||state.spin){
        cam.aspect=w/h;cam.updateProjectionMatrix();fit(cam,bounds,state);
      }
      renderer.render(scene,cam);state.frames++;canvas.dataset.frame=String(state.frames);
      last=now;dirty=false;
    }
    if(state.running||state.spin)raf=requestAnimationFrame(draw);
  }
  function refresh(){dirty=true;if(visible&&!raf)raf=requestAnimationFrame(draw)}
  const observe=new ResizeObserver(refresh);observe.observe(canvas);
  document.addEventListener('visibilitychange',refresh);
  function show(item,kind,mode){
    discard(base);discard(model);clock.value=0;
    truck=kind==='convoys';
    const id=item.id,seat=mode.startsWith('capital-')||mode.startsWith('built-');
    const owner=mode.slice(mode.indexOf('-')+1);
    const town=seat?{owner,buildings:mode.startsWith('built-')?['walls','farm','cistern','workshop']:[]}:null;
    const location=item.station?{field:{status:mode}}:{wreck:item.wreck};
    model=truck?squad(id,true,mode):place(id,town,location,clock,mode.startsWith('vault-')?owner:null);
    model.position.set(0,0,0);
    if(truck)suspend(model,()=>0,0,0);
    else model.userData.updatePlace(0,at,.5);
    const radius=truck?.152:seat?.266:.181;
    bounds=envelope(model,radius);
    base=platform(truck?null:id,radius);scene.add(base,model);
    lantern.visible=!!model.userData.lantern;
    if(lantern.visible)lantern.position.copy(model.userData.lantern).divideScalar(townScale[id]);
    if(state.id!==id||state.mode!==mode)reset();
    Object.assign(state,{id,mode,frames:0,running:!reduced.matches&&!software});
    canvas.dataset.frame='0';visible=true;last=0;refresh();notify(state);
  }
  function act(key){
    if(key==='reset')reset();
    if(key==='play')state.running=!state.running;
    if(key==='spin')state.spin=!state.spin;
    if(key==='left'||key==='right')state.yaw+=key==='left'?-.5:.5;
    if(key==='closer'||key==='farther')state.zoom=clamp(state.zoom*(key==='closer'?1.22:.82),.71,2.7);
    refresh();notify(state);
  }
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];
    state.spin=false;canvas.classList.add('turning');notify(state);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return;
    state.yaw+=(drag[0]-e.clientX)*.012;
    state.pitch=clamp(state.pitch+(e.clientY-drag[1])*.01,.06,1.44);
    drag=[e.clientX,e.clientY];refresh();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;canvas.classList.remove('turning')});
  canvas.addEventListener('wheel',e=>{e.preventDefault();act(e.deltaY>0?'farther':'closer')},{passive:false});
  const hide=()=>{visible=false;drag=null;if(raf)cancelAnimationFrame(raf);raf=0};
  return {show,act,hide,stats:()=>({...state,elapsed:clock.value,triangles:renderer.info.render.triangles,
    draws:renderer.info.render.calls,glError:gl.getError(),programsOK:renderer.info.programs.every(p=>!p.diagnostics||p.diagnostics.runnable)})};
}
