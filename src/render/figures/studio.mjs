import {graphicsDevice} from '../resolution.mjs';
import * as T from '../../../vendor/three.module.min.js';

// A compact portrait light rig. The same glTF-style physical materials work
// in the warm evening light of the tabletop and here under a broad key.
export function studioLights(scene){
  scene.add(new T.HemisphereLight(0xffefd8,0xcabbab,1.05));
  const directional=(x,y,z,hue,value)=>{
    const l=new T.DirectionalLight(hue,value);l.position.set(x,y,z);scene.add(l);return l;
  };
  const key=directional(-126,156,104,0xffe1b6,2.7);
  const rim=directional(132,80,-95,0xff9b45,4.72);
  const fill=directional(66,18,80,0x9bc5eb,.96);
  directional(-52,32,-100,0xdceeff,2.2);
  return {key,rim,fill};
}

import {reflections} from '../probes.mjs';
import {equipmentStyle} from './kit.mjs';
import {survivor} from './survivor.mjs';
import {equipmentFinish} from './finish.mjs';

export function portraitStudio(){
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-label','3D survivor. Drag to turn, scroll to zoom.');
  canvas.tabIndex=0;
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  const gl=renderer.getContext(),{software}=graphicsDevice(gl);
  renderer.setPixelRatio(software?1:Math.min(1.75,devicePixelRatio));
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.075;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.4,1000);
  const {key}=studioLights(scene);
  const probe=reflections(scene,()=>redraw());
  probe.use('sunset',.86);
  key.castShadow=true;key.position.set(-126,248,104);key.target.position.set(0,104,0);scene.add(key.target);
  Object.assign(key.shadow.camera,{top:95,bottom:-110,left:-109,right:109,near:2,far:450});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(software?1024:2048,software?1024:2048);
  key.shadow.bias=-.0004;key.shadow.normalBias=.23;
  const mat=equipmentFinish(),stand=new T.Group();
  scene.add(stand);
  for(const [y,r,h,c] of [[-2,42,4,0x3c3b34],[-4.55,43,1.1,0xca9245],[-7,44,4.55,0x222523]]){
    const m=new T.Mesh(new T.CylinderGeometry(r-.8,r,h,72),new T.MeshStandardMaterial({color:c,roughness:.6,metalness:.34}));
    m.position.y=y;m.receiveShadow=true;stand.add(m);
  }
  let figure=null,visible=false,drag=null,frames=0,dirty=0,rotation=-.42,tilt=.065,zoom=0,prev=0,frameId=0,stage;
  const minimal=matchMedia('(prefers-reduced-motion: reduce)');
  let running=false,walking=false,elapsed=0,controls=null;
  const tally={bones:0,skins:0};
  function showMotion(){
    if(!controls)return;
    for(const name of ['march','watch']){
      controls.querySelector('[data-do="turn:'+name+'"]').setAttribute('aria-pressed',String((name==='march')===walking));
    }
    controls.querySelector('[data-do="turn:motion"]').textContent=running?'Pause':'Play';
  }
  function clean(){
    if(!figure)return;
    figure.removeFromParent();
    const owned=new Set();
    figure.traverse(m=>{
      if(m.isSkinnedMesh)owned.add(m.skeleton);
      if(m.geometry)owned.add(m.geometry);
      if(m.material&&m.material!==mat&&!m.material.userData.keep)owned.add(m.material);
    });
    for(const asset of owned)asset.dispose();
    figure=null;
  }
  function draw(now){
    frameId=0;
    if(!visible||!figure||!stage?.isConnected)return;
    if(!document.hidden&&(dirty||now-prev>(software?78:32))){
      const rect=stage.getBoundingClientRect();
      const w=Math.round(rect.width),h=Math.round(rect.height);
      if(w>0&&h>0){
        const ratio=renderer.getPixelRatio();
        if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
        camera.aspect=w/h;camera.updateProjectionMatrix();
        const hero=zoom===0,{bird,look}=figure.userData.style;
        const dist=look==='witch'?(hero?Math.max(545,368/camera.aspect):zoom===1?Math.max(312,251/camera.aspect):Math.max(181,163/camera.aspect)):
          look?(hero?Math.max(look==='oracle'?516:474,(look==='rose'?306:327)/camera.aspect):
          zoom===1?Math.max(271,201/camera.aspect):Math.max(126,114/camera.aspect)):bird?(hero?Math.max(481,404/camera.aspect):zoom===1?Math.max(252,206/camera.aspect):Math.max(136,112/camera.aspect)):
          hero?Math.max(449,242/camera.aspect):zoom===1?Math.max(226,263/camera.aspect):Math.max(111,101/camera.aspect);
        const target=look==='witch'?[102,143,174][zoom]:look?(hero?(look==='oracle'?102:91):zoom===1?135:166):bird?[85,119,149][zoom]:hero?86:zoom===1?134:162;
        const forward=bird?[-4,20,34][zoom]:!look&&zoom===1?10:0;
        const x=look==='rose'&&hero?-10:forward*Math.sin(rotation),z=forward*Math.cos(rotation);
        camera.position.set(x,target+dist*Math.sin(tilt),z+dist*Math.cos(tilt));camera.lookAt(x,target,z);
        figure.rotation.y=rotation;
        // Advance by animation time, never simulation time. Limit skips
        // when a software renderer or restored tab misses several frames.
        if(running&&prev)elapsed+=Math.min(.095,Math.max(0,(now-prev)/1000));
        figure.userData.pose(elapsed,walking?1:0);
        renderer.render(scene,camera);frames++;prev=now;
      }
      dirty=0;
    }
    if(running)frameId=requestAnimationFrame(draw);
  }
  function redraw(){
    dirty=1;
    if(visible&&!frameId)frameId=requestAnimationFrame(draw);
  }
  const reset=()=>{
    const look=figure?.userData.style.look;
    rotation=look==='rose'?0:look==='mohawk'?.26:look==='halo'?.11:-.42;tilt=look==='rose'?0:.065;zoom=0;
  };
  const observer=new ResizeObserver(redraw);
  canvas.addEventListener('pointerdown',e=>{
    e.stopPropagation();canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,rotation,tilt};
    canvas.classList.add('turning');
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return;
    rotation=drag.rotation+.014*(e.clientX-drag.x);
    tilt=T.MathUtils.clamp(drag.tilt+(e.clientY-drag.y)*.006,-.24,.43);redraw();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;canvas.classList.remove('turning')});
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();e.stopPropagation();
    zoom=T.MathUtils.clamp(zoom-Math.sign(e.deltaY),0,2);redraw();
  },{passive:false});
  function control(action){
    if(['motion','step','watch','march'].includes(action)){
      if(action==='motion')running=!running;
      if(action==='step'){running=false;elapsed+=1/24}
      if(action==='watch'||action==='march'){
        walking=action==='march';elapsed=walking?.24:0;
        running=running||!minimal.matches;
      }
      prev=0;showMotion();
    }else if(action==='reset')reset();
    else if(action==='left'||action==='right')rotation+=(action==='left'?-1:1)*.71;
    else if(['whole','kit','head'].includes(action))zoom=['whole','kit','head'].indexOf(action);
    redraw();
  }
  canvas.addEventListener('keydown',e=>{
    const command=({ArrowLeft:'left',ArrowRight:'right',Home:'reset',ArrowUp:'head',ArrowDown:'whole',' ':'motion','.':'step',m:'march',w:'watch'})[e.key];
    if(command){e.preventDefault();e.stopPropagation();control(command)}
  });
  function attach(el,b){
    const appearing=!visible,preview=el.parentElement.querySelector('.preview-bar');
    const transition=appearing||!!controls!==!!preview;
    visible=true;stage=el;controls=preview;
    const style=equipmentStyle(b);
    if(figure?.userData.style.key!==style.key){
      const prev=figure?.userData.style.look;
      clean();figure=survivor(b,mat);scene.add(figure);
      tally.bones=tally.skins=0;
      figure.traverse(o=>{
        if(o.isSkinnedMesh)tally.skins++;
        if(o.isBone||o.userData.pivot)tally.bones++;
      });
      if(style.look!==prev)reset();
    }
    if(transition){
      reset();elapsed=prev=0;walking=false;
      running=!minimal.matches&&(!software||!!controls);
    }
    showMotion();
    el.append(canvas);observer.disconnect();observer.observe(el);redraw();
  }
  function hide(){
    visible=false;running=false;drag=controls=null;observer.disconnect();canvas.remove();
    if(frameId)cancelAnimationFrame(frameId);frameId=0;
  }
  const stats=()=>({frames,visible,rotation,tilt,zoom,motion:{...tally,running,walking,elapsed},model:figure?.userData.style.key,ink:!!figure?.userData.style.ink,webgl2:gl instanceof WebGL2RenderingContext,
    triangles:renderer.info.render.triangles,draws:renderer.info.render.calls,shaders:renderer.info.programs.length,
    programsOK:renderer.info.programs.every(p=>!p.diagnostics||p.diagnostics.runnable),
    width:canvas.width,height:canvas.height,glError:gl.getError()});
  return {attach,hide,control,stats,dispose(){hide();clean();probe.dispose();mat.dispose();key.shadow.dispose();renderer.dispose()}};
}
