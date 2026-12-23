import * as T from '../../../../vendor/three.module.min.js';
import {equipmentFinish} from '../finish.mjs';

// Keep the actual scene shadows. Re-map the lit diffuse values to a cool
// shadow family, a warm penumbra and a flat light, with small glossy accents.
export function illustratedFinish(surface){
  const mat=equipmentFinish(true,surface),physical=mat.onBeforeCompile;
  mat.onBeforeCompile=(shader,renderer)=>{
    physical(shader,renderer);
    shader.fragmentShader=shader.fragmentShader
      .replace('float strength=vFinish.z;', 'float strength=vFinish.z*.53;')
      .replace('float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);',
      `vec3 sight=normalize(vViewPosition);
      float nv=max(0.,dot(normal,sight));
      float rim=pow(1.-nv,3.);
      vec3 source=max(vec3(.0004),diffuseColor.rgb);
      float metal=vFinish.y;
      vec3 base=source*(.96+.28*metal);
      float facing=dot(normal,normalize(vec3(-.46,.64,.71)));
      float localLum=dot(totalDiffuse,vec3(.27,.65,.08))/max(.018,dot(base,vec3(.27,.65,.08)));
      float strengthLight=clamp(.39*facing+.46*localLum+.17,0.,1.);
      float dark=smoothstep(.15,.28,strengthLight);
      float lit=smoothstep(.51,.58,strengthLight);
      float bright=smoothstep(.835,.945,strengthLight);
      vec3 shade=mix(vec3(.301,.222,.331),vec3(.597,.522,.637),dark);
      shade=mix(shade,vec3(1.213,1.103,1.052),lit);
      shade=mix(shade,vec3(1.39,1.266,1.11),bright);
      vec3 stepped=base*shade;
      float windowLight=dot(normal,normalize(vec3(.66,.54,.62)));
      float band=smoothstep(.853,.878,windowLight)*(1.-smoothstep(.921,.954,windowLight));
      vec3 shine=totalSpecular*(.72+.22*lit);
      float gleam=dot(shine,vec3(.299,.587,.114));
      vec3 halftone=shine*(.57+.66*smoothstep(.11,.145,gleam));
      vec3 skim=mix(vec3(.31,.48,.77),vec3(.99,.59,.216),smoothstep(-.46,.57,normal.x));
      float edge=smoothstep(.57,.59,1.-nv)*smoothstep(-.31,.46,normal.y);
      vec3 lacquer=mix(stepped,totalDiffuse,.20)+halftone+totalEmissiveRadiance;
      lacquer+=skim*(edge*.27+band*.18)*(.081+.84*metal+.25*(1.-vFinish.x));
      lacquer*=mix(.51,1.,smoothstep(.021,.18,nv));
      outgoingLight=outgoingLight*.078+lacquer*.922;`)
      .replace('vec3(.21,.174,.128)*rim*(.21+vFinish.y)', 'vec3(.18,.14,.131)*rim*(.088+vFinish.y)');
  };
  mat.customProgramCacheKey=()=> 'TexasIllustrated1';
  return mat;
}

// Optional outlines for the viewer and field models. The geometry, skeleton
// and GLB export are untouched. A clip-space offset keeps the line legible
// when moving between portrait and full-body views.
export function strokes(figure,width=1){
  const ink=new T.MeshBasicMaterial({color:0x1b121e,side:T.BackSide,
    polygonOffset:true,polygonOffsetUnits:2,polygonOffsetFactor:1,toneMapped:false});
  ink.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
    `#include <project_vertex>
      vec3 n=normalize(normalMatrix*normal);
      vec2 line=n.xy/max(.36,length(n.xy));
      gl_Position.xy+=line*vec2(.0036,.00275)*${width.toFixed(4)}*gl_Position.w;
    `);
  };
  ink.customProgramCacheKey=()=> 'TexasInkedSilhouette2'+width;
  const pieces=[];
  figure.traverse(o=>{if(o.isMesh)pieces.push(o)});
  for(const m of pieces){
    const shell=new T.Mesh(m.geometry,ink);shell.name='Ink';shell.renderOrder=1;m.add(shell);
  }
  return ink;
}
