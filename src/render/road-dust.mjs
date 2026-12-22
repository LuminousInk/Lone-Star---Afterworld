// Small moving wakes use the same noise field as the distant dust bank.
// Offsets are in vehicle space, so a train of motes stays behind its load.
import * as T from '../../vendor/three.module.min.js';
const vertexShader=/* glsl */`
uniform float time,resolution,range;
attribute vec3 motion;
varying vec3 dust;
varying float veil;
void main(){
  float smoke=motion.z;
  float life=fract(time*(.37+.17*motion.y+.26*smoke)+motion.x);
  float curl=sin(3.*life+motion.x*27.)*.017+cos(life*5.+motion.y*23.)*.024;
  vec3 p=position;
  p.z-=life*mix(.387,.096,smoke);
  p.x+=life*((motion.y-.52)*.172+curl)*mix(1.,.31,smoke);
  p.y+=life*mix(.025+.061*motion.y,.089+.079*motion.y,smoke);
  p.y+=sin(life*2.8)*mix(.013,.031,smoke);
  vec4 eye=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*eye;
  float size=mix(.046+.168*life,.014+.11*life,smoke);
  gl_PointSize=clamp(size*resolution*(.88+.37*motion.y)/max(.01,-eye.z),1.,231.);
  float opacity=mix(.133,.219,smoke);
  veil=opacity*smoothstep(.0,.16,life)*(1.-smoothstep(.25,.98,life))*
       smoothstep(.034,.21,-eye.z)*(1.-smoothstep(.81,3.,range));
  dust=vec3(life,smoke,motion.x);
}`;
const fragmentShader=/* glsl */`
uniform sampler2D rough;
uniform float time,night,weather;
varying vec3 dust;
varying float veil;
void main(){
  vec2 p=gl_PointCoord-.5;
  float a=dust.z*6.283+dust.x*.98;
  vec2 uv=mat2(cos(a),sin(a),-sin(a),cos(a))*p+vec2(dust.z*.69,dust.x*.04);
  float m=texture2D(rough,uv*.35).g;
  float h=texture2D(rough,uv*.86+m*.13).b;
  float d=length(p)+.207*(m-.5)+.088*(h-.5);
  float cloud=(1.-smoothstep(.05,.49,d))*clamp(.61+.94*(h-.5)+1.22*(m-.41),0.,1.);
  vec3 sand=vec3(.498,.323,.191)*(.68+.77*m);
  vec3 exhaust=mix(vec3(.044,.037,.032),vec3(.183,.168,.159),dust.x);
  vec3 color=mix(sand,exhaust,dust.y);
  color*=mix(vec3(1.),vec3(.126,.235,.436),night);
  color*=mix(vec3(1.),vec3(.71,.92,.55),weather);
  gl_FragColor=vec4(color,cloud*veil);
}`;
export function roadDust(o,u){
  const v=[],f=[];
  for(const s of [-1,1]){
    for(const [z,n] of [[.075,7],[-.027,11],[-.083,15],[.006,14]]){
      const smoke=z===.006;
      for(let j=0;j<n;j++){
        v.push(s*(smoke?.048:.047),smoke?.131:.008,smoke?z:z-.014);
        f.push((j/n+.36*s+.5+z*3)%1,(j*.618+.23*s+1)%1,Number(smoke));
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('motion',new T.Float32BufferAttribute(f,3));
  const resolution={value:768};
  const {time,range,rough,night,weather}=u;
  const m=new T.ShaderMaterial({uniforms:{time,range,rough,night,weather,resolution},vertexShader,fragmentShader,
    transparent:true,depthWrite:false});
  const plume=new T.Points(g,m);plume.frustumCulled=false;plume.renderOrder=2;
  plume.onBeforeRender=(r,s,cam)=>{resolution.value=r.domElement.height*.5*cam.projectionMatrix.elements[5]};
  plume.userData.owned=true;
  // Do not enlarge the clickable portion of a convoy with its dust.
  plume.raycast=()=>{};
  o.add(plume);o.userData.wake=plume;
}
