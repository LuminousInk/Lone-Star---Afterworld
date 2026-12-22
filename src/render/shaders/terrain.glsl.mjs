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
uniform sampler2D basin,grass,gravel,gravelN,scree;
uniform float range,parched,evening,weather,night;
uniform vec4 torch;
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
  vec2 p=w.xz;
  vec3 grit=texture2D(rough,uv*3.76).rgb;
  vec3 pattern=texture2D(rough,uv*1.23).rgb;
  vec3 tiny=texture2D(rough,uv*19.2).rgb;
  float earth=pattern.b*.36+grit.g*.48+tiny.b*.16;
  vec2 bend=sin(p.yx*13.4+sin(p*8.1))*.018+sin(p.yx*27.8+sin(p*20.2))*.010+sin(p.yx*76.7+p*28.)*.0043;
  vec2 borderUV=uv+bend/11.4;
  vec4 id=texture2D(districts,borderUV);
  float slope=1.-normalize(n).y;
  float altitude=w.y*.97;
  float vis=mix(texture2D(oldVision,uv).r,texture2D(vision,uv).r,blend);
  float closeView=1.-smoothstep(.98,4.25,length(cameraPosition-w));
  vec2 microUV=p*.96+vec2(.23,.619);
  mat2 turn=mat2(.798,.603,-.603,.798);
  vec3 soil=texture2D(basin,turn*p*.398+(grit.gb-.5)*.11).rgb;
  vec3 meadow=texture2D(grass,p*.78+turn*soil.rg*.073).rgb;
  vec3 dust=texture2D(gravel,microUV).rgb;
  vec3 red=texture2D(scree,turn*p*1.98).rgb;
  float bands=smoothstep(.17,.61,slope+.15*(grit.g-.47));
  float humid=p.x*.145-.04*p.y-altitude*.57+earth*.64+soil.r*.49-.29*parched;
  float green=max(smoothstep(.47,.84,humid),smoothstep(.0,.56,tex.g)*.92);
  float desert=smoothstep(.21,.84,altitude-p.x*.21+.24*p.y+.58*(earth-.5)+.16*parched);
  float coastal=1.-smoothstep(.04,.145,altitude);
  float north=smoothstep(2.22,3.9,-p.y);
  float outcrop=clamp(bands+smoothstep(.63,.87,soil.r+grit.b*.19)*.43+smoothstep(.7,1.,altitude)*.19,0.,1.);
  vec3 talus=vec3(1.73,1.45,1.33)*red;
  vec3 steppe=vec3(.84,.7,.44)+.96*(soil-vec3(.484,.37,.254));
  vec3 sand=vec3(.745,.431,.236)+(soil-vec3(.48,.373,.25))*1.14;
  vec3 prairie=vec3(.465,.513,.24)+vec3(.65,.69,.56)*(meadow-vec3(.446,.381,.143));
  prairie=mix(prairie,vec3(.24,.375,.248)+meadow*.149,smoothstep(.77,1.05,humid)*.83);
  prairie=mix(prairie,vec3(.56,.39,.21),parched*.41);
  vec3 color=mix(steppe,sand,desert*(1.-north*.61));
  color=mix(color,vec3(.73,.631,.395)+(dust-.44)*.66,coastal*.45);
  color=mix(color,prairie,green*(1.-.41*bands));
  color=mix(color,talus,outcrop*.79);
  color+=vec3(.11,.126,.101)*smoothstep(.68,1.09,altitude);
  color+=vec3(.335,.268,.166)*(earth-.49);
  vec3 bedrock=dust-vec3(.58,.45,.307);
  color+=bedrock*(.39+.28*closeView);
  vec2 normalDetail=texture2D(gravelN,microUV).rg-vec2(.518,.508);
  vec3 norm=normalize(n+vec3(normalDetail.x,.0,-normalDetail.y)*(.39+.52*closeView)+
    vec3(grit.g-.5,0.,grit.b-.5)*.46);
  float light=dot(norm,sun);
  vec3 shadow=mix(vec3(.605,.658,.774),vec3(.514,.583,.68),evening);
  color*=shadow+max(0.,light)*vec3(.88,.72,.57);
  color+=vec3(.048,.063,.075)*max(0.,-light);
  color*=1.-smoothstep(.20,.76,slope)*.18;
  // Thin etched survey contours fall away as the camera meets the road.
  float h=(w.y+.004*(grit.g-.5))*46.;
  float lines=lineAt(h,.92)*(1.-smoothstep(.36,.86,fwidth(h)));
  color*=1.-.15*lines*smoothstep(1.4,7.,range);
  color+=vec3(.092,.068,.042)*lineAt(h*.2,.72)*smoothstep(2.,6.,range);
  float idx=floor(texelFetch(districts,ivec2(borderUV*vec2(textureSize(districts,0))),0).r*127.5+.5);
  if(garden.z>=0.&&abs(garden.w-idx)<.25){
    float forest=1.-smoothstep(.48,1.,length((p-garden.xy)*vec2(1.,1.17))+.26*(earth-.5));
    vec3 tint=mix(vec3(.53,.145,.082),vec3(.28,.5,.169),garden.z*.25);
    color=mix(color,tint*(.48+.86*earth)+.16*tiny.r,forest*.81);
  }
  float river=smoothstep(.11,.87,tex.b);
  vec3 water=stream(p,time,1.);
  color=mix(color,vec3(.18,.323,.24),smoothstep(.0,.3,tex.b)*.57);
  color=mix(color,water,river);
  float road=tex.r;
  if(road>.012){
    float fleck=texture2D(rough,p*6.8).b;
    float coarse=texture2D(rough,p*1.8).r;
    float gritline=.57*coarse+.43*fleck;
    float chipped=road+(gritline-.5)*.029*closeView;
    float tracks=smoothstep(.024,.113,chipped);
    vec3 dirt=mix(vec3(.82,.586,.326),vec3(.385,.257,.146),smoothstep(.073,.153,chipped));
    color=mix(color,dirt+bedrock*.7,tracks*(.27+.55*vis)*(.82+.18*closeView)*(1.-.67*smoothstep(4.,14.,range)));
    color=mix(color,vec3(.81,.629,.395)+bedrock*.41,smoothstep(.17,.264,chipped));
    vec3 asphalt=mix(vec3(.19,.142,.106),vec3(.212,.20,.173),closeView);
    asphalt+=closeView*((fleck-.5)*.07+(coarse-.5)*.084)+.22*(red-.23);
    float worn=smoothstep(.335,.416,chipped)*(1.-smoothstep(.423,.469,chipped));
    asphalt*=1.-.24*closeView*worn;
    color=mix(color,asphalt,smoothstep(.254,.324,chipped)*.96);
    color=mix(color,vec3(.99,.773,.423),smoothstep(.58,.88,chipped)*(.94-.63*closeView*smoothstep(.56,.76,fleck)));
  }
  // At boot level, the large scale albedo alone would cover a whole
  // screen with a few gravel stones. Retain the region's painted palette
  // while resolving its actual grain and normals down to a few millimetres.
  float boots=(1.-smoothstep(.32,.94,range))*(1.-smoothstep(.19,1.57,distance(cameraPosition,w)));
  if(boots>.002){
    vec2 patchUV=turn*p*13.78+vec2(.128,.749);
    vec3 beads=texture2D(gravel,patchUV).rgb;
    vec2 smallNormal=texture2D(gravelN,patchUV).rg-.5;
    vec3 chips=texture2D(scree,p*20.9).rgb;
    vec3 shoots=texture2D(grass,p*7.84).rgb;
    float ash=texture2D(rough,p*6.55).b;
    float gravelLight=dot(normalize(vec3(smallNormal.x*1.53,.65,-smallNormal.y*1.53)),sun);
    float paving=smoothstep(.25,.36,road);
    float pasture=green*(1.-smoothstep(.008,.09,road));
    vec3 clean=mix(vec3(.512,.424,.297),vec3(.568,.371,.232),desert);
    vec3 groundPigment=mix(mix(clean,shoots*1.34,pasture),vec3(.24,.23,.209),paving);
    float fine=.18*(ash-.5)+.24*(gravelLight-.41)+.43*(chips.g-.24);
    vec3 weathered=mix(color,groundPigment,.237);
    weathered+=fine*vec3(.94,.872,.72)+.37*(beads-vec3(.53,.445,.318));
    weathered=mix(weathered,color+fine*.35,smoothstep(.55,.95,road));
    color=mix(color,weathered,boots*(1.-river));
  }
  if(night>.01){
    vec3 albedo=color;
    float shade=dot(albedo,vec3(.33,.59,.08));
    color=mix(shade*vec3(.34,.48,.72),albedo*.44,.31);
    color+=vec3(.03,.061,.133)*(.67+.39*max(light,0.));
    float r=distance(w,torch.xyz);
    float pool=torch.w*(1.-smoothstep(.05,.295,r))/(.014+r*r);
    color+=max(.0,pool)*vec3(1.,.53,.16)*(.146+.24*albedo);
    color=mix(color,water*vec3(.31,.49,.62),river*.55);
  }
  float picked=step(.5,idx)*(1.-step(.25,abs(idx-selected)));
  float hover=step(.5,idx)*(1.-step(.25,abs(idx-hovered)));
  vec4 flag=texture2D(ownership,vec2((idx+.5)/128.,.5));
  float owned=flag.a;
  color*=mix(vec3(.595,.66,.755),vec3(1.02,1.,.972),vis);
  color=mix(color,flag.rgb*.72+color*.34,(.065+political*.52)*owned*vis);
  color+=accent*(picked*.035+hover*.10)*smoothstep(.47,1.72,range);
  float bevel=id.g;
  float outline=id.b;
  vec3 edge=mix(flag.rgb,accent,clamp(picked+hover,0.,1.));
  float amplitude=max(max(picked,hover),owned*.85);
  color=mix(color,color*.43,outline*vis*.6);
  vec4 lineColor=vec4(edge,1.)*amplitude;
  if(bevel+outline>.01&&closeView>.01){
    vec2 cell=borderUV*vec2(textureSize(districts,0))-.5;
    ivec2 q=ivec2(floor(cell));vec2 subtile=fract(cell);
    vec4 aa=mix(mix(highlightAt(q),highlightAt(q+ivec2(1,0)),subtile.x),
      mix(highlightAt(q+ivec2(0,1)),highlightAt(q+ivec2(1,1)),subtile.x),subtile.y);
    lineColor=mix(lineColor,aa,closeView);
  }
  float marks=mix(smoothstep(1.1,3.8,range),1.,political);
  color+=lineColor.rgb*(bevel*.292+outline*.84)*marks;
  color+=vec3(.26,.23,.19)*outline*lineColor.a*marks;
  color*=mix(vec3(.45,.53,.58),vec3(1.),getShadowMask());
  color=mix(color,color*vec3(.858,.964,.74)+.024,weather);
  gl_FragColor=sRGBTransferEOTF(vec4(color,1.));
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
  gl_FragColor=sRGBTransferEOTF(vec4(col,1.));
}`;
export const tableFragment=/* glsl */`
varying vec3 w;
uniform sampler2D rough;
uniform float range;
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
  vec2 o=a*.118;
  float stain=texture2D(rough,o).g+.37*texture2D(rough,o*3.).g;
  float contours=23.*stain;
  float etched=1.-smoothstep(.024,.19,abs(fract(contours)-.5));
  c+=vec3(.12,.161,.166)*(stain-.65);
  c+=vec3(.058,.109,.107)*etched*(1.-smoothstep(.19,.44,fwidth(contours)));
  c+=vec3(.079,.07,.045)*gridLine(a/.86)*.35;
  c=mix(c,vec3(.194,.27,.26)*(.67+.45*stain)+.082*(stain-.64)+(grain-.43)*.019,
    1.-smoothstep(1.1,5.6,range));
  gl_FragColor=sRGBTransferEOTF(vec4(c,1.));
}`;
