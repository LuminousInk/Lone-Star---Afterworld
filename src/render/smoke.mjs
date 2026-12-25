// Rising air from actual places in the world. The fast core, downwind
// soot and sparks share a draw call. Their curl is sampled in local
// coordinates so circling a camp does not pan the wind across the smoke.
import * as T from '../../vendor/three.module.min.js';
import {images} from './images.mjs';
import field from '../../vendor/terrain/dust.webp';

let inspection;
function density(){
  if(!inspection){
    const t=images.load(field);
    t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;
    inspection={value:t};
  }
  return inspection;
}
const vertexShader=/* glsl */`
attribute vec4 params;
varying vec4 plume;
varying float fade;
uniform float clock,resolution,weather;
void main(){
  float seed=params.x,kind=params.z;
  bool fire=kind>.5,ember=kind>1.5;
  float age=fract(clock*(ember?.917:fire?1.67:.132)+seed);
  float fraction=age*(2.-age);
  float phi=seed*73.86+params.w*4.9;
  float wind=(1.+.58*weather+.27*sin(clock*.62+position.x*17.))*
    (.38+.62*smoothstep(.03,.64,age));
  float up=fire?(ember?.092:.037):.375;
  vec3 v=position;
  float lateral=age*(.15*sin(phi+4.*age)+wind*age);
  float swirl=.18*sin(7.*age+phi)+.109*sin(clock*1.14+position.x*57.);
  if(fire)lateral+=.361*sin(phi+age*6.231)*(.68+.32*age);
  v+=params.y*up*vec3(lateral*(fire?.38:.72),.89*age+.11*fraction,age*swirl+.153*lateral);
  vec4 eye=modelViewMatrix*vec4(v,1.);
  gl_Position=projectionMatrix*eye;
  float w=ember?.0024:fire?.017-.009*age:.032+.211*age;
  float size=w*params.y*length(modelMatrix[0].xyz)*resolution/max(-eye.z,.001);
  gl_PointSize=clamp(size,1.,207.);
  plume=vec4(age,kind,seed,params.w);
  fade=smoothstep(.001,.046,-eye.z)*clamp(size,.21,1.);
}`;
const fragmentShader=/* glsl */`
uniform sampler2D sandstorm;
uniform float night,clock;
varying vec4 plume;
varying float fade;
void main(){
  vec2 p=gl_PointCoord-.5;
  if(dot(p,p)>.249)discard;
  float age=plume.x,kind=plume.y;
  float angle=plume.z*58.74+(plume.w-.5)*age*3.14;
  float sn=sin(angle),cs=cos(angle);
  vec2 q=mat2(sn,cs,-cs,sn)*p;
  vec2 origin=vec2(plume.z,plume.w)*vec2(.683,1.315);
  vec3 d=texture2D(sandstorm,origin+q*.16+age*vec2(.013,.038)).rgb;
  vec3 b=texture2D(sandstorm,q*.322+origin*1.41+.042*d.rg-age*.029).rgb;
  float swirl=.56*d.g+.44*b.g;
  float edge=length(p)+.124*(.45-swirl);
  float dissolve=(1.-smoothstep(.084,.484,edge))*smoothstep(.0,.074,age);
  float cover=clamp(.067+swirl*1.06,.0,.954);
  vec3 soot=mix(vec3(.016,.014,.012),vec3(.184,.156,.134),
    smoothstep(.18,.88,age)*.73+.26*(d.r+b.b*.45));
  float shaft=max(0.,d.r-.58)*.99;
  soot+=vec3(.144,.108,.078)*shaft*age;
  if(kind<-.5)soot=mix(soot,vec3(.197,.349,.041),.74);
  soot*=mix(vec3(1.),vec3(.157,.221,.32),night);
  float a=.48*cover*(1.-smoothstep(.217,1.,age));
  if(kind>.5){
    // Each tongue curls as it rises. Separate the hot, short lived
    // core from the cooler curls so a barrel does not glow as one orb.
    float warp=plume.w*19.+clock*4.61+plume.z*10.+age*3.4;
    vec2 sk=vec2(p.x+(.11+.173*age)*p.y*sin(warp+p.y*7.1),p.y);
    vec2 st=sk*vec2(.213,.091)+.042*d.rb+vec2(plume.z,clock*.123);
    vec2 fuel=texture2D(sandstorm,st).gb;
    float r=length(sk*vec2(1.33,.779))+.189*(.493-fuel.x)+.092*(.47-b.g);
    float heat=(1.-smoothstep(.073,.421,r))*(1.-.713*age);
    soot=mix(vec3(.695,.052,.006),vec3(1.,.434,.048),smoothstep(.0,.537,heat));
    soot=mix(soot,vec3(1.,.917,.453),smoothstep(.494,1.,heat));
    a=(.326+.689*cover)*smoothstep(.06,.61,heat)*(1.-smoothstep(.231,.941,age));
    if(kind>1.5) {
      soot=vec3(1.,.484,.096);
      a=smoothstep(.0,.094,age)*(1.-smoothstep(.52,.917,age));
    }
  }
  gl_FragColor=vec4(soot,min(1.,a*fade*dissolve));
}`;

export function smoke(yard,root,clock,atmosphere){
  if(!yard.stacks.length)return null;
  const points=[],modes=[];
  for(const [sources,kind] of [[yard.stacks,0],[yard.fires,1],[yard.fires,2]]){
    for(const [x,y,z,r] of sources){
      const count=kind===2?6:kind?14:21;
      const phase=yard.rand();
      for(let i=0;i<count;i++){
        points.push(x*.001,y*.001,z*.001);
        modes.push((i/count+phase)%1,r,!kind&&yard.id==='stockton'&&y>250?-1:kind,phase);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('params',new T.Float32BufferAttribute(modes,4));
  const resolution={value:800};
  const uniforms={clock,resolution,sandstorm:atmosphere?.sandstorm??density(),
    night:atmosphere?.night??{value:0},weather:atmosphere?.weather??{value:0}};
  const material=new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthWrite:false,uniforms});
  const vapour=new T.Points(geo,material);
  vapour.userData.owned=true;vapour.renderOrder=2;vapour.raycast=()=>{};
  vapour.onBeforeRender=(r,s,c)=>{resolution.value=r.domElement.height*.5*c.projectionMatrix.elements[5]};
  vapour.frustumCulled=false;root.add(vapour);
  return vapour;
}
