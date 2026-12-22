// Four CC0 scans form the broad runoff stains, grass, gravel and dark
// basalt bands. Each is embedded as a data URI by the single-file build.
import * as T from '../../vendor/three.module.min.js';
import basin from '../../vendor/terrain/drainage.webp';
import grass from '../../vendor/terrain/meadow.webp';
import gravel from '../../vendor/terrain/pebbles.webp';
import gravelN from '../../vendor/terrain/pebbles-normal.webp';
import scree from '../../vendor/terrain/ironstone.webp';

export function strata(){
  const maps={basin,grass,gravel,gravelN,scree},out={};
  const loader=new T.TextureLoader();
  for(const key in maps){
    const t=loader.load(maps[key]);
    t.wrapS=t.wrapT=T.RepeatWrapping;
    t.generateMipmaps=true;t.anisotropy=4;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
    // Colors are blended in the same painted palette as the map before
    // its final conversion to the scene's linear lighting space.
    t.colorSpace=T.NoColorSpace;t.flipY=false;
    out[key]={value:t};
  }
  return out;
}
