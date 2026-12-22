// Rivers in the terrain atlas and the Gulf surface share one flow function.
export const flow=/* glsl */`
float waveHash(vec2 p) {
  vec3 a=fract(p.xyx*vec3(.137,.173,.113));
  a+=dot(a,a.yzx+16.59);
  return fract((a.x+a.y)*a.z);
}
float waveNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(waveHash(i),waveHash(i+vec2(1,0)),f.x),
             mix(waveHash(i+vec2(0,1)),waveHash(i+vec2(1)),f.x),f.y);
}
vec3 stream(vec2 p,float time,float river) {
  vec2 drift=p*vec2(15.,80.)-time*vec2(.44,1.7);
  float ripples=waveNoise(drift)+.48*waveNoise(drift.yx*1.73+time*.7);
  float shine=smoothstep(.91,1.32,ripples);
  float foam=smoothstep(.88,1.4,ripples+sin(67.*p.y+time)*.05);
  vec3 sea=mix(vec3(.055,.16,.19),vec3(.17,.40,.43),ripples*.52+river*.45);
  float ray=(1.-smoothstep(.1,2.,abs(p.x-3.48+sin(p.y*1.3)*.28)));
  return sea+vec3(.93,.66,.32)*shine*(.15+ray*.56)+vec3(.14,.23,.23)*foam+river*vec3(.12,.26,.24);
}
`;
export const waterVertex=/* glsl */`
varying vec3 w;
void main(){
  w=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
export const waterFragment=/* glsl */`
varying vec3 w;
uniform float time;
uniform sampler2D atlas;
${flow}
void main(){
  vec2 uv=w.xz/11.4+.5;
  float d=distance((w.xz-vec2(4.85,3.54))*vec2(.79,.92),vec2(0));
  float shelf=(1.-smoothstep(1.62,3.16,d));
  float clipEdge=smoothstep(.21,.7,w.z)*smoothstep(1.6,2.3,w.x);
  float edge=shelf*clipEdge;
  if(edge<.005)discard;
  vec3 col=stream(w.xz,time,0.);
  float coast=texture2D(atlas,uv+.0035).a+texture2D(atlas,uv-.005).a;
  col+=vec3(.13,.26,.19)*min(1.,coast);
  gl_FragColor=vec4(col,edge*.96);
}`;
