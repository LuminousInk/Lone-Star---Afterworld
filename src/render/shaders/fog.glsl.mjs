// Distinct banks of airborne silt move at different speeds. Dissolving
// the vision field still happens in geographic space on the shared mesh.
export const fogVertex=/* glsl */`
varying vec3 w;
uniform float time;
void main(){
  w=position;
  w.y+=.076+.023*sin(time*.48+w.x*4.+w.z*2.)+.024*cos(w.z*7.-time*.27);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);
}`;
export const fogFragment=/* glsl */`
varying vec3 w;
uniform sampler2D atlas,districts,rough,vision,oldVision,sandstorm;
uniform float blend,time,dust,weather,range,night,parched;
uniform float selected,hovered;

void main(){
  // From a low angle the lifted sheet passes through the eye. Fade its
  // nearest part before sampling the noisy field. Keep the far bank in view.
  float span=distance(cameraPosition,w);
  float clearance=max(smoothstep(.69,1.60,range),smoothstep(.72,1.57,span));
  if(clearance<=.001)discard;
  vec2 uv=w.xz/11.4+.5;
  vec4 land=texture2D(atlas,uv);
  if(land.a<.36)discard;
  float view=mix(texture2D(oldVision,uv).r,texture2D(vision,uv).r,blend);
  if(view>.98&&weather<.01)discard;
  vec3 eye=normalize(cameraPosition-w);
  vec2 wind=vec2(-.0059,.0014)*time*(1.+1.28*weather);
  vec2 p=w.xz*vec2(.161,.211)+wind+dust;
  vec2 gust=texture2D(rough,p*.79-wind*.37).gb-.5;
  vec3 low=texture2D(sandstorm,p+gust*.137).rgb;
  // The foreground layer slides against the distant one when orbiting.
  vec2 shear=eye.xz*(.011+low.g*.019)+vec2(.047,-.029)*gust;
  vec2 up=mat2(.897,-.44,.44,.897)*(p*1.731+shear)+wind*.81;
  vec3 high=texture2D(sandstorm,up+.024*low.rb).rgb;
  vec3 mist=texture2D(rough,p*2.26+wind+high.g*.031).rgb;
  float plume=low.g*.586+high.g*.354+.106*(mist.g-.21)+gust.x*.063;
  float density=smoothstep(.176,.843,plume);
  float edge=1.-smoothstep(.071,.91,view-.167*(plume-.47));
  float sun=clamp(.09+.48*low.r+.31*high.r+.19*low.b+.104*high.b,0.,1.);
  float light=clamp(.41*density+.69*sun+.086*(mist.g-.5),0.,1.);
  vec3 shadow=vec3(.135,.148,.153);
  vec3 middle=vec3(.502,.413,.322);
  vec3 ash=vec3(.89,.772,.595);
  vec3 col=mix(mix(shadow,middle,smoothstep(.22,.66,light)),ash,smoothstep(.581,.993,light));
  col+=vec3(.058,.046,.032)*(.73*mist.b+.27*mist.r-.48);
  col=mix(col,vec3(.67,.706,.357)*(.48+light*.72),weather*.34);
  float alpha=(.231+.632*density+.045*parched)*edge+weather*(.077+.072*high.g);
  vec4 borders=texelFetch(districts,ivec2(uv*vec2(textureSize(districts,0))),0);
  float idx=floor(borders.r*127.5+.5);
  float highlight=step(.5,idx)*(1.-step(.25,min(abs(idx-selected),abs(idx-hovered))));
  alpha*=clearance*(1.-highlight*.61)*(.21+.79*smoothstep(.82,3.61,range));
  col*=mix(vec3(1.),vec3(.32,.426,.585),night);
  gl_FragColor=sRGBTransferEOTF(vec4(col,clamp(alpha,0.,.862)));
}`;
