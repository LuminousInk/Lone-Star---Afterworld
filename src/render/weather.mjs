// One recycled volume of rain / blowing grit. Each drop owns a world-space
// landing point. Crossing a cell only recycles particles on the trailing edge.
// No particle simulation, simulation RNG or texture upload per frame.
import * as T from '../../vendor/three.module.min.js';

const vertexShader=/* glsl */`
uniform sampler2D dustFloor;
uniform float time,range,weather,night;
uniform vec3 center;
varying vec2 quad;
varying vec4 pigment;
varying float ring;
vec3 hash(float id) {
  vec3 p=fract(vec3(id)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.xxy+p.yzz)*p.zyx);
}
void main(){
  float index=float(gl_InstanceID);
  vec3 seed=hash(index+7.);
  float wet=weather;
  float span=clamp(range*1.64,.26,2.68);
  float cycle=time*mix(.32,1.68,wet)*(.75+.48*seed.x)+seed.z;
  float phase=fract(cycle);
  vec3 cell=hash(index+161.2*mod(floor(cycle),173.));
  vec2 delta=fract(cell.xy-center.xz/span+.5)-.5;
  vec2 xz=center.xz+delta*span;
  vec2 uv=xz/11.4+.5;
  vec2 grid=vec2(textureSize(dustFloor,0));
  float ground=texture2D(dustFloor,uv+(.5-uv)/grid).r*1.275;
  float fade=1.-smoothstep(.33,.5,length(delta));
  vec3 p=vec3(xz.x,ground+.002,xz.y);
  vec2 xy=position.xy;
  quad=xy;
  ring=0.;
  vec4 v;
  if(wet>.5){
    float fall=1.-min(1.,phase/.872);
    if(phase<.872){
      p+=vec3(-.158,.92,.066)*fall*span;
      v=modelViewMatrix*vec4(p,1.);
      vec2 dir=normalize((viewMatrix*vec4(-.158,.92,.066,0.)).xy+vec2(1.e-6));
      v.xy+=span*(dir*xy.y*(.006+seed.y*.009)+vec2(dir.y,-dir.x)*xy.x*.00046);
      fade*=smoothstep(.0,.12,phase)*(.12+.36*seed.y);
    }else{
      ring=1.;
      float age=(phase-.872)/.128;
      p.xz+=xy*span*(.001+age*.005);
      v=modelViewMatrix*vec4(p,1.);
      fade*=.38*(1.-age);
    }
    pigment=vec4(mix(vec3(.63,.77,.57),vec3(.38,.58,.84),night),fade);
  }else{
    p.xz+=span*vec2(.42,-.08)*(phase-.5);
    p.y+=span*(.026+.28*cell.z+.037*sin(phase*6.28+seed.z*5.));
    v=modelViewMatrix*vec4(p,1.);
    v.xy+=xy*span*(.00067+.0029*seed.x);
    pigment=vec4(vec3(.96,.55,.18),fade*sin(phase*3.14159)*.49);
  }
  pigment.a*=smoothstep(.055,.22,-v.z/span)*(1.-smoothstep(1.35,3.45,range));
  gl_Position=projectionMatrix*v;
}`;
const fragmentShader=/* glsl */`
varying vec2 quad;
varying vec4 pigment;
varying float ring;
void main(){
  float r=length(quad);
  float alpha=ring>.5?1.-smoothstep(.05,.24,abs(r-.73)):max(0.,1.-r*r);
  gl_FragColor=vec4(pigment.rgb,pigment.a*alpha);
}`;
export function precipitation(scene,u){
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);
  const center=new T.Vector3();
  const m=new T.ShaderMaterial({uniforms:{time:u.time,weather:u.weather,dustFloor:u.dustFloor,
    range:u.range,night:u.night,center:{value:center}},vertexShader,fragmentShader,
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
  const rain=new T.Mesh(g,m);
  rain.frustumCulled=false;rain.visible=false;rain.renderOrder=8;
  scene.add(rain);
  return function update(cam,mode,reduced){
    const wet=u.weather.value>0;
    rain.visible=!reduced&&cam.distance<3.45&&(wet||u.parched.value>0);
    if(!rain.visible)return 0;
    g.instanceCount=(wet?3600:760)/(mode==='battery'?4:1);
    cam.camera.getWorldDirection(center).multiplyScalar(cam.distance*.83).add(cam.camera.position);
    return g.instanceCount;
  };
}
