// Local coordinates are evaluated after instancing so dirt does not swim
// over a convoy as it travels. All parts of a yard share the same scans.
// Palette entries below identify the physical substrate of some pieces.
import * as T from '../../vendor/three.module.min.js';
import {images} from './images.mjs';
import oxide from '../../vendor/terrain/rust.webp';
import normal from '../../vendor/terrain/pitting.webp';
import cement from '../../vendor/terrain/roadbed.webp';

const substrates={
  glass:[0x233333,0x263b40,0x15383d,0x202e31,0x483e33,0x24494f,0x1d3738],
  rubber:[0x201e1c,0x343130,0x242528,0x221f1d,0x171917,0x232522],
  masonry:[0x857765,0xae8661,0x834832,0x81563c,0x817c70,0x968675,0x9b9078,0x6c6258,0x544b3d,0x805434],
  chrome:[0xb3a588,0x98a191,0xa29a81,0x65716b,0x434a46,0x454844,0x424640,0x879892,0xcd9557,0x8c9390]
};
const types=Object.values(substrates).map(colors=>colors.map(c=>{
  const col=new T.Color(c);
  return 'sameColor(instanceColor,vec3('+col.toArray().map(v=>v.toFixed(6)).join(',')+'))';
}).join('+'));
let maps;
function tile(url){
  const t=images.load(url);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;
  return {value:t};
}
const channels='varying vec3 pos;varying vec3 axis;varying vec2 seam;varying vec4 kind;varying float offset;\n';
export function primeSurfaces(){
  return maps??={oxide:tile(oxide),erosion:tile(normal),cement:tile(cement)};
}
export function weatheredMetal(){
  const mat=new T.MeshStandardMaterial({roughness:.74,metalness:.16});
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,primeSurfaces());
    shader.vertexShader=channels+'float sameColor(vec3 a,vec3 b){return 1.-step(.00015,length(a-b));}\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      pos=(instanceMatrix*vec4(position,1.)).xyz;
      axis=normalize(mat3(instanceMatrix)*normal);
      seam=uv;
      kind=vec4(${types.join(',')});
      offset=fract(dot(instanceMatrix[3].xyz,vec3(234.48,129.27,67.82))); `);
    shader.fragmentShader=channels+`uniform sampler2D oxide,erosion,cement;
      vec2 projection(vec3 p,vec3 a){
        return a.y>max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy;
      }
      `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 a=abs(normalize(axis));
        vec2 st=projection(pos,a);
        vec2 printUV=st*vec2(9.5,8.9)+vec2(.42,.78)+offset*.211;
        vec3 flakes=texture2D(oxide,printUV).rgb;
        vec2 pock=texture2D(erosion,printUV).rg-.50;
        vec2 rubble=texture2D(cement,st*12.7).rg;
        float soot=texture2D(oxide,st*vec2(37.,7.36)+offset).g;
        float grit=(rubble.g-.33)*2.48;
        float glass=kind.x, tire=kind.y, wall=kind.z, steel=kind.w;
        float paint=max(0.,1.-glass-tire-wall-steel);
        float size=length(fwidth(pos));
        float sharp=1.-smoothstep(.0028,.014,size);
        vec2 e=min(seam,1.-seam);
        float edge=1.-smoothstep(.005,.048,min(e.x,e.y));
        float coat=smoothstep(.12,.315,flakes.g+(soot-.235)*.31+(offset-.5)*.072);
        float decay=(1.-coat)*(.41+.44*sharp);
        float salt=1.-smoothstep(.237,.411,rubble.g);
        float luma=dot(diffuseColor.rgb,vec3(.3,.6,.1));
        vec3 stains=mix(vec3(.072,.033,.014),vec3(.238,.092,.032),flakes.r*1.31);
        float damage=decay*(paint*.663+steel*.61);
        vec3 substrate=mix(diffuseColor.rgb,stains,damage);
        float chalk=smoothstep(.081,.535,pos.y)*.105;
        substrate=mix(substrate,vec3(luma),wall*.29+chalk+.086);
        substrate*=clamp(.912+grit*(.54+.78*wall)+.30*soot+.12*(offset-.5)-.16*decay,.29,1.47);
        substrate*=1.-.51*wall*salt;
        float dust=(.031+salt*.116)*(.5+.5*sharp);
        substrate+=vec3(.241,.163,.104)*dust*(.29+.71*max(0.,axis.y));
        float scraped=edge*sharp*(paint+steel)*(.19+.58*coat);
        substrate=mix(substrate,vec3(.36,.307,.211)*(.55+soot),scraped*.59);
        substrate*=.71+.29*smoothstep(.0,.067,pos.y);
        diffuseColor.rgb=mix(substrate,diffuseColor.rgb*(.53+.61*flakes.r),glass);
        `)
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=clamp(.563+.26*decay+.12*salt-.32*steel+.16*wall+.296*tire-.48*glass-.24*scraped+.17*grit,.072,.983);
      `)
      .replace('#include <metalnessmap_fragment>',`
        float metalnessFactor=clamp((.26*paint+.77*steel)*(1.-.77*decay)+.21*glass+.52*scraped,.0,.97);
      `)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec2 bumps=pock*.79+vec2(grit,soot-.231)*.161;
        normal=normalize(normal+vec3(bumps,0.)*sharp*(1.-.95*glass));
      `);
  };
  mat.customProgramCacheKey=()=> 'TexasOxide2';
  return mat;
}
