// A single depth pass shared by the strategic map and the ground camera.
// The sRGB attachment stores ordinary painted color with more shadow precision.
// Lighting, haze accumulation and contact occlusion all operate in linear space.
import * as T from '../../vendor/three.module.min.js';

import {atmosphere} from './shaders/atmosphere.glsl.mjs';
import {surfaceSamples} from './resolution.mjs';
import {airborneDust} from './shaders/fog.glsl.mjs';
import {skyProjection} from './skies.mjs';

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
uniform bool smoothEdges;
float worldZ(vec2 p){
  float z=texture2D(depth,p).r;
  return nearClip*80./(80.-z*(80.-nearClip));
}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
${skyProjection}
${airborneDust}
${atmosphere}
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
  // Atmospheric extinction follows the horizontal distance through the dust.
  float y=max(0.,ray.y);
  float radius=length(ray-glowDir);
  // Sample the light above the distant ridge, never the final panorama
  // scanline stretched over every ray below the horizon.
  vec3 clearRay=normalize(vec3(ray.x,max(.014,ray.y+.018),ray.z));
  vec3 sky=dome(clearRay,glowDir,0.);
  vec2 horizon=normalize(ray.xz+vec2(.00001));
  vec2 slope=vec2(-horizon.y,horizon.x)*ray.y;
  float field=textureLod(noiseField,.26*horizon+vec2(.49,.38),2.12).g;
  vec2 wind=vec2(.00049,-.00067)*clock;
  vec2 siltUV=horizon*.637+ray.y*(horizon*1.73+slope)+wind;
  float trail=textureLod(noiseField,siltUV,1.47).b;
  float stratum=exp(-y*11.8)*(.26+.31*field+.19*trail);
  vec3 mottle=vec3(.63,.459,.311)+scatter*vec3(.59,.27,.091);
  if(evening<.12)mottle=vec3(.677,.631,.545)+.08*scatter;
  if(night>.01){
    mottle=vec3(.046,.054,.085)+vec3(.047,.048,.078)*scatter;
    sky+=stars(ray)*smoothstep(.029,.23,y)*vec3(.42,.59,.72);
    float maria=texture2D(noiseField,ray.xy*15.-.12).g;
    float moon=1.-smoothstep(.014,.016,radius);
    sky+=vec3(.29,.41,.61)*(.054*scatter+.21*exp(-radius*28.));
    sky=mix(sky,vec3(.8,.91,1.)*(.34+1.02*maria),moon);
  }else{
    float disc=1.-smoothstep(.010,.012,radius);
    sky+=vec3(.94,.49,.17)*exp(-radius*12.)*.54+.096*gold*scatter;
    sky=mix(sky,max(sky,vec3(1.33,1.255,1.18)),disc);
  }
  sky=cloudDeck(sky,ray,scatter);
  sky=mix(sky,mottle,stratum);
  // Layered foothills and airborne silt bridge the edge of the playable state.
  float spine=textureLod(noiseField,horizon*.933,2.851).b;
  float grit=textureLod(noiseField,horizon*2.547,1.873).r;
  float ledge=textureLod(noiseField,horizon*.411-vec2(.416,.192),1.719).g;
  float crest=.004+(field-.42)*.076+(spine-.47)*.031+(grit-.5)*.006;
  float footline=-.018+(ledge-.432)*.074+(spine-.512)*.023;
  float cut=1.-smoothstep(crest,crest+.0036,ray.y);
  float foot=1.-smoothstep(footline-.002,footline+.0017,ray.y);
  vec3 dust=mottle*vec3(.69,.754,.849)*(.846+.203*trail);
  // Slopes fall into cooler atmospheric layers below the horizon.
  sky=mix(sky,dust,cut*.683);
  sky=mix(sky,dust*vec3(.659,.745,.869),foot*.72);
  float bank=textureLod(noiseField,3.45*siltUV+wind,1.4).g;
  sky=mix(sky,mottle*vec3(.55,.564,.623)*(.918+.168*bank),1.-smoothstep(-.093,.005,ray.y));
  return mix(sky,vec3(.172,.205,.115)*(1.-night*.84)+.31*sky,storm*.84);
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
  // A band can be closer than the gate but is still in the player's
  // depth of field. Save shallow focus for a deliberate portrait.
  blur*=mix(.18,1.,max(street,step(focus,z)));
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
  float aa=.027+.232*smoothstep(.013,.27,contrast);
  vec3 col=mix(src,av,max(aa,blur*.71));
  if(smoothEdges&&blur<.36&&contrast>.006){
    // The tangent is perpendicular to the brightness gradient. Follow it
    // across a step in the silhouette without smearing a nearby parallel edge.
    float l=luma(src),ln=luma(n),ls=luma(s),le=luma(e),lw=luma(w);
    float darkest=min(l,min(min(ln,ls),min(le,lw)));
    float lightest=max(l,max(max(ln,ls),max(le,lw)));
    float spread=lightest-darkest;
    vec2 axis=vec2(ls-ln,le-lw);
    float major=max(abs(axis.x),abs(axis.y));
    if(spread>.016+lightest*.12&&major>.009){
      vec2 d=axis*pixel/major;
      vec3 inner=.5*(texture2D(picture,tex-d*.56).rgb+texture2D(picture,tex+d*.56).rgb);
      vec3 outer=.5*(texture2D(picture,tex-d*1.27).rgb+texture2D(picture,tex+d*1.27).rgb);
      float farLight=luma(outer);
      float weight=smoothstep(.07,.36,contrast/spread);
      if(farLight<darkest||farLight>lightest)weight=0.;
      vec3 smoothStep=mix(inner,outer,weight*.41);
      col=mix(col,mix(smoothStep,av,.18),(.411+.214*weight)*(1.-blur));
    }
  }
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
  col*=1.-min(.54,ao*.088);
  float gleam=max(0.,dot(ray,glowDir));
  float scatter=pow(gleam,19.);
  vec3 amber=mix(vec3(1.,.74,.39),vec3(1.,.43,.125),evening);
  vec3 tint=mix(vec3(.347,.324,.29),amber,scatter*.763);
  tint=mix(tint,vec3(.496,.519,.539),1.-smoothstep(.03,.5,evening));
  tint=mix(tint,vec3(.025,.046,.089)+vec3(.036,.044,.062)*scatter,night);
  float path=max(0.,z-focus*1.16);
  float haze=nearMap*.083*(1.-exp(-path*.51))+close*(1.-exp(-path*.485))*.65;
  haze+=street*.103*(1.-exp(-6.61*path));
  haze+=close*.066*(1.-exp(-2.86*path))*smoothstep(-.19,.05,ray.y);
  float rayLength=z/max(.01,dot(ray,-basis[2]));
  vec3 surface=eye+ray*rayLength;
  if(z<28.&&focus<13.){
    vec2 shadowPos=surface.xz+glowDir.xz*max(0.,1.62-surface.y)/max(.16,glowDir.y);
    float shade=cloudMass(shadowPos)*(1.-smoothstep(7.,13.,focus));
    float preserve=1.-smoothstep(.46,1.,max(max(col.r,col.g),col.b));
    col*=1.-shade*preserve*vec3(.203,.159,.098)*(1.-.61*night);
  }
  float depthHaze=lowAir(min(path,5.),ray.y*min(path,5.));
  haze+=(1.-haze)*depthHaze*close*.68;
  tint=mix(tint,vec3(.51,.278,.094)*(1.-.82*night),.57*parched);
  tint=mix(tint,vec3(.178,.258,.184)*(1.-.81*night),.73*storm);
  col=veil(col,ray,z);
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
  // Retain glowing visors and the amber command markings. Desaturate
  // the strongest pigments as the film rolls through the highlights.
  float slope=.981+.038*night-.155*smoothstep(.56,1.,lum);
  display=mix(vec3(lum),display,slope);
  display+=(vec3(-.008,.005,.017)*(1.-lum)+vec3(.025,.01,-.007)*lum)*nearMap;
  // Roll off desert highlights while preserving black detail and fine
  // abrasion. Tint only reflected sky in the cool end of the curve.
  float shoulder=smoothstep(.43,.981,lum);
  display+=nearMap*vec3(-.005,.004,.012)*(1.-smoothstep(.04,.31,lum));
  display=display*(1.133-.088*shoulder)-.026;
  display+=nearMap*.036*(smoothstep(vec3(.035),vec3(.92),display)-display);
  display+=vec3(.037,.009,-.014)*shoulder*evening*(1.-night);
  display=mix(display,vec3(.912)+.095*(display-vec3(.912)),
      smoothstep(.966,1.53,lum));
  display*=1.-.088*dot(ndc,ndc);
  gl_FragColor=vec4(display,1.);
}`;
export function fieldLens(renderer,map,software){
  const {rough:noiseField,atlas,districts,oldVision,vision,blend,dust,selected,hovered,parched,silt,dustFloor}=map;
  const viewport=new T.Vector2();
  renderer.getDrawingBufferSize(viewport);
  const depth=new T.DepthTexture(viewport.x,viewport.y,T.UnsignedIntType);
  const samples=mode=>surfaceSamples({width:innerWidth,height:innerHeight,
    native:software?1:Math.min(devicePixelRatio,1.6),mode,software,limit:renderer.capabilities.maxSamples});
  const target=new T.WebGLRenderTarget(viewport.x,viewport.y,{
    depthTexture:depth,colorSpace:T.SRGBColorSpace,samples:samples('auto')
  });
  const uniforms={picture:{value:target.texture},depth:{value:depth},noiseField,
    atlas,districts,oldVision,vision,blend,dust,selected,hovered,parched,silt,dustFloor,
    smoothEdges:{value:false},pixel:{value:new T.Vector2(1/viewport.x,1/viewport.y)},span:{value:new T.Vector2()},basis:{value:new T.Matrix3()},
    eye:{value:new T.Vector3()},glowDir:{value:new T.Vector3(-.81,.082,-.58).normalize()},
    focus:{value:5},nearClip:{value:.035},clock:{value:0},night:{value:0},evening:{value:.35},storm:{value:0}};
  const post=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;post.add(quad);
  // Changing canvas.width clears the compositor surface. On WebKit the
  // discarded frame can remain visible over the next paint. Keep the DOM
  // canvas stable and resize only the offscreen map and its colour pass.
  // The post shader already returns display-encoded RGB, so the final
  // bilinear copy must not apply another tone curve or colour conversion.
  const small=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const copy=new T.ShaderMaterial({
    uniforms:{frameTexture:{value:small.texture}},vertexShader,
    fragmentShader:'varying vec2 tex; uniform sampler2D frameTexture; void main(){gl_FragColor=texture2D(frameTexture,tex);}',
    depthTest:false,depthWrite:false,toneMapped:false
  });
  let ratio=renderer.getPixelRatio(),scaled=false;
  renderer.info.autoReset=false;
  function render(scene,cam,u,disc,mode){
    const next=samples(mode);
    if(target.samples!==next){
      target.dispose();target.samples=next;
    }
    uniforms.smoothEdges.value=!next&&mode!=='battery';
    const c=cam.camera,h=Math.tan(c.fov*Math.PI/360);
    uniforms.span.value.set(h*c.aspect,h);uniforms.basis.value.setFromMatrix4(c.matrixWorld);
    uniforms.focus.value=cam.distance;uniforms.nearClip.value=c.near;uniforms.eye.value.copy(c.position);
    uniforms.firmament=u.firmament;
    uniforms.clock.value=u.time.value;uniforms.storm.value=u.weather.value;
    uniforms.evening.value=u.evening.value;uniforms.night.value=u.night.value;
    uniforms.glowDir.value.copy(disc);
    renderer.info.reset();renderer.setRenderTarget(target);renderer.render(scene,c);
    renderer.setRenderTarget(scaled?small:null);renderer.render(post,camera);
    if(scaled){
      quad.material=copy;
      renderer.setRenderTarget(null);renderer.render(post,camera);
      quad.material=mat;
    }
  }
  function resize(next=renderer.getPixelRatio()){
    ratio=next;scaled=ratio!==renderer.getPixelRatio();
    renderer.getSize(viewport).multiplyScalar(ratio).floor().max(new T.Vector2(1,1));
    target.setSize(viewport.x,viewport.y);
    if(scaled)small.setSize(viewport.x,viewport.y);
    uniforms.pixel.value.set(1/viewport.x,1/viewport.y);
  }
  return {render,resize,get samples(){return target.samples},get ratio(){return ratio},
    get width(){return target.width},get height(){return target.height},
    dispose(){target.dispose();depth.dispose();mat.dispose();small.dispose();copy.dispose();quad.geometry.dispose()}};
}
