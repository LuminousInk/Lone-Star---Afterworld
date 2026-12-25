import {graphicsDevice} from '../../resolution.mjs';
import {T,PI} from './forge.mjs';
import {makeLook,looks} from './index.mjs';
import {illustratedFinish,strokes} from './ink.mjs';
import {illustration,reference} from './rose/illustration.mjs';
import {applyVisibility} from '../visibility.mjs';
import {abrasion} from '../../abrasion.mjs';
import {equipmentFinish} from '../finish.mjs';
import {studioLights} from '../studio.mjs';

const origins={scout:-.33,mohawk:.29,rose:0,halo:.13,oracle:-.438,
  t51:-.494,patrol:-.47,foundry:-.52,recon:-.45,flint:-.27,marshal:-.29,ribbon:.12,witch:-.41,duelist:-.49,ranger:-.39,warden:-.35};
const clamp=T.MathUtils.clamp;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// Independent of the simulation, including its PRNGs. The catalogue and
// portable viewer share this camera and the same animated models.
export function stage(canvas,onChange){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  const gl=renderer.getContext(),{software}=graphicsDevice(gl);
  renderer.setPixelRatio(software?1:Math.min(2,devicePixelRatio));
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.074;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.5,2300);
  const {key,fill,rim}=studioLights(scene);
  key.castShadow=true;key.position.set(-139,259,175);key.target.position.set(0,96,0);scene.add(key.target);
  Object.assign(key.shadow.camera,{top:132,bottom:-137,left:-145,right:145,near:2,far:540});
  key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.00026;key.shadow.normalBias=.109;
  rim.intensity=4.06;fill.intensity=1.54;key.intensity=2.88;
  const floor=new T.Mesh(new T.CircleGeometry(202,64).rotateX(-PI/2),new T.ShadowMaterial({opacity:.55}));
  floor.receiveShadow=true;floor.position.y=-.049;scene.add(floor);
  const prints=new T.OrthographicCamera(-1,1,1,-1,.25,1900);
  // The wardrobe reuses its canvas, but closes its own WebGLRenderer.
  // Share the pixels with the field, never the field's GPU handle. A
  // texture held by a live uniform keeps the renderer disposal listener.
  let tile;
  const surface=()=>tile??=abrasion().clone();
  const paints=[illustratedFinish(surface),equipmentFinish(false,surface),illustration()];
  const events=new AbortController(),pointers=new Map();
  const state={id:'',angle:0,tilt:0,crop:0,material:0,walking:false,spin:false,paused:!!software||reduced(),
    zoom:1,offset:0,frame:0,clock:0};
  const change=()=>onChange({...state});
  let figure,edge,triangles,joints,box,turn,raf=0,last=0,dirty=false,closed=false;
  const body=new T.Vector3(),size=new T.Vector3();
  function clear(){
    if(!figure)return;
    figure.removeFromParent();
    figure.traverse(o=>{if(o.isMesh&&o.material!==edge)o.geometry.dispose()});
    edge.dispose();figure=null;
  }
  function reset(){
    const art=state.id==='rose';
    Object.assign(state,{angle:origins[state.id],tilt:art?0:state.id==='oracle'?.026:.062,crop:art?3:0,zoom:1,offset:0,spin:false});
    if(art)Object.assign(state,{walking:false,paused:true,clock:0});
    box=null;
  }
  function paint(){
    figure.traverse(o=>{
      if(o.material===edge)o.visible=state.material===0;
      else if(o.isMesh)o.material=paints[state.material===0&&state.id==='rose'?2:state.material];
    });
  }
  function select(id){
    if(!(id in looks))return;
    clear();figure=applyVisibility(makeLook(id,paints[state.material],true),{look:id});scene.add(figure);
    triangles=0;joints=0;
    figure.traverse(o=>{if(o.isMesh)triangles+=o.geometry.index.count/3;if(o.userData.pivot)joints++});
    state.id=id;state.clock=0;state.frame=0;
    reset();edge=strokes(figure,id==='rose'?.609:1);paint();
    Object.assign(state,{triangles,joints});
    update();
  }
  function update(){
    dirty=true;change();
    if(!closed&&!raf)raf=requestAnimationFrame(draw);
  }
  function frame(w,h,time){
    const {id,crop,angle,tilt,zoom,offset,walking}=state;
    const aspect=w/h,art=id==='rose'&&crop===3;
    floor.visible=!art;
    if(cam.aspect!==aspect){cam.aspect=aspect;cam.updateProjectionMatrix()}
    figure.rotation.y=angle;
    figure.userData.pose(time,walking?1:0);
    // Use joint-space bounds. Hold the framing across the stride so the
    // camera does not echo the motion of the boots and the crest.
    if(!box||Math.abs(angle-turn)>.001){
      box=new T.Box3().setFromObject(figure);turn=angle;
      box.getCenter(body);box.getSize(size);
    }
    const full=crop===0,close=crop===2,iris=id==='oracle';
    const span=art?Math.max(reference.height,reference.width/aspect):
      full?Math.max(size.y*(walking?1.16:1.093),size.x*1.16/aspect):
      // Iris's relay sits behind the face. Keep its
      // lenses in the portrait and the aerial in the waist-up view.
      iris?(close?Math.max(73,68/aspect):Math.max(151,119/aspect)):
      close?(id==='witch'?Math.max(77,76/aspect):Math.max(56,46/aspect)):
      id==='witch'?Math.max(131,108/aspect):Math.max(104,92/aspect);
    const dist=art?600:.506*span/Math.tan(cam.fov*PI/360)/zoom;
    const y=art?reference.y:full?body.y:
      iris?(close?(walking?169:172):155):close?(id==='rose'?165:id==='witch'?173:walking?162:166):(id==='rose'?137:id==='witch'?149:143);
    const f=close?(iris?-6:id==='rose'?4:3):0;
    const x=art?reference.x:full?body.x:Math.sin(angle)*f,z=close?Math.cos(angle)*f:0;
    const target=clamp(y+offset,7,183);
    const camera=art?prints:cam;
    if(art){
      const v=span/(2*zoom);
      Object.assign(prints,{top:v,bottom:-v,left:-v*aspect,right:v*aspect});prints.updateProjectionMatrix();
    }
    camera.position.set(x,target+dist*Math.sin(tilt),z+dist*Math.cos(tilt));camera.lookAt(x,target,z);
    const radius=clamp(span*.65/zoom,45,145);
    key.target.position.set(x,target,0);key.position.set(x-139,target+162,175);
    Object.assign(key.shadow.camera,{top:radius,bottom:-radius,left:-radius,right:radius});key.shadow.camera.updateProjectionMatrix();
    renderer.shadowMap.enabled=!(id==='rose'&&state.material===0);
    renderer.render(scene,camera);state.frame++;canvas.dataset.frame=String(state.frame);
  }
  // Render the same 3D frame without controls. Copy before the WebGL
  // drawing buffer is released, then restore the original device scale.
  let printing=false;
  function picture(){
    const art=state.crop===3,ink=art&&state.material===0;
    const ratio=renderer.getPixelRatio(),sw=canvas.clientWidth,sh=canvas.clientHeight;
    const scale=1600/Math.max(sw,sh);
    const w=art?958:Math.round(sw*scale),h=art?1280:Math.round(sh*scale);
    const image=document.createElement('canvas');
    image.width=w;image.height=h;
    const g=image.getContext('2d');
    printing=true;
    try{
      renderer.setDrawingBufferSize(w,h,1);frame(w,h,state.clock);
      g.drawImage(canvas,0,0);
    }finally{
      renderer.setDrawingBufferSize(sw,sh,ratio);
      frame(sw,sh,state.clock);
    }
    return {image,ink,id:state.id};
  }
  function release(){
    printing=false;last=performance.now();update();
  }
  function draw(now){
    raf=0;
    if(!figure||closed||printing||!canvas.isConnected)return;
    const play=state.spin||!state.paused;
    if(!document.hidden&&(dirty||now-last>=1000/(software?6:48))){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      const delta=clamp((now-last)*.001,0,software?.127:.065);
      if(w&&h){
        const ratio=renderer.getPixelRatio();
        if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
        if(state.spin)state.angle+=delta*.52;
        if(!state.paused)state.clock+=delta;
        frame(w,h,state.clock);last=now;dirty=false;
      }
    }
    if(play&&!closed)raf=requestAnimationFrame(draw);
  }
  function act(name){
    if(name==='home'||name==='reference'){
      reset();if(name==='reference'){state.material=0;paint()}
    }
    if(state.crop===3&&['turn','front','back','walk','right','left'].includes(name)){state.crop=0;box=null}
    if(name==='turn')state.spin=!state.spin;
    if(name==='paint'){state.material=1-state.material;paint()}
    if(name==='play')state.paused=!state.paused;
    if(name==='walk'){
      state.walking=!state.walking;state.clock=state.walking?.254:0;
      if(!reduced())state.paused=false;
      box=null;
    }
    if(['all','upper','face'].includes(name)){
      state.crop=['all','upper','face'].indexOf(name);state.zoom=1;state.offset=0;
    }
    if(name==='left'||name==='right')state.angle+=(name==='left'?-1:1)*.47;
    if(name==='back')state.angle=PI-(figure.userData.forwardYaw||0);
    if(name==='front')state.angle=-(figure.userData.forwardYaw||0);
    if(name==='step'){state.paused=true;state.clock+=state.walking?.1:.25}
    if(name==='closer'||name==='farther')state.zoom=clamp(state.zoom*(name==='closer'?1.17:.86),.52,3.68);
    update();
  }
  const listen=(tag,fn,opts={})=>canvas.addEventListener(tag,fn,{signal:events.signal,...opts});
  const point=e=>[e.clientX,e.clientY];
  const distance=()=>{
    const [a,b]=[...pointers.values()];
    return Math.max(.01,Math.hypot(a[0]-b[0],a[1]-b[1]));
  };
  listen('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));state.spin=false;update();
  });
  listen('pointermove',e=>{
    const a=pointers.get(e.pointerId);
    if(!a)return;
    const dx=e.clientX-a[0],dy=e.clientY-a[1],two=pointers.size>1;
    const old=two?distance():0;
    pointers.set(e.pointerId,point(e));
    if(two)state.zoom=clamp(state.zoom*distance()/old,.52,3.68);
    if(two||e.shiftKey||e.buttons===2)state.offset=clamp(state.offset+dy*(two?.105:.21)/state.zoom,-181,139);
    else{
      state.angle+=dx*.012;state.tilt=clamp(state.tilt+dy*.0051,-.57,.94);
    }
    update();
  });
  for(const event of ['lostpointercapture','pointerup','pointercancel'])listen(event,e=>pointers.delete(e.pointerId));
  listen('contextmenu',e=>e.preventDefault());
  listen('wheel',e=>{
    e.preventDefault();e.stopPropagation();
    state.zoom=clamp(state.zoom*Math.exp(-.0012*e.deltaY),.52,3.68);update();
  },{passive:false});
  listen('dblclick',()=>act(['upper','face','all','all'][state.crop]));
  const resize=new ResizeObserver(update);resize.observe(canvas);
  const stats=()=>({...state,webgl:gl instanceof WebGL2RenderingContext,glError:gl.getError(),
    programsOK:renderer.info.programs.every(p=>!p.diagnostics||p.diagnostics.runnable),draws:renderer.info.render.calls});
  return {select,act,stats,picture,release,dispose(){
    closed=true;cancelAnimationFrame(raf);events.abort();resize.disconnect();
    clear();floor.geometry.dispose();floor.material.dispose();paints.forEach(m=>m.dispose());
    tile?.dispose();key.shadow.dispose();renderer.resetState();renderer.dispose();
    // Leave the context alive for the next inspection, with a minimal back buffer.
    canvas.width=canvas.height=1;
    delete canvas.dataset.frame;
  }};
}
