import * as T from '../../vendor/three.module.min.js';
import {ground} from './geo.mjs';
import {roadPoint} from './texas_mesh.mjs';

// A single ribbon follows the physical road. Its width is in screen pixels:
// stay legible when zoomed out, never turn into a wall near a travelling band.
const vertexShader=/* glsl */`
  attribute vec3 along;
  uniform vec2 view;
  varying vec2 mark;
  void main(){
    mark=uv;
    vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
    vec4 d=projectionMatrix*modelViewMatrix*vec4(along,0.);
    vec2 t=(d.xy*p.w-p.xy*d.w)*view;
    vec2 side=vec2(t.y,-t.x)/max(.000001,length(t));
    p.xy+=6.*uv.y*side*p.w/view;
    gl_Position=p;
  }`;
const fragmentShader=/* glsl */`
  varying vec2 mark;
  void main(){
    float gap=abs(fract(mark.x)-.5);
    float a=min(.21,fwidth(mark.x)*.55);
    float core=1.-smoothstep(.31-a,.31+a,gap);
    float y=abs(mark.y);
    float fill=core*(1.-smoothstep(.31,.61,y));
    float shade=(1.-smoothstep(.53,1.,y))*(1.-smoothstep(.35-a,.35+a,gap));
    gl_FragColor=vec4(mix(vec3(.023,.013,.007),vec3(1.,.68,.212),fill),max(fill,.78*shade));
  }`;

export function pathMarker(scene){
  const view=new T.Vector2();
  const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{view:{value:view}},
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
  const ribbon=new T.Mesh(new T.BufferGeometry(),mat);
  ribbon.onBeforeRender=renderer=>renderer.getSize(view);
  ribbon.visible=false;
  ribbon.renderOrder=4;
  scene.add(ribbon);
  let route=[];
  function set(ids){
    if(ids.length===route.length&&ids.every((id,i)=>route[i]===id))return;
    route=ids;
    ribbon.geometry.dispose();
    ribbon.visible=false;
    const geo=ribbon.geometry=new T.BufferGeometry();
    if(!route.length)return;
    const points=[],marks=[0],steps=22;
    for(let i=1;i<ids.length;i++){
      for(let j=i===1?0:1;j<=steps;j++){
        const [x,z]=roadPoint(ids[i-1],ids[i],j/steps);
        const p=new T.Vector3(x,ground(x,z)+.033,z);
        if(points.length)marks.push(marks.at(-1)+p.distanceTo(points.at(-1)));
        points.push(p);
      }
    }
    const positions=[],directions=[],uv=[],indices=[];
    for(let i=0;i<points.length;i++){
      const d=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(i-1,0)]).normalize();
      for(const sign of [-1,1]){
        positions.push(...points[i]);directions.push(...d);
        uv.push(marks[i]*12,sign);
      }
      const k=2*i;
      if(i>0)indices.push(k-2,k-1,k,k,k-1,k+1);
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('along',new T.Float32BufferAttribute(directions,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);
  }
  return {set,show(active){ribbon.visible=active&&route.length>1},read:()=>route.slice(),
    dispose(){ribbon.removeFromParent();ribbon.geometry.dispose();mat.dispose()}};
}
