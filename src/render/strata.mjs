// The large-scale imagery follows the same georeferencing as the height
// mesh. Small scans repeat in world space to keep the ground legible at boot level.
import * as T from '../../vendor/three.module.min.js';
import {images} from './images.mjs';
import basin from '../../vendor/terrain/drainage.webp';
import grass from '../../vendor/terrain/meadow.webp';
import gravel from '../../vendor/terrain/pebbles.webp';
import gravelN from '../../vendor/terrain/pebbles-normal.webp';
import scree from '../../vendor/terrain/ironstone.webp';

import texas from '../../vendor/terrain/texas.webp';
import relief from '../../vendor/terrain/landforms.webp';
import playa from '../../vendor/terrain/playa.webp';
import roadbed from '../../vendor/terrain/roadbed.webp';

import swell from '../../vendor/terrain/swell.webp';
import silt from '../../vendor/terrain/silt.webp';
import sandstorm from '../../vendor/terrain/dust.webp';

export function strata(){
  const maps={basin,grass,gravel,gravelN,scree,texas,relief,playa,roadbed,swell,sandstorm,silt},out={};
  for(const key in maps){
    const t=images.load(maps[key]);
    t.wrapS=t.wrapT=key==='texas'||key==='relief'?T.ClampToEdgeWrapping:T.RepeatWrapping;
    t.generateMipmaps=true;t.anisotropy=4;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
    // Colors are blended in the same painted palette as the map before
    // its final conversion to the scene's linear lighting space.
    t.colorSpace=T.NoColorSpace;t.flipY=false;
    out[key]={value:t};
  }
  return out;
}
