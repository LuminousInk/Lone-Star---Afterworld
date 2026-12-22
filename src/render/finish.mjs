// A single depth pass shared by the strategic map and the ground camera.
// The sRGB attachment stores ordinary painted color with more shadow precision.
// Lighting, haze accumulation and contact occlusion all operate in linear space.
import * as T from '../../vendor/three.module.min.js';

const vertexShader=/* glsl */`
varying vec2 tex;
void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const fragmentShader=/* glsl */`
varying vec2 tex;
uniform sampler2D picture,depth,noiseField;
uniform vec2 pixel,span;
uniform vec3 eye,glowDir;
uniform mat3 basis;
uniform float focus,clock,storm,evening,nearClip,night;
float worldZ(vec2 p){
  float z=texture2D(depth,p).r;
  return nearClip*80./(80.-z*(80.-nearClip));
}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float clouds(vec2 p){
  vec2 q=vec2(p.x*.48,p.y*1.35);
  float a=texture2D(noiseField,q).g;
  float b=texture2D(noiseField,q*2.2+.004*clock).b;
  float c=texture2D(noiseField,q*5.4).g;
  return a*.65+b*.29+c*.12;
}
float stars(vec3 ray){
  // Static celestial sphere. A three-axis lattice has no visible longitude seam.
  vec3 q=ray*158.;
  vec3 f=fract(q)-.5;
  vec3 p=fract(floor(q)*vec3(.1031,.11369,.13787));
  p+=dot(p,p.yzx+19.19);
  float intensity=fract((p.x+p.y)*p.z);
  float power=smoothstep(.832,.991,intensity);
  vec3 j=fract(p.yzx*7.7)-.5;
  vec3 pos=f-j*.43;
  pos-=ray*dot(pos,ray);
  float d=length(pos);
  return (.52+.12*sin(clock*1.3+intensity*201.))*power*pow(1.-smoothstep(.013,.167,d),1.76);
}
vec3 sunset(vec3 ray,vec3 gold,float scatter){
  // The horizon stays in world space when the camera orbits the band.
  float facing=max(0.,dot(normalize(ray.xz),normalize(glowDir.xz)));
  float y=max(.0,ray.y);
  float a=1.-exp(-y*9.);
  vec3 horizon=mix(vec3(.71,.48,.28),gold,facing*facing*.8);
  vec3 zenith=mix(vec3(.09,.30,.47),vec3(.035,.092,.185),evening);
  vec3 sky=mix(horizon,zenith,a);
  vec2 p=ray.xz/(y+.035)*.034+vec2(clock*.001,.0);
  float cloud=clouds(p*.41+ray.xy*.164);
  float shade=smoothstep(.48,.68,cloud);
  float edge=smoothstep(.41,.51,cloud)*(1.-smoothstep(.51,.55,cloud));
  sky=mix(sky,mix(vec3(.27,.20,.18),gold*.92,.49*facing),shade*.8);
  sky+=vec3(1.,.63,.21)*edge*(.23+.2*scatter);
  float radius=length(ray-glowDir);
  float disc=1.-smoothstep(.035,.037,radius);
  sky+=vec3(1.,.37,.068)*scatter*(1.-shade*.56)*.52;
  sky=mix(sky,vec3(1.,.964,.67),disc*(1.-shade*.68));
  if(evening<.12){
    horizon=vec3(.604,.727,.759);
    sky=mix(horizon,vec3(.067,.278,.562),1.-exp(-y*3.4));
    sky=mix(sky,mix(vec3(.83,.881,.947),vec3(.46,.55,.65),smoothstep(.51,.68,cloud)),shade);
    sky+=.17*edge+disc*vec3(1.,.946,.814);
  }
  if(night>.01){
    horizon=mix(vec3(.045,.061,.12),vec3(.118,.095,.163),facing*facing);
    sky=mix(horizon,vec3(.0019,.0058,.026),1.-exp(-y*11.4));
    sky+=stars(ray)*smoothstep(.018,.142,y)*(1.-shade*.88)*vec3(.79,.913,1.);
    sky=mix(sky,vec3(.036,.062,.121)*(.54+facing*.55),shade*.7);
    float phase=texture2D(noiseField,ray.xy*7.+.54).g;
    vec3 moon=(vec3(.84,.892,1.)+.63*(phase-.5))*disc;
    sky+=(moon+vec3(.165,.255,.51)*(.25*scatter+exp(-22.*radius)))*(1.-.61*shade);
  }
  // Successive cut ridges soften the join between the map and infinity.
  float ridge=texture2D(noiseField,.19*ray.xz+.5).g;
  float knob=texture2D(noiseField,1.66*ray.xz).b;
  float peak=.011+(ridge-.41)*.091+(knob-.5)*.021;
  float farRidge=1.-smoothstep(peak,peak+.003,ray.y);
  float nearRidge=1.-smoothstep(.6*peak-.009,.6*peak-.006,ray.y);
  sky=mix(sky,horizon,1.-smoothstep(-.012,.012,ray.y));
  sky=mix(sky,vec3(.51,.239,.145)+vec3(.42,.29,.12)*scatter,farRidge*.62);
  sky=mix(sky,vec3(.22,.145,.136)+vec3(.41,.19,.064)*scatter,nearRidge*.69);
  sky=mix(sky,vec3(.28,.181,.132)+vec3(.35,.15,.032)*scatter,1.-smoothstep(-.073,.001,ray.y));
  if(night>.01){
    sky=mix(sky,vec3(.038,.055,.101),farRidge);
    sky=mix(sky,vec3(.016,.025,.055),nearRidge);
  }
  return mix(sky,vec3(.151,.202,.099)*(1.-night*.88)+.36*sky,storm*.81);
}
float occluder(float z,vec2 direction,float reach){
  float d=(z-worldZ(tex+direction*pixel))/reach;
  return smoothstep(.044,.28,d)*(1.-smoothstep(.32,1.7,d));
}
void main(){
  float z=worldZ(tex);
  vec2 ndc=tex*2.-1.;
  vec3 ray=basis*normalize(vec3(ndc*span,-1.));
  float close=1.-smoothstep(.83,3.7,focus);
  float nearMap=1.-smoothstep(3.,9.,focus);
  float optical=clamp(abs((z-focus)/max(z,.001)),0.,1.);
  float street=1.-smoothstep(.18,.54,focus);
  float blur=smoothstep(.18,.76,optical)*close;
  vec3 src=texture2D(picture,tex).rgb;
  // Local contrast antialiasing. On close focus use the same taps to take
  // detail out of distant grass and scenery, keeping the figure crisp.
  vec2 r=pixel*(.76+1.55*blur);
  vec3 e=texture2D(picture,tex+vec2(r.x,0.)).rgb;
  vec3 w=texture2D(picture,tex-vec2(r.x,0.)).rgb;
  vec3 n=texture2D(picture,tex+vec2(0.,r.y)).rgb;
  vec3 s=texture2D(picture,tex-vec2(0.,r.y)).rgb;
  vec3 av=.25*(n+s+e+w);
  float contrast=abs(luma(av-src));
  float aa=.08+.3*smoothstep(.013,.27,contrast);
  vec3 col=mix(src,av,max(aa,blur*.71));
  if(street>.001&&blur>.12){
    // Short depth-aware taps preserve the silhouette of the foreground
    // figure, especially the feather tips and exposed wiring.
    vec3 sum=src+2.*av;
    float count=3.;
    for(int j=0;j<11;j++){
      float k=float(j)+1.,a=k*2.399963;
      vec2 offset=vec2(cos(a),sin(a))*sqrt(k)*1.6*blur*street*pixel;
      float depthSample=worldZ(tex+offset);
      float reject=smoothstep(.15,.35,abs((depthSample-focus)/max(depthSample,.001)));
      sum+=texture2D(picture,tex+offset).rgb*reject;
      count+=reject;
    }
    col=mix(col,sum/count,street*smoothstep(.18,.96,blur));
  }
  float scale=min(1.35,.48+.75*nearMap)*(.6+.52*close);
  vec2 rr=vec2(4.45,1.84)*scale;
  float reach=z*.018;
  float ao=occluder(z,rr,reach)+occluder(z,-rr,reach)+occluder(z,vec2(rr.y,-rr.x),reach)+occluder(z,vec2(-rr.y,rr.x),reach);
  vec2 k=vec2(1.20,3.12)*scale;
  ao+=occluder(z,k,reach*.48)+occluder(z,-k,reach*.48)+occluder(z,vec2(-k.y,k.x),reach*.48)+occluder(z,vec2(k.y,-k.x),reach*.48);
  col*=1.-min(.46,ao*.075);
  float gleam=max(0.,dot(ray,glowDir));
  float scatter=pow(gleam,19.);
  vec3 amber=mix(vec3(1.,.74,.39),vec3(1.,.43,.125),evening);
  vec3 tint=mix(vec3(.365,.307,.26),amber,scatter*.79);
  tint=mix(tint,vec3(.442,.586,.692),1.-smoothstep(.03,.5,evening));
  tint=mix(tint,vec3(.025,.046,.089)+vec3(.036,.044,.062)*scatter,night);
  float path=max(0.,z-focus*1.16);
  float haze=nearMap*.13*(1.-exp(-path*.63))+close*(1.-exp(-path*.55))*.74;
  haze+=street*.14*(1.-exp(-6.61*path));
  col=mix(col,tint,haze);
  float horizon=close*smoothstep(1.8+focus*.6,6.8+focus,z)*smoothstep(-.215,-.025,ray.y);
  if(horizon>.001)col=mix(col,sunset(ray,amber,scatter),horizon);
  // A little dust catches the last light, especially in the direction of the sun.
  col+=mix(vec3(1.,.46,.13),vec3(.23,.366,.725),night)*scatter*.054*close;
  col+=max(av-.54,vec3(0.))*.13;
  if(night>.01){
    // Windows, barrels, camp fires and rifle cells keep their own color.
    // Accumulate only high luminance at two radii.
    vec3 light=vec3(0.);
    for(int j=0;j<12;j++){
      float a=2.399963*(float(j)+1.);
      vec2 offset=vec2(cos(a),sin(a))*(3.+float(j)*1.28)*pixel;
      vec3 sampleColor=texture2D(picture,tex+offset).rgb;
      light+=sampleColor*smoothstep(.23,.78,luma(sampleColor));
    }
    col+=light*.043;
  }
  vec3 display=sRGBTransferOETF(vec4(max(col,vec3(0.)),1.)).rgb;
  float lum=luma(display);
  display=mix(vec3(lum),display,1.088);
  display+=(vec3(-.009,.013,.035)*(1.-lum)+vec3(.026,.003,-.014)*lum)*nearMap;
  display=display*(1.044-.028*lum)-.012;
  display*=1.-.088*dot(ndc,ndc);
  gl_FragColor=vec4(display,1.);
}`;
export function fieldLens(renderer,noiseField,software){
  const viewport=new T.Vector2();
  renderer.getDrawingBufferSize(viewport);
  const depth=new T.DepthTexture(viewport.x,viewport.y,T.UnsignedIntType);
  const target=new T.WebGLRenderTarget(viewport.x,viewport.y,{
    depthTexture:depth,colorSpace:T.SRGBColorSpace,samples:software||renderer.getPixelRatio()>1.25?0:Math.min(4,renderer.capabilities.maxSamples)
  });
  const uniforms={picture:{value:target.texture},depth:{value:depth},noiseField,
    pixel:{value:new T.Vector2(1/viewport.x,1/viewport.y)},span:{value:new T.Vector2()},basis:{value:new T.Matrix3()},
    eye:{value:new T.Vector3()},glowDir:{value:new T.Vector3(-.81,.082,-.58).normalize()},
    focus:{value:5},nearClip:{value:.035},clock:{value:0},night:{value:0},evening:{value:.35},storm:{value:0}};
  const post=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;post.add(quad);
  renderer.info.autoReset=false;
  function render(scene,cam,u,disc){
    const c=cam.camera,h=Math.tan(c.fov*Math.PI/360);
    uniforms.span.value.set(h*c.aspect,h);uniforms.basis.value.setFromMatrix4(c.matrixWorld);
    uniforms.focus.value=cam.distance;uniforms.nearClip.value=c.near;uniforms.eye.value.copy(c.position);
    uniforms.clock.value=u.time.value;uniforms.storm.value=u.weather.value;
    uniforms.evening.value=u.evening.value;uniforms.night.value=u.night.value;
    uniforms.glowDir.value.copy(disc);
    renderer.info.reset();renderer.setRenderTarget(target);renderer.render(scene,c);
    renderer.setRenderTarget(null);renderer.render(post,camera);
  }
  function resize(){
    renderer.getDrawingBufferSize(viewport);target.setSize(viewport.x,viewport.y);
    uniforms.pixel.value.set(1/viewport.x,1/viewport.y);
  }
  return {render,resize,dispose(){target.dispose();depth.dispose();mat.dispose();quad.geometry.dispose()}};
}
