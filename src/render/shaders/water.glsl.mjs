// Blended long waves with shorter, wind-driven ripples. The filter width
// limits the specular lobe at chart scale so pinpoints don't crawl on pan.
export const flow=/* glsl */`
float waveHash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.137,.173,.113));a+=dot(a,a.yzx+16.59);
  return fract((a.x+a.y)*a.z);
}
float waveNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(waveHash(i),waveHash(i+vec2(1,0)),f.x),
             mix(waveHash(i+vec2(0,1)),waveHash(i+vec2(1)),f.x),f.y);
}
vec3 stream(vec2 p,float time,float river) {
  float size=fwidth(p.y);
  vec2 drift=p*vec2(10.,48.)-time*vec2(.36,.94);
  float wave=waveNoise(drift);
  float curl=waveNoise(drift*vec2(2.71,1.83)+vec2(-3.*wave,.62*time));
  float ripple=sin(p.y*561.+wave*8.+p.x*72.-time*1.7);
  float facets=.61*wave+.39*curl+.069*ripple*(1.-smoothstep(.002,.008,size));
  float glint=smoothstep(.68,.956,facets);
  float crest=smoothstep(.4,.95,facets);
  float beam=1.-smoothstep(.13,1.81,abs(p.x-3.67+.37*p.y+.24*sin(p.y*1.76)));
  vec3 sea=mix(vec3(.026,.157,.226),vec3(.115,.382,.422),crest*.91);
  sea+=vec3(1.,.68,.32)*glint*(.28+.84*beam);
  sea+=vec3(.35,.218,.135)*beam*crest;
  vec3 fresh=mix(vec3(.082,.283,.274),vec3(.193,.515,.51),facets);
  fresh+=vec3(.49,.436,.281)*glint;
  return mix(sea,fresh,river);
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
uniform float time,range,night;
uniform sampler2D shoreline,rough;
${flow}
void main(){
  vec2 uv=w.xz/11.4+.5;
  float d=distance((w.xz-vec2(4.85,3.54))*vec2(.79,.92),vec2(0));
  float shelf=1.-smoothstep(2.15,3.52,d);
  float clipEdge=smoothstep(.02,.69,w.z)*smoothstep(1.72,2.22,w.x);
  float matte=1.-smoothstep(4.18,5.46,range);
  float edge=mix(shelf*clipEdge,smoothstep(.15,.48,w.z)*smoothstep(1.39,1.87,w.x),matte);
  vec3 col=stream(w.xz,time,0.);
  if(edge<.005)discard;
  vec3 waterline=texture2D(shoreline,uv).rgb;
  waterline*=1.-smoothstep(.487,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
  float coast=waterline.r;
  float gust=texture2D(rough,w.xz*1.8-time*.031).b;
  float shoal=waterline.g*.88+coast*.47;
  float breaker=sin(coast*52.+gust*4.-time*1.69);
  float foam=smoothstep(.76,1.,breaker)*smoothstep(.053,.34,coast)*(.64*gust+.21);
  col+=vec3(.047,.355,.256)*shoal;
  col=mix(col,vec3(.947,.958,.806),min(.88,foam+smoothstep(.36,.62,coast)*.49));
  col=mix(col,col*vec3(.31,.49,.61)+vec3(.009,.025,.062),night);
  gl_FragColor=sRGBTransferEOTF(vec4(col,edge*.98));
}`;
