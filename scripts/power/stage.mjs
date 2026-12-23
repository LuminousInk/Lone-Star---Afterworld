import {survivor} from '../../src/render/figures/survivor.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {bandsOf} from '../../src/sim/world.mjs';
import {makeLook} from '../../src/render/figures/atelier/index.mjs';
import {T,Forge} from '../../src/render/figures/atelier/forge.mjs';
import {profiles} from '../../src/render/figures/atelier/power/castings.mjs';
import {helmet} from '../../src/render/figures/atelier/power/helmets.mjs';
import {studioLights} from '../../src/render/figures/studio.mjs';
import {equipmentFinish} from '../../src/render/figures/finish.mjs';
import {reflections} from '../../src/render/probes.mjs';
import {bakeFigureShadow} from '../../src/render/figures/occlusion.mjs';
import {imagesReady} from '../../src/render/images.mjs';
const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.05,1800);
const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.07;
const {key,fill,rim}=studioLights(scene);
key.castShadow=true;key.shadow.bias=-.00028;key.shadow.normalBias=.064;key.shadow.mapSize.set(1536,1536);
key.intensity=3.03;fill.intensity=1.64;rim.intensity=4.18;
scene.add(key.target);
reflections(scene).use('sunset',.93);
const mat=equipmentFinish();
const backdrop=document.createElement('canvas'),ctx=backdrop.getContext('2d');
window.ready=imagesReady;
function head(id){
  const k=new Forge();helmet(k,profiles[id]);return k.bake(mat,id);
}
window.study=({id,angle=-.57,tilt=.092,mode='helmet',w=600,h=600,t=0,march=0})=>{
  const [nation,slot,quality]=id.split('-');
  const o=slot?survivor(bandsOf(newGame(2077,nation))[Number(slot)-1],mat,quality!=='map'):
    mode==='helmet'?head(id):makeLook(id,mat,true);
  const [target,span]=({western:[94,212],face:[160,72],witch:[105,235],waist:[123,139],helmet:[164,54],upper:[133,118],head:[164,52],reference:[122,135],full:[90,207],pack:[130,88],gauntlet:[96,71]})[mode];
  if(!slot)bakeFigureShadow(o);
  o.userData.pose?.(t,march);o.rotation.y=angle;scene.add(o);
  const dist=.5*span/Math.tan(12*Math.PI/180);
  key.target.position.set(0,target,0);key.position.set(-115,target+116,153);
  const r=span*.77;
  Object.assign(key.shadow.camera,{top:r,bottom:-r,left:-r,right:r,near:3,far:500});key.shadow.camera.updateProjectionMatrix();
  renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();
  cam.position.set(0,target+dist*Math.sin(tilt),dist*Math.cos(tilt));cam.lookAt(0,target,0);
  renderer.render(scene,cam);
  backdrop.width=w;backdrop.height=h;
  const gradient=ctx.createRadialGradient(.57*w,.44*h,0,.51*w,.47*h,.71*Math.max(w,h));
  gradient.addColorStop(0,'#7e776a');gradient.addColorStop(.63,'#393c3f');gradient.addColorStop(1,'#181c20');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);ctx.drawImage(renderer.domElement,0,0);
  const png=backdrop.toDataURL('image/png');
  let triangles=0,joints=0;
  o.traverse(m=>{if(m.geometry){triangles+=m.geometry.index.count/3;m.geometry.dispose()}if(m.userData.pivot||m.isBone)joints++});
  scene.remove(o);
  return {png,triangles,joints,glError:renderer.getContext().getError(),
    ok:renderer.info.programs.every(p=>!p.diagnostics||p.diagnostics.runnable)};
};
