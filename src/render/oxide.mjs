// Local coordinates are evaluated after instancing so dirt does not swim
// over a convoy as it travels. All parts of a yard share the same scans.
// Palette entries below identify the physical substrate of some pieces.
import * as T from '../../vendor/three.module.min.js';
import {abrasion} from './abrasion.mjs';
import {images} from './images.mjs';
import oxide from '../../vendor/terrain/rust.webp';
import normal from '../../vendor/terrain/pitting.webp';
import {pavement} from './pavement.mjs';

const substrates={
  glass:[0x233333,0x263b40,0x15383d,0x202e31,0x483e33,0x24494f,0x1d3738],
  rubber:[0x201e1c,0x343130,0x242528,0x221f1d,0x171917,0x232522,0x292c2a],
  masonry:[0x857765,0xae8661,0x834832,0x81563c,0x817c70,0x968675,0x9b9078,0x6c6258,0x544b3d,0x805434],
  chrome:[0xb3a588,0x98a191,0xa29a81,0x65716b,0x434a46,0x454844,0x424640,0x879892,0xcd9557,0x8c9390],
  canvas:[0x887752,0x787448,0x65503a,0x8b613a,0x724831,0x875836,0x875335]
};
const types=Object.values(substrates).map(colors=>colors.map(c=>{
  const col=new T.Color(c);
  return 'sameColor(instanceColor,vec3('+col.toArray().map(v=>v.toFixed(6)).join(',')+'))';
}).join('+'));
let maps;
// Reduce apparent bulb brightness under a bright sky. This is the same
// exposure switch used by the rest of the photographic lighting rig.
export const bulbExposure={value:.56};
function tile(url){
  const t=images.load(url);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;
  return {value:t};
}
const channels='varying vec3 pos;varying vec3 axis;varying vec2 seam;varying vec4 kind;varying float offset;varying float canvasPart;\n';
export function primeSurfaces(){
  return maps??={oxide:tile(oxide),erosion:tile(normal),cement:pavement(),tooling:{value:abrasion()}};
}
// Baked landmark meshes supply physically distinct materials at each vertex.
// The regular yard kit instead carries the palette on individual instances.
export function weatheredMetal(authored=false){
  const mat=new T.MeshStandardMaterial({roughness:.74,metalness:.16,vertexColors:authored});
  const vs=authored?'attribute vec4 finish;attribute float cavity;attribute float grain;varying vec4 properties;varying float darken;\n':'';
  const fs=authored?'uniform float bulbExposure;varying vec4 properties;varying float darken;\n':'';
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,primeSurfaces());
    if(authored)shader.uniforms.bulbExposure=bulbExposure;
    shader.vertexShader=vs+channels+'float sameColor(vec3 a,vec3 b){return 1.-step(.00015,length(a-b));}\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',authored?`#include <begin_vertex>
      pos=position;
      axis=normal;
      seam=uv;
      properties=finish;
      darken=cavity;
      offset=grain;
      float glazing=1.-smoothstep(.17,.23,finish.x);
      kind=vec4(glazing,step(.73,finish.x)*(1.-step(.41,finish.z)),step(.8,finish.x)*step(.47,finish.z),smoothstep(.57,.75,finish.y));
      canvasPart=0.;`:`#include <begin_vertex>
      pos=(instanceMatrix*vec4(position,1.)).xyz;
      mat3 basis=mat3(instanceMatrix);
      vec3 sq=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
      axis=normalize(basis*(normal/max(vec3(1e-12),sq)));
      seam=uv;
      kind=vec4(${types.slice(0,4).join(',')});
      canvasPart=${types[4]};
      offset=fract(dot(instanceMatrix[3].xyz,vec3(234.48,129.27,67.82))); `);
    shader.fragmentShader=fs+channels+`uniform sampler2D oxide,erosion,cement,tooling;
      vec2 projection(vec3 p,vec3 a){
        return a.y>max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy;
      }
      `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 a=abs(normalize(axis));
        vec2 st=projection(pos,a);
        vec2 printUV=st*vec2(9.5,8.9)+vec2(.42,.78)+offset*.211;
        vec3 flakes=texture2D(oxide,printUV).rgb;
        vec2 pock=texture2D(erosion,printUV).rg-.50;
        vec2 rubble=texture2D(cement,st*vec2(12.7,-12.7)).rg;
        float soot=texture2D(oxide,st*vec2(37.,7.36)+offset).g;
        vec4 mark=texture2D(tooling,st*vec2(5.61,6.84)+vec2(offset*.4,offset*.73));
        float grit=(rubble.g-.33)*2.48;
        float glass=kind.x, tire=kind.y, wall=kind.z, steel=kind.w;
        float paint=max(0.,1.-glass-tire-wall-steel-canvasPart);
        float size=length(fwidth(pos));
        float sharp=1.-smoothstep(.0028,.014,size);
        vec2 e=min(seam,1.-seam);
        float edge=1.-smoothstep(.005,.048,min(e.x,e.y));
        // Rain gathers at panel seams. Stretch the signal along local
        // gravity on vertical faces. The top planes stay dry and dusty.
        float joinery=1.-smoothstep(.029,.14,min(e.x,e.y));
        float drip=smoothstep(.174,.303,.41-soot);
        float runoff=drip*(1.-smoothstep(.47,.87,a.y))*(.36+.64*joinery);
        float scar=mark.a*2.-1.003922;
        float fine=1.-smoothstep(.0005,.0026,size);
        float metalPart=paint+steel;
        float trench=smoothstep(.074,.57,scar)*fine*metalPart;
        float lip=smoothstep(.067,.54,-scar)*fine*metalPart;
        float coat=smoothstep(.12,.315,flakes.g+(soot-.235)*.31+(offset-.5)*.072);
        float decay=clamp((1.-coat)*(.38+.34*sharp)+runoff*.29*sharp+.08*joinery,0.,1.);
        float redScale=smoothstep(.572,.729,mark.r+mark.g*.18+.05*joinery-.085*coat)
          *metalPart*sharp;
        float salt=1.-smoothstep(.237,.411,rubble.g);
        float luma=dot(diffuseColor.rgb,vec3(.3,.6,.1));
        vec3 stains=mix(vec3(.072,.033,.014),vec3(.238,.092,.032),flakes.r*1.31);
        float damage=clamp(decay*(paint*.63+steel*.58)+redScale*.49,0.,.92);
        vec3 substrate=mix(diffuseColor.rgb,stains,damage);
        float chalk=smoothstep(.081,.535,pos.y)*.105;
        substrate=mix(substrate,vec3(luma),wall*.29+chalk+.086);
        substrate*=clamp(.912+grit*(.54+.78*wall)+.30*soot+.12*(offset-.5)-.16*decay,.29,1.47);
        substrate*=1.-.51*wall*salt;
        substrate*=1.-.28*runoff*sharp*(.83*wall+metalPart)-.153*trench;
        substrate*=1.+(mark.g-.479)*(.62*wall+.44*canvasPart+.19*metalPart)*sharp;
        float chalking=smoothstep(.62,.82,mark.g+.21*(mark.b-.5));
        substrate+=canvasPart*chalking*vec3(.118,.094,.07)*sharp;
        substrate+=tire*(.002+.016*salt)*vec3(.81,.63,.49)*sharp;
        float dust=(.031+salt*.116)*(.5+.5*sharp);
        substrate+=vec3(.241,.163,.104)*dust*(.29+.71*max(0.,axis.y))*(1.-.56*tire);
        float scraped=clamp(metalPart*sharp*(edge*(.085+.56*coat+.2*mark.g)+.33*chalking*redScale)+lip*.82,0.,1.);
        substrate=mix(substrate,vec3(.038,.021,.013),trench*.71);
        substrate=mix(substrate,vec3(.36,.307,.211)*(.65+soot),scraped*.68);
        substrate*=.71+.29*smoothstep(.0,.067,pos.y);
        diffuseColor.rgb=mix(substrate,diffuseColor.rgb*(.53+.61*flakes.r),glass);
        ${authored?`
        float stock=clamp(properties.z,.015,1.);
        float protection=(1.-stock)*.82;
        diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*(1.+.22*grit+.25*(mark.g-.5)*sharp),protection);
        diffuseColor.rgb*=1.-.75*darken;
        float lit=smoothstep(.04,.9,properties.w);
        diffuseColor.rgb*=1.-lit*.67;
        totalEmissiveRadiance+=vColor.rgb*properties.w*bulbExposure;`:''}
        `)
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=clamp(.563+.26*decay+.12*salt-.32*steel+.16*wall+.296*tire-.48*glass-.28*scraped+.11*grit+.19*redScale+.21*canvasPart+.085*trench,.072,.983);
        ${authored?'roughnessFactor=clamp(properties.x*.76+.24*roughnessFactor+.17*redScale+.09*darken+.067*grit-.21*scraped,.07,.98);':''}
      `)
      .replace('#include <metalnessmap_fragment>',`
        float metalnessFactor=clamp((.26*paint+.77*steel)*(1.-.77*decay)+.21*glass+.54*scraped-.17*redScale,.0,.97);
        ${authored?'metalnessFactor=clamp(properties.y*(1.-.6*decay*properties.z)+scraped*.33-.17*redScale,0.,.99);':''}
      `)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        // Carry the scan normal through the view-space tangent frame.
        // This keeps pits attached when an axle turns or the camera orbits.
        vec3 du=-dFdx(vViewPosition),dv=-dFdy(vViewPosition);
        vec3 l=cross(dv,normal),r=cross(normal,du);
        vec2 u=dFdx(st),v=dFdy(st);
        vec3 tangent=l*u.x+r*v.x,bitangent=l*u.y+r*v.y;
        float unit=inversesqrt(max(max(dot(tangent,tangent),dot(bitangent,bitangent)),1e-23));
        vec2 bumps=pock*(.75+.37*redScale)+vec2(grit,mark.b-.5)*(.063+wall*.22);
        float coreHeight=(trench-.37*lip+redScale*.38)*.000052;
        vec3 groove=(dFdx(coreHeight)*l+dFdy(coreHeight)*r)/max(abs(dot(du,l)),1e-12);
        float clarity=sharp*(1.-.97*glass);
        normal=normalize(normal+clarity*((tangent*bumps.x+bitangent*bumps.y)*unit
          +groove*min(1.,.236/max(.000001,length(groove)))));
      `)
      .replace('#include <opaque_fragment>',`
        // Reflections follow the camera, while dirt stays in place.
        if(glass>.5){
          vec3 eye=normalize(vViewPosition);
          vec3 skyRay=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
          float skyLight=smoothstep(-.16,.55,skyRay.y+.05*(flakes.r-.32));
          float fresnel=pow(1.-max(0.,dot(eye,normal)),3.);
          vec3 glassTint=mix(vec3(.105,.061,.034),vec3(.18,.282,.331),skyLight);
          float sheen=(.132+.28*fresnel)*(.71+.43*coat)*(1.-joinery*.56);
          outgoingLight+=glassTint*sheen*(.34+.66*sharp);
        }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey=()=> authored?'TexasSteel2':'TexasOxide4';
  return mat;
}
