import * as T from '../../vendor/three.module.min.js';
import {source} from '../assets/symbols.mjs';
import {ORIGINS} from '../sim/canon_texas.mjs';

const fabrics=new Map();
function insignia(faction){
  const color=ORIGINS[faction]?.color||'#d8be86';
  const c=document.createElement('canvas');c.width=256;c.height=160;
  const g=c.getContext('2d');
  g.fillStyle=color;g.fillRect(0,0,256,160);
  g.fillStyle='#191f20';g.fillRect(0,10,256,140);
  g.fillStyle=color;g.fillRect(0,16,256,128);
  g.fillStyle='#262623';g.fillRect(0,17,151,126);
  g.beginPath();g.moveTo(151,16);g.lineTo(198,80);g.lineTo(151,144);g.fill();
  const svg=source[ORIGINS[faction]?.glyph]||source['justice-star'];
  g.save();g.translate(30,21);g.scale(.23,.23);g.fillStyle=color;
  for(const [,path] of svg.matchAll(/ d="([^"]+)"/g))g.fill(new Path2D(path),'evenodd');
  g.restore();
  g.fillStyle='#201e19';g.globalAlpha=.24;
  for(let y=0;y<c.height;y+=3)g.fillRect(0,y,256,1);
  for(let i=0;i<77;i++)g.fillRect((33*i)%256,Math.floor((i*i*73)%160),6+i%15,.74);
  g.fillStyle='#ffe6b4';g.globalAlpha=.65;g.fillRect(1,0,5,160);
  const texture=new T.CanvasTexture(c);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}
const cloth=new T.PlaneGeometry(1,1,18,6).translate(.5,-.5,0);
export function banner(group,x,h,z,width,faction){
  if(!fabrics.has(faction))fabrics.set(faction,insignia(faction));
  const m=new T.MeshBasicMaterial({map:fabrics.get(faction),side:T.DoubleSide});
  const time={value:0};
  m.onBeforeCompile=shader=>{
    shader.uniforms.now=time;
    shader.vertexShader='uniform float now; varying float folds;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      float wave=7.4*position.x-now*2.43+position.y*.52;
      float ridge=sin(wave)+.28*sin(wave*2.52+now);
      transformed.z+=ridge*position.x*.125;
      transformed.y+=.043*sin(wave*.68+now*.27)*position.x-.079*position.x*position.x;
      transformed.x-=.074*position.x*position.x;
      folds=.84+.26*cos(wave)+.13*sin(wave*2.7);`);
    shader.fragmentShader='varying float folds;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=folds;');
  };
  const flag=new T.Mesh(cloth,m);
  flag.position.set(x,h-.005,z);flag.scale.set(width,width*.625,width);
  flag.userData.flagTime=time;group.add(flag);
}
