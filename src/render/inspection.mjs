import * as T from '../../vendor/three.module.min.js';
import {REGIONS} from '../sim/canon_texas.mjs';
import {place} from './places.mjs';
import {centers,townScale,ground} from './geo.mjs';
import {lit,surface} from './miniatures.mjs';
const {clamp}=T.MathUtils;

// Keep exactly the same floor heights as the site on the campaign board.
// An annular band below the cut surface carries a brass survey scale.
function platform(id){
  const [x,z]=centers[id],size=townScale[id],seat=ground(x,z);
  const y=(u,v)=>(ground(x+u*size,z+v*size)-seat)/size;
  const colors=[],points=[],indices=[],steps=80,rings=20;
  const soil=new T.Color(0x62513b),loam=new T.Color(0x403824),brass=new T.Color(0xc88d43);
  const edge=new T.Color(0x362c20);
  for(let i=0;i<=rings+3;i++){
    const k=i-rings,r=.17*Math.min(i/rings,1)-(k===2?.0005:k===3?.005:0);
    for(let j=0;j<steps;j++){
      const angle=j*Math.PI*2/steps,u=r*Math.cos(angle),v=r*Math.sin(angle);
      const h=y(u,v),height=k===1?-.035:k===2?-.041:k===3?-.047:h-.001;
      const grain=.59+.26*Math.sin((u+v)*721)+.16*Math.cos(v*607-u*45);
      const c=k>0?(k===2||k===1&&j%5===0?brass:edge):soil.clone().lerp(loam,grain);
      const n=points.length/3;
      points.push(u,height,v);
      colors.push(c.r,c.g,c.b);
      if(i){
        const next=j+1===steps?n-steps+1:n+1;
        indices.push(n-steps,next,n,next-steps,next,n-steps);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  const desk=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.89}));
  desk.userData.owned=true;desk.receiveShadow=true;return desk;
}

export function inspection(){
  const canvas=document.createElement('canvas');
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','Work site in 3D. Drag or use arrows to turn.');
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
  const slow=!!(ext&&/swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.007,6);
  const light=new T.DirectionalLight(0xffe1ac,3.6);
  light.position.set(-.32,.41,.26);light.castShadow=true;light.shadow.mapSize.set(768,768);
  const sh=light.shadow;
  Object.assign(sh.camera,{left:-.25,right:.25,bottom:-.25,top:.25,near:.08,far:2});
  sh.camera.updateProjectionMatrix();sh.bias=-.00028;sh.normalBias=.00041;
  const rim=new T.DirectionalLight(0xffab4f,3.22);rim.position.set(.4,.11,-.44);
  const fill=new T.DirectionalLight(0xa4d7ff,1.27);fill.position.set(.33,.18,.39);
  scene.add(new T.HemisphereLight(0xffefd8,0xb79776,1.31),light,rim,fill);
  const keyLight=new T.PointLight(0xffa940,.00298,.21,1.8);
  scene.add(keyLight);
  const clock={value:0},at=new T.Vector3();
  let model,base,region='',status='',yaw=.42,pitch=.34,drag,visible=false,last=0,job=0,dirty=false,frames=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function disposePart(item){
    if(!item)return;
    item.removeFromParent();
    item.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.userData.owned)o.geometry.dispose();
      if(o.material&&!o.material.userData.keep&&o.material!==surface&&o.material!==lit)o.material.dispose();
    });
  }
  function draw(now){
    job=0;
    if(!visible||!canvas.isConnected||!model)return;
    if(!document.hidden&&(dirty||!reduce.matches&&now-last>(slow?245:34))){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const ratio=renderer.getPixelRatio();
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
      // Allow for the foreshortened front edge and the height of the
      // tallest mast. Keep the table's underside inside frame while orbiting.
      const mast=REGIONS[region].site==='relay',rise=Math.sin(pitch);
      const focus=(mast?.08:.057)*(1-rise*.94);
      const distance=Math.max((mast?.868:.784)+.081*rise,.897*h/w);
      cam.aspect=w/h;cam.updateProjectionMatrix();
      cam.position.set(distance*Math.sin(yaw)*Math.cos(pitch),focus+distance*rise,distance*Math.cos(yaw)*Math.cos(pitch));
      cam.lookAt(0,focus,0);
      if(!reduce.matches)clock.value+=clamp((now-last)/1000,0,.26);
      last=now;dirty=false;
      model.userData.updatePlace(clock.value,at,.5);
      keyLight.visible=!!model.userData.lantern;
      if(keyLight.visible)keyLight.position.copy(model.userData.lantern).divideScalar(townScale[region]);
      renderer.render(scene,cam);frames++;canvas.dataset.frame=String(frames);
    }
    if(!reduce.matches)job=requestAnimationFrame(draw);
  }
  function show(){dirty=true;if(visible&&!job)job=requestAnimationFrame(draw)}
  function turn(x,y=0){yaw+=x;pitch=clamp(pitch+y,.078,1.33);show()}
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];canvas.classList.add('turning');
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return;
    turn((drag[0]-e.clientX)*.013,(e.clientY-drag[1])*.009);drag=[e.clientX,e.clientY];
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;canvas.classList.remove('turning')});
  canvas.addEventListener('keydown',e=>{
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();e.stopPropagation();
    turn((e.key==='ArrowLeft')*.4-(e.key==='ArrowRight')*.4,(e.key==='ArrowUp')*.14-(e.key==='ArrowDown')*.14);
  });
  const resize=new ResizeObserver(show);
  function attach(el,id,mode){
    if(region!==id||status!==mode){
      disposePart(model);
      if(region!==id){disposePart(base);base=platform(id);scene.add(base);yaw=.42;pitch=.34}
      region=id;status=mode;frames=0;
      const vault=mode.startsWith('vault-')?mode.slice(6):null;
      model=place(id,null,vault?{}:{field:{status}},clock,vault);
      model.position.set(0,0,0);scene.add(model);
      canvas.dataset.frame='0';canvas.dataset.mode=mode;
    }
    visible=true;el.append(canvas);resize.disconnect();resize.observe(el);show();
  }
  function hide(){
    visible=false;
    if(job)cancelAnimationFrame(job);
    job=0;resize.disconnect();canvas.remove();
  }
  return {attach,hide,turn,stats:()=>({region,status,frames,yaw,pitch,visible,glError:gl.getError(),
    triangles:renderer.info.render.triangles,programsOK:renderer.info.programs?.every(p=>!p.diagnostics||p.diagnostics.runnable)})};
}
