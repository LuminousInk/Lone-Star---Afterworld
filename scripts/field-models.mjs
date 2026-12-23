// An offline studio for measuring the actual campaign models. This is a
// separate renderer fixture. No part of the game reads the results.
import * as T from '../vendor/three.module.min.js';
import {newGame,deserialize} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {survivor} from '../src/render/figures/survivor.mjs';
import {equipmentFinish} from '../src/render/figures/finish.mjs';
import {studioLights} from '../src/render/figures/studio.mjs';

const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.07;
renderer.setSize(400,400);
const gl=renderer.getContext(),scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.4,1000);
studioLights(scene);
const material=equipmentFinish();
window.portrait=({id,position=0,angle=-.5,save=null})=>{
  const state=save?deserialize(save):newGame(2077,id);
  const band=bandsOf(state)[position];
  const figure=survivor(band,material);
  const spec=figure.userData.style;
  const front=spec.bird?32:0,target=spec.bird?134:136;
  camera.position.set(0,target+9,spec.bird?290:223);
  camera.lookAt(front*Math.sin(angle),target,front*Math.cos(angle));
  scene.add(figure);
  figure.rotation.y=angle;figure.userData.pose(.38);
  renderer.render(scene,camera);
  const image=renderer.domElement.toDataURL('image/png');
  const webp=renderer.domElement.toDataURL('image/webp',.92);
  const seal=figure.getObjectByName('Faction emblem');
  const result={image,webp,role:spec.name,cover:spec.cover,variant:spec.key,band:band.name,ribbons:spec.ribbons.length,
    emblem:!!seal?.material?.map,bird:spec.bird,triangles:renderer.info.render.triangles,
    programsOK:renderer.info.programs.every(p=>!p.diagnostics||p.diagnostics.runnable),glError:gl.getError()};
  scene.remove(figure);figure.traverse(m=>{m.geometry?.dispose();m.skeleton?.dispose()});
  return result;
};

// A printable register of the actual WebGL outputs. Each row pairs the two
// starting uniforms of one government. The last pair comes from a late save.
const paper=document.createElement('canvas'),ctx=paper.getContext('2d');
paper.width=1580;paper.height=2222;
function type(text,x,y,size,font,color,width){
  ctx.fillStyle=color;ctx.font=size+'px '+font;
  ctx.fillText(text,x,y,width);
}
window.beginSheet=index=>{
  ctx.fillStyle='#0d1414';ctx.fillRect(0,0,paper.width,paper.height);
  type('AFTERWORLD  ×  OWB TEXAS',40,56,23,'Mono','#e6ac56',570);
  type('SURVIVOR BANDS',38,137,82,'Condensed','#f1ebd3',820);
  ctx.textAlign='right';
  type('FIELD REGISTER     /     0'+index+'    OF    04',1540,60,23,'Mono','#f3e4c1',632);
  type('3D MINIATURES     •     BAND EQUIPMENT AT ISSUE',1540,130,21,'Mono','#afa98e',680);
  ctx.textAlign='left';
};
window.addPortrait=async({index,name,color,title,slot,image})=>{
  const x=40+index%2*760,y=175+Math.floor(index/2)*405;
  const left=x+slot*370,w=740;
  if(!slot){
    ctx.fillStyle='#171d1c';ctx.fillRect(x,y,w,385);
    ctx.fillStyle=color;ctx.fillRect(x,y,5,53);
    type(name.toUpperCase(),x+19,y+40,35,'Condensed',color,700);
    ctx.fillStyle='#424235';ctx.fillRect(x,y+52,w,1);
  }
  const photo=new Image();photo.src=image;await photo.decode();
  ctx.save();ctx.beginPath();ctx.rect(left,y+53,370,289);ctx.clip();
  const sky=ctx.createRadialGradient(left+182,y+204,5,left+182,y+211,221);
  sky.addColorStop(0,color+'53');sky.addColorStop(1,'#131b1a00');
  ctx.fillStyle=sky;ctx.fillRect(left,y+52,370,312);
  ctx.drawImage(photo,left+16,y+50,338,338);
  ctx.restore();
  ctx.textAlign='center';type(title,left+185,y+371,18,'Mono','#dbd2b6',350);ctx.textAlign='left';
};
window.sheet=()=>paper.toDataURL('image/jpeg',.945);
