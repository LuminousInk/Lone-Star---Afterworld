// GGX prefiltering and sky-to-cube conversion happen in prepare-probes.
// Never set a cube-UV sampler before its resolution is known to the shader.
import * as T from '../../vendor/three.module.min.js';
import {images as loader} from './images.mjs';
import sunset from '../../vendor/terrain/golden-ibl.webp';
import noon from '../../vendor/terrain/high-sun-ibl.webp';
import moon from '../../vendor/terrain/moon-ibl.webp';

export function reflections(scene,notify=()=>{}){
  const images={},uris={sunset,noon,moon};
  let active,retired=false;
  function bind(key){
    const map=images[key];
    if(retired||key!==active||!map.image?.height)return;
    scene.environment=map;
    notify();
  }
  function use(key,power){
    active=key;
    scene.environmentIntensity=power;
    if(!images[key]){
      const t=loader.load(uris[key],()=>bind(key));
      t.flipY=false;t.mapping=T.CubeUVReflectionMapping;
      t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.colorSpace=T.SRGBColorSpace;
      images[key]=t;
    }
    if(scene.environment!==images[key])bind(key);
  }
  return {use,dispose(){
    retired=true;scene.environment=null;
    for(const t of Object.values(images))t.dispose();
  }};
}
