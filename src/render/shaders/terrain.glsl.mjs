import {contactShader} from '../contact.mjs';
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
uniform sampler2D basin,grass,gravel,gravelN,scree,texas,relief,playa,roadbed;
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
${contactShader}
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
  // Mineral colour comes from the local satellite footprint. Let dry
  // pastures and burn scars break up the mosaic, leaving traces of live
  // brush near the rivers. These are visual landforms, never player state.
  vec3 image=texture2D(texas,uv).rgb;
  vec3 detail=texture2D(relief,uv).rgb;
  float reflectance=dot(image,vec3(.30,.56,.14));
  float growth=smoothstep(.015,.117,image.g-image.r);
  float alluvium=smoothstep(.03,.52,tex.g);
  float crack=texture2D(playa,turn*p*.794+soil.rg*.016).g;
  float scorch=smoothstep(.36,.67,earth*.56+grit.b*.44+(soil.r-.46)*.42);
  float arid=clamp(.57*desert+.15*parched+.50*(1.-green)+.35*north,0.,1.);
  float oasis=clamp(max(alluvium*.86,growth*.58+.12*green)*(1.-.77*parched),0.,1.);
  vec3 talus=vec3(1.47,1.33,1.18)*red;
  vec3 steppe=vec3(.567,.468,.345);
  vec3 sand=vec3(.744,.524,.338);
  vec3 coast=vec3(.633,.565,.442);
  vec3 clay=mix(steppe,sand,arid*(1.-.48*north));
  clay=mix(clay,coast,coastal*.52+north*.26);
  // Warm ashes in the east, caliche and bare sandstone in the west.
  vec3 prairie=mix(vec3(.369,.336,.227),vec3(.322,.342,.226),alluvium);
  vec3 color=mix(clay,prairie,oasis);
  color=mix(color,talus,outcrop*.68);
  color+=vec3(.168,.155,.134)*(earth-.49);
  color+=vec3(.11,.102,.092)*smoothstep(.66,.92,altitude);
  vec3 bedrock=dust-vec3(.58,.45,.307);
  float deposit=(soil.r-.486)*.55+(crack-.46)*.51+(meadow.g-.396)*.216;
  float wide=smoothstep(.31,2.7,distance(cameraPosition,w));
  float remote=mix(.21,1.,wide);
  color+=deposit*mix(1.05,.47,wide)+bedrock*(.225+.16*closeView);
  color+=remote*((reflectance-.29)*vec3(.54,.52,.495)+(image-vec3(reflectance))*.42);
  color*=1.-(.038+scorch*.18)*(1.-.48*desert);
  // Rotate the residual slopes out of the baked basis before shading.
  // Lighting follows the same sun as the three-dimensional settlements.
  vec2 slopes=(detail.rg-.5)/.48;
  vec2 grad=vec2(dot(slopes,vec2(.58,-.8146)),dot(slopes,vec2(-.8146,-.58)));
  vec2 normalDetail=texture2D(gravelN,microUV).rg-vec2(.518,.508);
  vec3 norm=normalize(normalize(n)+vec3(normalDetail.x,.0,-normalDetail.y)*(.22+.53*closeView)+
    vec3(grad.x,-.11*length(grad),grad.y)*remote*1.12+vec3(grit.g-.5,0.,grit.b-.5)*.244);
  float light=dot(norm,sun);
  vec3 shadow=mix(vec3(.679,.715,.769),vec3(.669,.711,.778),evening);
  color*=shadow+max(0.,light)*mix(vec3(.57,.51,.43),vec3(1.002,.751,.498),step(.12,evening));
  color+=vec3(.027,.041,.058)*max(0.,-light);
  color*=1.-.47*remote*(1.-detail.b);
  color*=1.-smoothstep(.23,.83,slope)*.111;
  // Survey lines recede into the natural contours at close range.
  float h=(w.y+.004*(grit.g-.5))*46.;
  float lines=lineAt(h,.92)*(1.-smoothstep(.36,.86,fwidth(h)));
  color*=1.-.085*lines*smoothstep(1.4,7.,range);
  color+=vec3(.052,.049,.033)*lineAt(h*.2,.72)*smoothstep(2.,6.,range);
  float idx=floor(texelFetch(districts,ivec2(borderUV*vec2(textureSize(districts,0))),0).r*127.5+.5);
  if(garden.z>=0.&&abs(garden.w-idx)<.25){
    float forest=1.-smoothstep(.48,1.,length((p-garden.xy)*vec2(1.,1.17))+.26*(earth-.5));
    vec3 tint=mix(vec3(.485,.234,.144),vec3(.306,.417,.202),garden.z*.25);
    color=mix(color,tint*(.48+.86*earth)+.16*tiny.r,forest*.81);
  }
  float river=smoothstep(.11,.87,tex.b);
  vec3 water=stream(p,time,tex.b);
  color=mix(color,vec3(.212,.232,.163),smoothstep(.0,.3,tex.b)*.64);
  color=mix(color,water,river);
  float road=tex.r;
  if(road>.012){
    float fleck=texture2D(rough,p*6.8).b;
    float coarse=texture2D(rough,p*1.8).r;
    float gritline=.57*coarse+.43*fleck;
    float chip=texture2D(roadbed,turn*p*4.67+vec2(.09,.43)).g-.334;
    float seal=texture2D(roadbed,p*1.12+(grit.rg-.5)*.024).g-.334;
    float chipped=road+(.054*(gritline-.5)+.176*chip+.119*seal)*(.72+.28*closeView);
    float tracks=smoothstep(.024,.113,chipped);
    vec3 dirt=mix(vec3(.628,.483,.337),vec3(.31,.214,.141),smoothstep(.063,.139,chipped));
    color=mix(color,dirt+bedrock*.62+seal*.48,tracks*(.239+.55*vis)*(.79+.21*closeView)*(1.-.64*smoothstep(4.,14.,range)));
    float shoulder=smoothstep(.153,.252,chipped);
    float paving=smoothstep(.256,.342,chipped);
    color=mix(color,vec3(.676,.531,.379)+bedrock*.35+seal*.65,shoulder*.69);
    vec3 asphalt=mix(vec3(.253,.229,.207),vec3(.278,.261,.241),closeView);
    float patchy=texture2D(rough,p*.665).g;
    float broken=smoothstep(.517,.786,patchy-.52*seal+.124*(coarse-.49));
    asphalt=mix(asphalt,vec3(.419,.346,.279),broken*.9);
    asphalt+=closeView*((fleck-.5)*.069+(coarse-.5)*.091)+.143*(red-.224)+chip*.715+seal*.832;
    float worn=smoothstep(.333,.399,chipped)*(1.-smoothstep(.415,.47,chipped));
    asphalt*=1.-.19*worn;
    // Road paint wears through at the fractures. Dark fissures run across
    // the dashes and the shoulder instead of stopping at the paint line.
    color=mix(color,asphalt,paving*.941);
    float paint=smoothstep(.574,.899,chipped)*(.76-.41*broken-.37*closeView*smoothstep(.556,.758,fleck));
    color=mix(color,vec3(.868,.719,.492)+chip*.86+seal*.65,paint);
    color*=1.-.44*(1.-smoothstep(-.097,-.039,min(seal,chip)))*shoulder;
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
    float pasture=oasis*(1.-smoothstep(.008,.09,road));
    float crust=texture2D(playa,p*7.33+(beads.rb-.52)*.006).g-.461;
    float tar=texture2D(roadbed,p*13.18).g-.331;
    vec3 clean=mix(vec3(.538,.439,.334),vec3(.592,.409,.296),desert);
    vec3 groundPigment=mix(mix(clean,shoots*1.27,pasture*.42),vec3(.25,.24,.222),paving);
    float fine=.171*(ash-.5)+.179*(gravelLight-.41)+.34*(chips.g-.24);
    fine+=mix(crust*.71,tar*.8,paving);
    vec3 weathered=mix(color,groundPigment,.194);
    weathered+=fine*vec3(.959,.884,.77)+(.335-.18*paving)*(beads-vec3(.53,.445,.318));
    weathered=mix(weathered,color+fine*.46,smoothstep(.55,.95,road));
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
  color*=mix(vec3(.57,.627,.688),vec3(1.),getShadowMask());
  if(range<1.54)color*=contact(p);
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
