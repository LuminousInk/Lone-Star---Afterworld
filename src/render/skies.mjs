// One active panorama for the sky, reflective water and material highlights.
// Three sets of lighting use the same solar meridian. The textures contain
// the upper hemisphere only, with their northern edge at the zenith.
import * as T from '../../vendor/three.module.min.js';
import sunset from '../../vendor/terrain/golden.webp';
import noon from '../../vendor/terrain/high-sun.webp';
import moon from '../../vendor/terrain/moon.webp';

export function openSkies(u){
  const loader=new T.TextureLoader();
  const skies={};
  for(const [id,path] of Object.entries({sunset,noon,moon})){
    const t=loader.load(path);
    t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;
    t.flipY=false;skies[id]=t;
  }
  u.firmament={value:skies.sunset};
  return {
    use(key){u.firmament.value=skies[key]},
    dispose(){for(const t of Object.values(skies))if(t!==u.firmament.value)t.dispose()}
  };
}

export const skyProjection=/* glsl */`
uniform sampler2D firmament;
vec3 dome(vec3 ray,vec3 heading,float blur){
  vec2 azimuth=normalize(heading.xz);
  vec2 pole=vec2(-azimuth.y,azimuth.x);
  float u=.59961+atan(dot(ray.xz,pole),dot(ray.xz,azimuth))*.15915494;
  float v=1.-asin(clamp(ray.y,0.,.999999))*.63661977;
  // Keep the high sun in its photographed break in the clouds.
  v=mix(v,1.-(1.-v)*.672,1.-step(.12,evening));
  vec3 c=texture2D(firmament,vec2(u,v),blur).rgb;
  vec3 dusk=c*vec3(1.24,.926,.655);
  vec3 day=c*vec3(1.075,1.066,1.03);
  vec3 dark=c*vec3(.087,.169,.342);
  return mix(mix(day,dusk,step(.12,evening)),dark,night);
}
`;
