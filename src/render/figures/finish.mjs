import * as T from '../../../vendor/three.module.min.js';
// A deterministic, seamless multi-channel wear map in local centimetres.
// Mipmaps preserve fine hardware edges when the portrait is reduced.
function patina(){
  let state=29374;
  const rnd=()=>((state=(1664525*state+1013904223)>>>0)/4294967296);
  const n=256,buf=new Uint8Array(n*n*4);
  const grids=[4,8,16,32,64,128,256].map(size=>[size,Float32Array.from({length:size*size},rnd)]);
  function noise(x,y,[m,values]){
    const u=x*m/n,v=y*m/n,a=Math.floor(u),b=Math.floor(v);
    const at=(i,j)=>values[((i+a)%m)+((j+b)%m)*m];
    const mix=(p,q,f)=>p+(q-p)*f*f*(3-2*f);
    return mix(mix(at(0,0),at(1,0),u-a),mix(at(0,1),at(1,1),u-a),v-b);
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const o=(x+y*n)*4;
    const [a,b,c,d,e,f,g]=grids.map(i=>noise(x,y,i));
    buf[o]=(a*.23+b*.20+c*.20+d*.14+e*.12+f*.08+g*.03)*255;
    buf[o+1]=(d*.32+e*.27+f*.20+g*.21)*255;
    buf[o+2]=g*255;buf[o+3]=0;
  }
  for(let i=0;i<286;i++){
    const a=rnd()*6.28,x=rnd()*256,y=rnd()*256,m=3+42*rnd()**3;
    for(let j=0;j<m;j++){
      const k=(Math.round(x+j*Math.cos(a))&255)+(Math.round(y+j*Math.sin(a))&255)*256;
      buf[k*4+3]=30+190*rnd();
    }
  }
  const tex=new T.DataTexture(buf,n,n,T.RGBAFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;
  return tex;
}
let wear=null;
export function equipmentFinish(illustrated=false){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.68,metalness:.23});
  mat.userData.occlude=!illustrated;
  wear??=patina();
  mat.onBeforeCompile=shader=>{
    shader.uniforms.patina={value:wear};
    const varying='varying float vRecess;varying vec4 vFinish;varying vec3 vLocal;varying vec3 vAxis;\n';
    const fields=illustrated?'':'attribute float cavity;\n';
    shader.vertexShader=fields+'attribute vec4 finish;\n'+varying+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      vLocal=position;vAxis=normal;vFinish=finish;vRecess=${illustrated?'0.':'cavity'};`);
    shader.fragmentShader='uniform sampler2D patina;\n'+varying+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      vec3 blend=pow(abs(vAxis),vec3(4.));
      blend/=max(dot(blend,vec3(1.)),.001);
      vec3 p=vLocal*.033;
      vec4 grit=texture2D(patina,p.zy)*blend.x+texture2D(patina,p.xz)*blend.y+texture2D(patina,p.xy)*blend.z;
      float strength=vFinish.z;
      float dirt=smoothstep(.49,.72,grit.r+.18*(grit.g-.5));
      float fleck=smoothstep(.6,.83,grit.g+.09*(grit.b-.5));
      float scratch=smoothstep(.12,.66,grit.a);
      float exposed=strength*(max(fleck*(.3+.7*dirt),scratch*.54));
      diffuseColor.rgb*=1.+strength*((grit.g-.5)*.56+(grit.b-.5)*.21-.43*dirt);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.087,.036,.014),.46*strength*dirt*vFinish.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.48,.33),exposed*vFinish.y*.8);
      diffuseColor.rgb*=.88+.12*max(vAxis.y,0.);
      // Occluded seams accumulate dark sediment, while exposed ridges
      // pick up wind-blown mineral dust. Keep glass and lamps clear.
      float cavity=vRecess*(1.-smoothstep(.01,.15,vFinish.w));
      float soil=cavity*cavity*strength;
      diffuseColor.rgb*=1.-.23*cavity-.116*soil;
      vec3 sand=vec3(.31,.221,.129);
      float coat=pow(max(vAxis.y,0.),2.)*strength*(1.-cavity)*smoothstep(.45,.73,grit.r);
      diffuseColor.rgb=mix(diffuseColor.rgb,sand,coat*.165);
      totalEmissiveRadiance+=vColor.rgb*vFinish.w;`)
      .replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(vFinish.x+strength*(.5-grit.g)*.29-exposed*.18+.14*soil+.088*coat,.115,.99);`)
      .replace('#include <metalnessmap_fragment>',`float metalnessFactor=clamp(vFinish.y+.18*exposed-.12*soil-.075*coat,0.,.95);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        // The derivative of height follows the tilted surface in camera
        // space. Convert back to centimetres before differentiating so
        // the effect stays stable between portrait and map scales.
        vec3 sx=-dFdx(vViewPosition),sy=-dFdy(vViewPosition);
        float ratio=(length(dFdx(vLocal))+length(dFdy(vLocal)))/max(length(sx)+length(sy),.00000001);
        sx*=ratio;sy*=ratio;
        vec3 cx=cross(sy,normal),cy=cross(normal,sx);
        float det=dot(sx,cx);
        float bump=(grit.g*.133+grit.b*.042-grit.a*.047+grit.r*.11)*strength;
        vec3 slope=sign(det)*(dFdx(bump)*cx+dFdy(bump)*cy)/max(abs(det),.000001);
        normal=normalize(normal-slope*min(1.,.255/max(.00001,length(slope))));`)
      .replace('#include <aomap_fragment>',`#include <aomap_fragment>
        reflectedLight.indirectDiffuse*=1.-.75*cavity;
        reflectedLight.indirectSpecular*=1.-.81*cavity;`)
      .replace('#include <opaque_fragment>',`
        float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
        outgoingLight+=vec3(.21,.174,.128)*rim*(.21+vFinish.y);
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey=()=> 'TexasEquipment2'+(illustrated?'Ink':'Metal');
  return mat;
}
