import * as T from '../../vendor/three.module.min.js';
import {iron,cream,slate,wood,olive,tin,rust,tar,ocher,brick} from './workyard.mjs';
const {sin,cos,abs,PI}=Math;
const vertexShader=/* glsl */`
attribute vec3 params;
varying vec3 vapour;
varying float p;
uniform float clock,resolution;
void main(){
  float kind=params.z;
  bool heat=kind>.5;
  float seed=params.x;
  float t=fract(clock*(heat?.76:.21)+seed);
  vec3 v=position;
  float height=heat?.033:.19;
  v.y+=height*params.y*t;
  v.x+=params.y*(heat?.006:.031)*(t*.61*sin(seed*42.+t*2.)+t*t*1.47);
  v.z+=params.y*(heat?.004:.006)*sin(t*6.+seed*95.);
  vec4 eye=modelViewMatrix*vec4(v,1.);
  gl_Position=projectionMatrix*eye;
  float w=heat?(.011-.007*t):(.013+.063*t);
  gl_PointSize=clamp(w*params.y*resolution/max(-eye.z,.001),1.,128.);
  vapour=vec3(t,kind,seed);
  p=smoothstep(.0,.026,-eye.z);
}`;
const fragmentShader=/* glsl */`
varying vec3 vapour;
varying float p;
void main(){
  vec2 uv=gl_PointCoord-.5;
  float t=vapour.x,kind=vapour.y;
  float fade=(1.-smoothstep(.037,.52,length(uv)+.035*sin(uv.x*15.+t*5.)*sin(uv.y*13.+vapour.z*54.)));
  float a=(1.-smoothstep(.31,1.,t))*fade*smoothstep(.0,.08,t);
  vec3 ash=kind<-.5?vec3(.254,.472,.062):mix(vec3(.074,.068,.054),vec3(.41,.36,.31),t);
  vec3 heat=mix(vec3(1.,.87,.31),vec3(1.,.096,.006),smoothstep(.1,.63,t));
  gl_FragColor=vec4(kind>.5?heat:ash,a*p*(kind>.5?.87:.27));
}`;
function smoke(yard,root,clock){
  if(!yard.stacks.length)return null;
  const v=[],u=[];
  for(const [beacons,kind] of [[yard.stacks,0],[yard.fires,1]]){
    for(const [x,y,z,r] of beacons){
      const count=kind?15:13;
      const phase=yard.rand();
      for(let i=0;i<count;i++){
        v.push(x*.001,y*.001,z*.001);
        u.push((i/count+phase)%1,r,!kind&&yard.id==='stockton'&&y>250?-1:kind);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('params',new T.Float32BufferAttribute(u,3));
  const material=new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthWrite:false,uniforms:{clock,resolution:{value:800}}});
  const points=new T.Points(geo,material);points.userData.owned=true;points.renderOrder=2;
  points.onBeforeRender=(renderer,scene,camera)=>{material.uniforms.resolution.value=renderer.domElement.height*.5*camera.projectionMatrix.elements[5]};
  points.frustumCulled=false;root.add(points);
  return points;
}
// Three independently articulated walkers in a single instanced draw. They
// walk the camp paths, turn at the stalls and put their feet on the ground.
const block=new T.BoxGeometry();
function walkers(yard,root){
  const path=yard.traffic;
  if(!path.length)return;
  const temp=new T.Object3D(),pivot=new T.Object3D();
  const mat=new T.MeshLambertMaterial();
  const people=new T.InstancedMesh(block,mat,path.length*15);
  people.instanceMatrix.setUsage(T.DynamicDrawUsage);
  people.castShadow=true;people.frustumCulled=false;root.add(people);
  const matrix=new T.Matrix4();
  let n=0,colored=false;
  function box(c,x,y,z,w,h,d,rx=0){
    temp.position.set(x,y,z);temp.rotation.x=rx;temp.scale.set(w,h,d);temp.updateMatrix();
    people.setMatrixAt(n,matrix.multiplyMatrices(pivot.matrix,temp.matrix));
    if(!colored)people.setColorAt(n,new T.Color(c));
    n++;
  }
  function walk(t){
    n=0;
    for(const [x,z,u,v,id] of path){
      const phase=t*.49+id*1.81,length=Math.hypot(u-x,v-z);
      const k=.5+.48*sin(phase),xx=x+(u-x)*k,zz=z+(v-z)*k;
      const y=yard.h(xx,zz);
      const speed=Math.min(1,.89*abs(cos(phase))*length/112),s=sin(k*length*.293)*speed;
      const direction=Math.atan2(u-x,v-z)+.5*PI*(1-Math.tanh(9*cos(phase)));
      pivot.position.set(.001*xx,.001*y,.001*zz);
      pivot.rotation.y=direction;pivot.scale.setScalar(.00091);pivot.updateMatrix();
      const coat=[cream,slate,brick,olive][id];
      const bob=.83*abs(s);
      box(coat,0,21+bob,0,11,12,7);
      box(iron,0,16+bob,0,10,3,8);
      box(wood,0,22+bob,-5,8,11,4);
      box(0xbf8959,0,30+bob,.9,6,7,6);
      box(id%2?tar:ocher,0,34+bob,0,8,3,8);
      box(tar,0,32+bob,1,11,1.2,11);
      box(id%2?rust:tin,0,27+bob,1,10,3,8);
      for(const i of [-1,1]){
        const lift=Math.max(0,i*s)*3;
        box(iron,2.7*i,9+lift,2.9*i*s,4.5,14,4.3,-.52*i*s);
        box(tar,2.7*i,2.2+lift,5.4*i*s+1,4.7,4.5,7.1);
        box(coat,6.5*i,20+bob,-2.3*i*s,3.6,12,4,.51*i*s);
        box(wood,6.5*i,14+bob,-5.4*i*s,3.5,4.6,3.5);
      }
    }
    people.count=n;people.instanceMatrix.needsUpdate=true;colored=true;
  }
  walk(0);return walk;
}
export function life(yard,root,clock){
  const mist=smoke(yard,root,clock),walk=walkers(yard,root);
  const flags=[],beacons=[],rotors=[];
  root.traverse(o=>{
    if(o.userData.flagTime)flags.push(o.userData.flagTime);
    if(o.userData.rotor)rotors.push(o);
    if(o.userData.beacon)beacons.push(o);
  });
  return (time,d)=>{
    for(const u of flags)u.value=time;
    for(const o of rotors)o.rotation.z=-time*.87;
    for(const o of beacons)o.scale.setScalar(.0055+Math.max(0,sin(time*4))*.009);
    if(mist)mist.visible=d<4.86;
    if(walk&&d<4.2)walk(time);
    for(const fn of yard.moves)fn(time);
  };
}
