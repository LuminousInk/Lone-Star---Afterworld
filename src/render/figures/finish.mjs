import * as T from '../../../vendor/three.module.min.js';
import {abrasion} from '../abrasion.mjs';
export function equipmentFinish(illustrated=false,surface=abrasion){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.68,metalness:.23});
  mat.userData.occlude=!illustrated;
  // Title-only sessions do not need to allocate a model texture.
  mat.onBeforeCompile=shader=>{
    shader.uniforms.patina={value:surface()};
    const varying='varying float vRecess;varying vec4 vFinish;varying vec3 vLocal;varying vec3 vAxis;\n';
    const fields=illustrated?'':'attribute float cavity;\n';
    shader.vertexShader=fields+'attribute vec4 finish;\n'+varying+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      vLocal=position;vAxis=normal;vFinish=finish;vRecess=${illustrated?'0.':'cavity'};`);
    shader.fragmentShader='uniform sampler2D patina;\n'+varying+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      // A convex ridge gets handled. The protected adjoining pocket
      // gathers dirt. Curvature is measured per centimetre of surface,
      // independent of the resolution of the display or the orbit camera.
      vec3 N=normalize(vAxis);
      vec3 dpX=dFdx(vLocal),dpY=dFdy(vLocal);
      float span=dot(dpX,dpX)+dot(dpY,dpY);
      float bend=(dot(dFdx(N),dpX)+dot(dFdy(N),dpY))/max(.000001,span);
      float closeUp=1.-smoothstep(.027,.99,span);
      float proud=smoothstep(.092,1.02,bend)*closeUp;
      float valley=smoothstep(.03,.94,-bend)*closeUp;
      vec3 blend=pow(abs(N),vec3(5.));
      blend/=max(dot(blend,vec3(1.)),.001);
      vec3 p=vLocal*.0271;
      vec4 grit=texture2D(patina,p.zy)*blend.x+texture2D(patina,p.xz)*blend.y+texture2D(patina,p.xy)*blend.z;
      float strength=vFinish.z;
      float dermis=(1.-smoothstep(.036,.066,vFinish.y))*(1.-smoothstep(.17,.192,vFinish.z))
        *smoothstep(.57,.7,vFinish.x)*closeUp;
      vec4 skinGrain=vec4(.5);
      if(dermis>.01){
        vec3 q=vLocal*.1273;
        skinGrain=texture2D(patina,q.zy)*blend.x+texture2D(patina,q.xz)*blend.y+texture2D(patina,q.xy)*blend.z;
      }
      float cleanGlass=1.-smoothstep(.005,.12,vFinish.w);
      float alloy=smoothstep(.13,.42,vFinish.y)*smoothstep(.14,.54,vFinish.z)*cleanGlass;
      // Velvet, leather and coarse linen wear back to pale fibers.
      // Window the weave by pixel footprint to prevent a moire pattern.
      float soft=(1.-smoothstep(.084,.17,vFinish.y))*smoothstep(.28,.51,vFinish.z)*cleanGlass;
      float linen=soft*smoothstep(.72,.86,vFinish.x);
      float leather=soft-linen;
      float weave=0.;
      if(soft>.02&&span<.013){
        vec3 thread=sin(vLocal*37.4+grit.g*2.);
        weave=dot(thread.yxx*thread.zzy,blend)*(1.-smoothstep(.002,.013,span));
      }
      float fuzz=soft*smoothstep(.55,.72,grit.g+.073*(grit.b-.5))*closeUp;
      float cavity=clamp(vRecess+.38*valley,0.,1.)*cleanGlass;
      float soil=cavity*cavity*strength;
      // A cut exposes two surfaces. The rolled lip catches a cold
      // reflection. The recess holds warm iron oxide and dark grit.
      float relief=grit.a*2.-1.003922;
      float core=smoothstep(.102,.64,relief)*closeUp;
      float lip=smoothstep(.076,.66,-relief)*closeUp;
      float dirt=smoothstep(.466,.716,grit.r+.27*(grit.g-.5));
      float bloom=grit.r+.47*(grit.g-.48)+.12*(grit.b-.5);
      float pores=smoothstep(.647,.834,grit.g+.145*(grit.b-.5));
      float rust=smoothstep(.651,.75,bloom+.075*cavity+.026*valley-.031*proud);
      float scaleLoss=smoothstep(.72,.8,bloom+.06*proud+.05*cavity);
      float scratch=core*alloy*strength;
      float wear=max(lip*.88,max(pores*(.26+.68*dirt),scaleLoss*.75));
      float exposed=strength*alloy*clamp(wear+proud*(.12+.67*smoothstep(.46,.69,grit.g)),0.,1.);
      float oxidized=alloy*strength*rust*(1.-exposed*.56);
      vec3 ironOxide=mix(vec3(.078,.027,.012),vec3(.268,.089,.028),grit.g);
      diffuseColor.rgb*=1.+strength*((grit.g-.5)*.61+(grit.b-.5)*.155-.39*dirt);
      diffuseColor.rgb=mix(diffuseColor.rgb,ironOxide,.85*oxidized);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.056,.033,.019),scratch*.84);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.424,.39,.31),exposed*.87);
      float chafe=leather*clamp(.22*core+.41*lip+.31*proud+.55*pores,0.,1.);
      diffuseColor.rgb*=1.+linen*weave*.176+.28*fuzz+.38*soft*(grit.b-.5);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.41,.261,.134),chafe*.31);
      diffuseColor.rgb*=.893+.107*max(N.y,0.);
      diffuseColor.rgb*=1.-.24*cavity-.126*soil;
      vec3 sand=vec3(.31,.221,.129);
      float coat=pow(max(N.y,0.),2.)*strength*(1.-cavity)*smoothstep(.45,.73,grit.r);
      diffuseColor.rgb=mix(diffuseColor.rgb,sand,coat*.165);
      float pigment=dermis*smoothstep(.61,.823,.45*grit.g+.28*grit.r+.46*skinGrain.r);
      float follicles=dermis*smoothstep(.54,.78,skinGrain.g+.074*(grit.b-.5));
      diffuseColor.rgb*=1.+dermis*((skinGrain.g-.5)*.554+(grit.r-.5)*.511+(grit.b-.5)*.427)-.29*follicles;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.102,.034,.017),pigment*.578);
      totalEmissiveRadiance+=vColor.rgb*vFinish.w;`)
      .replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(vFinish.x+strength*(.51-grit.g)*.31+.26*oxidized+.148*scratch-exposed*.225-.29*chafe+.074*fuzz+.16*soil+.1*coat+.09*follicles-.052*dermis,.115,.99);`)
      .replace('#include <metalnessmap_fragment>',`float metalnessFactor=clamp(vFinish.y+.36*exposed-.43*oxidized-.17*scratch-.13*soil-.075*coat,0.,.955);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        // The derivative of height follows the tilted surface in camera
        // space. Convert back to centimetres before differentiating so
        // the effect stays stable between portrait and map scales.
        vec3 sx=-dFdx(vViewPosition),sy=-dFdy(vViewPosition);
        float ratio=(length(dFdx(vLocal))+length(dFdy(vLocal)))/max(length(sx)+length(sy),.00000001);
        sx*=ratio;sy*=ratio;
        vec3 cx=cross(sy,normal),cy=cross(normal,sx);
        float det=dot(sx,cx);
        // A few hundredths of a millimetre of paint, leaving broad
        // manufactured surfaces far smoother than corroded cavities.
        float bump=strength*(grit.r*.051+grit.g*.022+grit.b*.0056)
          +oxidized*.012-exposed*.004-scratch*.019+lip*alloy*strength*.006
          +leather*(.011*grit.b+.021*grit.g)+linen*(.0031*weave+.017*grit.b)
          +dermis*(.009*skinGrain.g+.011*grit.b-.005*follicles);
        vec3 slope=sign(det)*(dFdx(bump)*cx+dFdy(bump)*cy)/max(abs(det),.000001);
        float steep=.14+oxidized*.105+scratch*.114;
        normal=normalize(normal-slope*min(1.,steep/max(.00001,length(slope))));`)
      .replace('#include <aomap_fragment>',`#include <aomap_fragment>
        reflectedLight.indirectDiffuse*=1.-.75*cavity;
        reflectedLight.indirectSpecular*=1.-.81*cavity;`)
      .replace('#include <opaque_fragment>',`
        float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
        outgoingLight+=rim*(.043+.123*grit.g)*soft*sqrt(max(vec3(.012),diffuseColor.rgb));
        outgoingLight+=vec3(.21,.174,.128)*rim*(.21+vFinish.y);
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey=()=> 'TexasEquipment4'+(illustrated?'Ink':'Metal');
  return mat;
}
