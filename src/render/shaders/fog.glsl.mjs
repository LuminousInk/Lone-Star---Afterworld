// Skew to a triangular lattice. Pick three unit gradients from an original
// two-component hash, then use a compact quartic falloff at each corner.
export const fogVertex=/* glsl */`
varying vec3 w;
uniform float time;
void main(){
  w=position;
  w.y+=.079+.026*sin(time*.48+w.x*4.+w.z*2.)+.021*cos(w.z*7.-time*.27);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);
}`;
export const fogFragment=/* glsl */`
varying vec3 w;
uniform sampler2D atlas;
uniform sampler2D districts;
uniform sampler2D rough;
uniform sampler2D vision;
uniform sampler2D oldVision;
uniform float blend;
uniform float time;
uniform float dust;
uniform float weather;
uniform float range,night;
uniform float selected;
uniform float hovered;
uniform vec3 accent;
vec2 gradient(vec2 p){
  vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  return normalize(fract((h.xx+h.yz)*h.zy)*2.-1.+vec2(.0001));
}
float simplex(vec2 p){
  const float S=.36602540378, U=.2113248654;
  vec2 i=floor(p+(p.x+p.y)*S);
  vec2 a=p-i+(i.x+i.y)*U;
  vec2 j=a.x>a.y?vec2(1,0):vec2(0,1);
  vec2 b=a-j+U,c=a-1.+2.*U;
  vec3 r=max(.5-vec3(dot(a,a),dot(b,b),dot(c,c)),0.);
  r*=r;
  return 97.*dot(r*r,vec3(dot(gradient(i),a),dot(gradient(i+j),b),dot(gradient(i+1.),c)));
}
void main(){
  vec2 uv=w.xz/11.4+.5;
  vec4 land=texture2D(atlas,uv);
  if(land.a<.36)discard;
  float view=mix(texture2D(oldVision,uv).r,texture2D(vision,uv).r,blend);
  if(view>.98&&weather<.01)discard;
  vec2 q=w.xz*vec2(1.05,1.42)+vec2(-time*.043,time*.012)+dust;
  float curl=simplex(q*.69);
  q+=vec2(curl*.13,sin(curl)*.15);
  float a=simplex(q+time*.023);
  float b=simplex(2.26*q+vec2(2.,a*.14));
  // The two high octaves use an interpolated noise atlas, keeping
  // the cost of a full-screen dust layer low on software rasterizers.
  float c=texture2D(rough,q*.89+b*.019+time*.009).g*3.4-1.7;
  float d=texture2D(rough,q*2.14+c*.008-time*.014).b*3.-1.5;
  float f=.483+(.40*a+.27*b+.19*c+.14*d)*.61;
  float edge=(1.-smoothstep(.07,.88,view-.13*(f-.5)));
  float alpha=(.32+.58*smoothstep(.3,.93,f))*edge+weather*.10;
  vec3 col=mix(vec3(.06,.126,.167),vec3(.579,.54,.474),smoothstep(.07,.92,f));
  col+=vec3(.22,.192,.13)*smoothstep(.51,.93,f);
  col+=vec3(.036,.028,.019)*c;
  col=mix(col,vec3(.65,.716,.29),weather*.16);
  vec4 borders=texelFetch(districts,ivec2(uv*vec2(textureSize(districts,0))),0);
  float idx=floor(borders.r*127.5+.5);
  float highlight=1.-step(.25,min(abs(idx-selected),abs(idx-hovered)));
  alpha*=(1.-highlight*.54)*(.26+.74*smoothstep(.81,3.7,range));
  col*=mix(vec3(1.),vec3(.29,.45,.61),night);
  gl_FragColor=sRGBTransferEOTF(vec4(col,clamp(alpha,0.,.84)));
}`;
