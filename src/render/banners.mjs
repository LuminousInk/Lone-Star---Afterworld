import * as T from '../../vendor/three.module.min.js';
import {drawStandard} from './standards.mjs';

const fabrics=new Map();
function insignia(faction){
  const c=document.createElement('canvas');c.width=256;c.height=160;
  drawStandard(c.getContext('2d'),faction,c.width);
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
