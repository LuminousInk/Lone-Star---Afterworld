// A cloth mesh with a fixed hoist, two travelling folds, a moving
// free edge and a small torsional ripple. Normals come from the deformed
// surface. The weave, faded edge and holes follow the cloth in UV space.
import * as T from '../../vendor/three.module.min.js';
import {drawStandard} from './standards.mjs';
import {ORIGINS} from '../sim/canon_texas.mjs';

const vertexShader=`
  uniform float clock;
  varying vec2 clothUV;
  varying vec3 worldP;
  void main(){
    clothUV=uv;
    float u=uv.x,v=1.0-uv.y;
    float gust=clock*.74+.25*sin(clock*.54);
    float fold=u*9.9-v*1.17-gust*2.32;
    float pressure=0.84+0.14*sin(v*1.52+gust)+.19*sin(gust*2.61);
    float twist=sin(u*16.7+v*3.21-gust*3.04+.68*cos(5.*u-6.*v+.62*gust));
    float ripple=.29*sin(u*33.3-3.91*gust+.3*v)+.21*cos(56.*u+v*2.4-6.4*gust);
    float z=(sin(fold)*.097+twist*.026+ripple*u*.042)*sqrt(u)*pressure;
    float dip=.122*u-.098*u*u;
    float x=u*(.964-.056*u)-.024*z+.015*u*sin(fold+.34);
    float y=.625*uv.y-dip+.023*sin(fold-.43)*u+.019*twist*u*u-.054*u+.015*ripple*u;
    worldP=vec3(x,y,z);
    gl_Position=vec4(x*2.11-.975,y*2.58-.746,-z*.8,1.);
  }`;
const fragmentShader=`
  varying vec2 clothUV;
  varying vec3 worldP;
  uniform sampler2D colour;
  void main(){
    vec4 sampleColour=texture2D(colour,clothUV);
    if(sampleColour.a<.48)discard;
    vec3 normal=normalize(cross(dFdx(worldP),dFdy(worldP)));
    vec3 sun=normalize(vec3(1.,.48,.34));
    float lambert=max(0.,dot(normal,sun));
    float sky=clamp(dot(normal,normalize(vec3(-.04,1.,.3))),0.,1.);
    float transmission=clamp(-dot(normal,sun),0.,1.);
    vec3 pigment=sampleColour.rgb;
    vec3 light=vec3(.78,.686,.631)+vec3(.79,.47,.21)*lambert+vec3(.15,.231,.272)*sky;
    vec3 dye=pigment*light;
    dye+=vec3(.17,.058,.017)*transmission*(.2+pigment.g);
    dye+=vec3(.15,.052,.009)*smoothstep(.7,1.,clothUV.x);
    dye*=mix(.97,1.04,sin(2.8*clothUV.y+2.43*clothUV.x));
    gl_FragColor=vec4(dye,sampleColour.a);
  }`;

// One context is reused across the entire roster, and only draws while
// a picture is visible. The unlit cloth also works without WebGL.
export function signalFlag(){
  const surface=document.createElement('canvas');
  surface.width=768;surface.height=480;
  // Thousands of tiny fibres are cheaper to rasterise in a CPU backing
  // store before one texture upload than as individual GPU rectangles.
  const ink=surface.getContext('2d',{willReadFrequently:true});
  const flat=document.createElement('canvas');
  flat.width=576;flat.height=360;
  let renderer,mesh,material,camera,scene,map;
  let current='',frame=0,host,last=0;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function setup(){
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!context)return;
    renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    renderer.setSize(592,458,false);renderer.setClearColor(0,0);
    camera=new T.OrthographicCamera(-1,1,1,-1,0,5);camera.position.z=1;
    scene=new T.Scene();
    map=new T.CanvasTexture(surface);map.anisotropy=2;
    material=new T.ShaderMaterial({uniforms:{clock:{value:0},colour:{value:map}},
      side:T.DoubleSide,vertexShader,fragmentShader});
    mesh=new T.Mesh(new T.PlaneGeometry(1,1,96,32),material);
    mesh.frustumCulled=false;
    scene.add(mesh);
  }
  function draw(now){
    material.uniforms.clock.value=still.matches ? .84 : (now*.001)%20000;
    renderer.render(scene,camera);
    last=now;
  }
  function wave(now){
    if(!host?.isConnected)return;
    if(!document.hidden&&now-last>48)draw(now);
    if(!still.matches)frame=requestAnimationFrame(wave);
  }
  function attach(root,low=false){
    cancelAnimationFrame(frame);
    host=root?.querySelector('.radio-mark[data-ensign]');
    if(!host)return;
    const id=host.dataset.ensign;
    if(!Object.hasOwn(ORIGINS,id))return;
    if(id!==current){
      ink.clearRect(0,0,768,480);
      drawStandard(ink,id,768,true);
      current=id;
    }
    if(!renderer&&!low)setup();
    if(renderer&&!low){
      host.replaceChildren(renderer.domElement);
      map.needsUpdate=true;
      draw(performance.now());
      if(!still.matches)frame=requestAnimationFrame(wave);
    }else{
      const g=flat.getContext('2d');g.clearRect(0,0,576,360);g.drawImage(surface,0,0,576,360);
      host.replaceChildren(flat);
    }
  }
  return {attach};
}
