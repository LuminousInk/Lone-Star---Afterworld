import {T,unit,cx,foot} from './forge.mjs';
export function illustration(){
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 artN;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nartN=normalize(normalMatrix*normal);');
    shader.fragmentShader='varying vec3 artN;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n=normalize(artN);
      float facing=abs(n.z),s=dot(n*sign(n.z),normalize(vec3(-.62,.71,.31)));
      float value=.936+.058*s+.051*smoothstep(.01,.036,s)+.025*smoothstep(.71,.746,s);
      outgoingLight=outgoingLight*value+vec3(.0006);
      outgoingLight=mix(vec3(.006,.004,.007),outgoingLight,smoothstep(.021,.174,facing));
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey=()=> 'RoseInkPlate';
  return mat;
}
export const reference={width:958/unit,height:1280/unit,x:(479-cx)/unit,y:(foot-640)/unit};
