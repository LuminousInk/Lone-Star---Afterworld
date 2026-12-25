import {skyProjection} from '../skies.mjs';
// Small waterways sit on the actual terrain. The shimmering reflection
// fades with footprint so it never strobes into dots at command scale.
export const flow=/* glsl */`
vec3 stream(vec2 p,float clock,float bank) {
  // Fade one advected current out as the next takes over. Opposed
  // phases sum to one, preventing a visible reset at a bend.
  vec2 flowUV=p*vec2(.81,2.09);
  vec2 current=texture2D(rough,p*.257).gb-.5;
  float phase=fract(clock*(.35+weather*.17)+current.x*.79);
  vec2 shift=vec2(.117,.169)+current*.31;
  vec2 drift=flowUV-phase*shift;
  float wave=texture2D(rough,drift).g;
  float curl=texture2D(rough,drift*vec2(2.13,1.67)+vec2(-wave*.11,.038*clock)).b;
  vec2 other=flowUV-fract(phase+.5)*shift;
  float weight=abs(phase*2.-1.);
  float alternate=texture2D(rough,other).g;
  curl=mix(curl,texture2D(rough,other*vec2(2.13,1.67)+vec2(-alternate*.11,.038*clock)).b,weight);
  wave=mix(wave,alternate,weight);
  float size=fwidth(p.y);
  float ripple=sin(p.y*633.+wave*9.+p.x*82.-clock*1.7);
  float facets=.57*wave+.43*curl+.091*ripple*(1.-smoothstep(.002,.008,size));
  vec3 view=normalize(cameraPosition-w);
  float grazing=pow(1.-max(.0,view.y),3.);
  float glint=smoothstep(.598,.886,facets);
  float crest=smoothstep(.19,.819,facets);
  vec3 creek=mix(vec3(.113,.164,.147),vec3(.263,.385,.362),crest);
  vec3 clay=vec3(.313,.292,.206);
  creek=mix(clay,creek,smoothstep(.36,.849,bank));
  vec3 gleam=mix(vec3(.48,.566,.56),vec3(.892,.624,.354),step(.12,evening));
  creek+=gleam*(glint*.407+.44*grazing)*(.47+.53*bank);
  return creek;
}
`;
export const waterVertex=/* glsl */`
varying vec3 w;
void main(){
  w=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
export const gulfVertex=/* glsl */`
varying vec3 w;
uniform float time;
void main(){
  vec3 p=position;
  p.y+=.00154*sin(p.z*34.+p.x*8.+time*.78)+.0008*sin(p.x*37.-p.z*21.-time*.98);
  w=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
export const waterFragment=/* glsl */`
varying vec3 w;
uniform float time,range,night,evening,weather;
uniform vec3 sun;
uniform sampler2D shoreline,rough,swell;
${skyProjection}
void main(){
  vec2 uv=w.xz/11.4+.5;
  float d=distance((w.xz-vec2(4.85,3.54))*vec2(.79,.92),vec2(0));
  float shelf=1.-smoothstep(2.15,3.52,d);
  float clipEdge=smoothstep(.02,.69,w.z)*smoothstep(1.72,2.22,w.x);
  float matte=1.-smoothstep(4.18,5.46,range);
  float edge=mix(shelf*clipEdge,smoothstep(.15,.48,w.z)*smoothstep(1.39,1.87,w.x),matte);
  if(edge<.005)discard;
  vec3 waterline=texture2D(shoreline,uv).rgb;
  waterline*=1.-smoothstep(.487,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
  float coast=waterline.r;
  float shoal=clamp(waterline.g*1.53+coast*.56,0.,1.);
  vec3 eye=normalize(cameraPosition-w);
  // Counter-propagating wave trains. Small capillary ripples ride the
  // leading faces and fade smoothly as the camera pulls away.
  vec2 flow=w.xz*vec2(.68,1.16);
  mat2 rotate=mat2(.82,.572,-.572,.82);
  vec3 a=texture2D(swell,flow+time*vec2(.009,.026)).rgb-.5;
  vec3 b=texture2D(swell,rotate*flow*2.11+time*vec2(-.013,.042)).rgb-.5;
  vec3 cap=texture2D(swell,flow*7.8+time*vec2(.021,.071)).rgb-.5;
  float nearWater=1.-smoothstep(1.8,7.,range);
  vec2 slope=(a.xy*.72+b.xy*.49+cap.xy*.34*nearWater)*(.66+weather*.3);
  vec3 norm=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 mirrored=reflect(-eye,norm);
  vec3 sky=dome(mirrored,sun,1.53);
  float shine=pow(1.-max(0.,dot(eye,norm)),4.74);
  float grain=texture2D(rough,w.xz*1.8-time*.031).b;
  float farField=smoothstep(3.,16.,range);
  vec3 bed=mix(vec3(.006,.028,.038),vec3(.041,.067,.056),shoal);
  // Keep refracted caustics inside the shallow band, with an
  // undisturbed coastline so a crest never carries light onto land.
  vec2 bend=slope*.042*shoal*(1.-smoothstep(.39,.82,coast));
  float caustic=texture2D(swell,flow*3.7+bend+time*vec2(.012,-.021)).z;
  float refractMask=shoal*nearWater*(1.-smoothstep(.29,.61,coast));
  bed*=1.+.46*a.z+.38*b.z+.196*(grain-.49)+refractMask*smoothstep(.58,.88,caustic)*.7;
  bed*=mix(vec3(1.),vec3(.064,.136,.199),night);
  vec3 water=mix(bed,sky,min(.87,.094+.76*shine));
  vec3 key=normalize(vec3(sun.x,mix(sun.y,.142,step(.12,evening)),sun.z));
  float alignment=clamp(dot(mirrored,key),.0,1.);
  float glint=pow(alignment,mix(83.,259.,nearWater));
  vec3 flame=mix(vec3(1.,.713,.423),vec3(.37,.52,.794),night);
  // Broaden highlights on the small-scale Gulf as each pixel starts to
  // integrate several wave fronts, retaining the warm reflected sky.
  float facets=smoothstep(.59,.872,texture2D(swell,w.xz*vec2(.24,.51)+time*.007).g+.31*a.z);
  float lightPath=1.-smoothstep(.09,1.8,abs(w.x-3.13+.25*(w.z-3.)+.64*b.z));
  water+=farField*(vec3(.001,.009,.013)+flame*facets*(.085+.371*lightPath));
  water+=flame*(glint*1.24+.094*pow(alignment,18.))*(1.-night*.58);
  float breaker=sin(coast*30.+a.z*11.+b.z*8.+grain*8.-time*1.69);
  float wash=smoothstep(.331,.811,.62*grain+.49*cap.z+.14*breaker);
  float foam=smoothstep(.06,.46,coast)*(wash*.94+smoothstep(.42,.81,coast)*.21);
  vec3 surf=vec3(.518,.523,.448)*(.59+.51*grain)*(1.-night*.84);
  water=mix(water,surf,clamp(foam,0.,.9));
  water=mix(water,water*vec3(.71,.989,.52),weather*.58);
  gl_FragColor=vec4(water,edge*.993);
}`;
