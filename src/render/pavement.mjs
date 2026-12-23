import {RepeatWrapping} from '../../vendor/three.module.min.js';
import {images} from './images.mjs';
import roadbed from '../../vendor/terrain/roadbed.webp';

// The road, yards and model stand sample the same 1536-square scan. Keep
// one texture and mip chain in each GL context. The map convention has
// positive V pointing south. Workshop projections invert V at the sampler.
let shared;
export function pavement(){
  if(!shared){
    const t=images.load(roadbed);
    t.wrapS=t.wrapT=RepeatWrapping;t.anisotropy=4;t.flipY=false;
    shared={value:t};
  }
  return shared;
}
