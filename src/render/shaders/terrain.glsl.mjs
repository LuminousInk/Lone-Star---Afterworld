import {flow} from './water.glsl.mjs';
export const terrainVertex=/* glsl */`
#include <common>
#include <shadowmap_pars_vertex>
varying vec3 w;
varying vec3 n;
void main(){
  w=position;n=normal;
  vec3 transformedNormal=normalMatrix*normal;
  vec4 worldPosition=modelMatrix*vec4(position,1.);
  #include <shadowmap_vertex>
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
export const terrainFragment=/* glsl */`
varying vec3 w;
varying vec3 n;
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform sampler2D atlas;
uniform sampler2D districts;
uniform sampler2D ownership;
uniform sampler2D rough;
uniform sampler2D vision;
uniform sampler2D oldVision;
uniform float blend;
uniform vec4 garden;
uniform float time;
uniform float political;
uniform float selected;
uniform float hovered;
uniform vec3 accent;
uniform vec3 sun;
${flow}
float lineAt(float d,float thickness){
  return 1.-smoothstep(0.,thickness*max(fwidth(d),.0001),abs(fract(d+.5)-.5));
}
vec4 highlightAt(ivec2 pixel){
  float region=floor(texelFetch(districts,pixel,0).r*127.5+.5);
  vec4 team=texelFetch(ownership,ivec2(int(region),0),0);
  float focus=step(.5,region)*(1.-step(.25,min(abs(region-selected),abs(region-hovered))));
  return vec4(mix(team.rgb,accent,focus),1.)*max(focus,team.a*.85);
}
void main() {
  vec2 uv=w.xz/11.4+.5;
  vec4 tex=texture2D(atlas,uv);
  if(tex.a<.44)discard;
  vec4 id=texture2D(districts,uv);
  vec2 p=w.xz;
  vec3 grit=texture2D(rough,uv*3.76).rgb;
  vec3 pattern=texture2D(rough,uv*1.23).rgb;
  vec3 tiny=texture2D(rough,uv*19.2).rgb;
  float earth=pattern.r*.32+grit.g*.50+tiny.b*.18;
  float slope=1.-normalize(n).y;
  float altitude=w.y*.97;
  float green=smoothstep(.18,.87,tex.g+earth*.36);
  float desert=smoothstep(-2.2,2.9,-p.x+.32*p.y+altitude*3.+(earth-.5)*4.);
  vec3 loam=mix(vec3(.43,.41,.225),vec3(.76,.465,.212),desert);
  vec3 color=mix(vec3(.78,.636,.397),loam,smoothstep(.049,.158,altitude+earth*.054));
  color=mix(color,vec3(.343,.427,.25),green*.76);
  color=mix(color,vec3(.51,.296,.178),smoothstep(.15,.64,slope)*.79);
  color=mix(color,vec3(.89,.716,.476),smoothstep(.67,1.09,altitude)*.73);
  color+=vec3(.47,.4,.31)*(earth-.5)+vec3(.10,.083,.077)*(tiny.r-.5);
  vec3 norm=normalize(n+vec3(grit.r-.5,0.,grit.b-.5)*.30);
  float lit=dot(norm,sun);
  color*=vec3(.67,.64,.68)+max(0.,lit)*vec3(.81,.71,.57);
  color+=vec3(.09,.094,.108)*max(0.,-lit);
  color*=1.-smoothstep(.31,.86,slope)*.15;
  float h=(w.y+.004*(grit.g-.5))*76.;
  float lines=lineAt(h,1.14)*(1.-smoothstep(.35,.95,fwidth(h)));
  color*=1.-.19*lines;
  color+=vec3(.13,.084,.05)*lineAt(h*.2,.83);
  float idx=floor(texelFetch(districts,ivec2(uv*vec2(textureSize(districts,0))),0).r*127.5+.5);
  if(garden.z>=0.&&abs(garden.w-idx)<.25){
    float forest=1.-smoothstep(.48,1.,length((p-garden.xy)*vec2(1.,1.17))+.26*(earth-.5));
    vec3 tint=mix(vec3(.53,.145,.082),vec3(.28,.5,.169),garden.z*.25);
    color=mix(color,tint*(.48+.86*earth)+.16*tiny.r,forest*.81);
  }
  float river=smoothstep(.09,.86,tex.b);
  if(tex.b>.085)color=mix(color,stream(p,time,1.),river);
  float vis=mix(texture2D(oldVision,uv).r,texture2D(vision,uv).r,blend);
  float closeView=1.-smoothstep(.98,4.25,length(cameraPosition-w));
  float road=tex.r;
  if(road>.008){
    float fleck=texture2D(rough,p*6.8).b;
    float coarse=texture2D(rough,p*1.8).r;
    float dust=.65*coarse+.35*fleck;
    float chipped=road+(dust-.5)*.067*closeView;
    float track=.63*closeView+.21;
    color=mix(color,vec3(.53,.368,.20)*(.62+dust*.62),track*vis*smoothstep(.027,.101,chipped));
    color=mix(color,vec3(.73,.564,.311)*(.70+dust*.71),closeView*vis*smoothstep(.107,.14,chipped));
    float shoulder=mix(.381,.224,closeView);
    color=mix(color,vec3(.754,.566,.342)*(.64+dust*.63),smoothstep(shoulder-.066,shoulder,chipped));
    vec3 asphalt=mix(vec3(.196,.145,.107),vec3(.184,.162,.136),closeView);
    asphalt+=closeView*((fleck-.5)*.087+(coarse-.5)*.179);
    float worn=smoothstep(.304,.336,chipped)*(1.-smoothstep(.359,.382,chipped));
    asphalt*=1.-.22*closeView*worn;
    color=mix(color,asphalt,smoothstep(shoulder+.022,shoulder+.084,chipped)*.962);
    color=mix(color,vec3(.96,.763,.458),smoothstep(.594,.873,chipped)*(.91-.62*closeView*smoothstep(.57,.73,fleck)));
  }
  float picked=step(.5,idx)*(1.-step(.25,abs(idx-selected)));
  float hover=step(.5,idx)*(1.-step(.25,abs(idx-hovered)));
  vec4 flag=texture2D(ownership,vec2((idx+.5)/128.,.5));
  float owned=flag.a;
  color*=mix(vec3(.54,.57,.64),vec3(1.04,1.,.97),vis);
  color=mix(color,flag.rgb*.72+color*.34,(.065+political*.52)*owned*vis);
  color+=accent*(picked*.035+hover*.10);
  float bevel=id.g;
  float outline=id.b;
  vec3 edge=mix(flag.rgb,accent,clamp(picked+hover,0.,1.));
  float amplitude=max(max(picked,hover),owned*.85);
  color=mix(color,color*.43,outline*vis*.6);
  vec4 lineColor=vec4(edge,1.)*amplitude;
  if(bevel+outline>.01&&closeView>.01){
    vec2 cell=uv*vec2(textureSize(districts,0))-.5;
    ivec2 q=ivec2(floor(cell));vec2 subtile=fract(cell);
    vec4 aa=mix(mix(highlightAt(q),highlightAt(q+ivec2(1,0)),subtile.x),
      mix(highlightAt(q+ivec2(0,1)),highlightAt(q+ivec2(1,1)),subtile.x),subtile.y);
    lineColor=mix(lineColor,aa,closeView);
  }
  color+=lineColor.rgb*(bevel*.37+outline*.8);
  color+=vec3(.28,.23,.19)*outline*lineColor.a;
  color*=mix(.5,1.,getShadowMask());
  gl_FragColor=vec4(color,1.);
}`;
// The separate metallic rim is not a screen-space stroke. Its strata follow
// the elevation of every subdivided segment of the actual Texas boundary.
export const sideFragment=/* glsl */`
varying vec3 w;
void main() {
  float stratum=sin(116.*w.y+sin(w.x*35.)*.6+sin(w.z*25.));
  float feet=smoothstep(-.31,-.22,w.y);
  vec3 col=mix(vec3(.11,.08,.062),vec3(.36,.191,.09),feet)*(.91+.08*stratum);
  col+=vec3(.84,.52,.19)*exp(-abs(w.y+.227)*145.);
  gl_FragColor=vec4(col,1.);
}`;
export const tableFragment=/* glsl */`
varying vec3 w;
uniform sampler2D rough;
float gridLine(vec2 p) {
  vec2 g=abs(fract(p-.5)-.5)/max(fwidth(p),vec2(.0001));
  return 1.-min(min(g.x,g.y),1.);
}
void main(){
  vec2 a=w.xz;
  float grain=texture2D(rough,a*.9).r;
  float mark=gridLine(a)*.034+gridLine(a*5.)*.015;
  vec2 tick=abs(fract(a+.5)-.5);
  mark+=.055*(1.-smoothstep(.016,.023,length(tick)));
  float glow=1.-smoothstep(1.8,10.5,length(a));
  vec3 c=mix(vec3(.031,.044,.044),vec3(.133,.157,.149),glow);
  c+=vec3(1.,.94,.77)*(mark+(.5-grain)*.036);
  gl_FragColor=vec4(c,1.);
}`;
