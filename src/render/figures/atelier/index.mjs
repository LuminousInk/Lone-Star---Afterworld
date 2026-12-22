import {oracle} from './oracle.mjs';
import {halo} from './halo.mjs';
import {rig} from './rig.mjs';
import {mohawk} from './mohawk.mjs';
import {makeRose} from './rose/rig.mjs';
import {scout} from './scout.mjs';

import {looks} from '../../../sim/appearances.mjs';
export {looks};
const builds={scout,mohawk,halo,oracle};
export function makeLook(look,mat,fine=true,style={}){
  const detail={...style,name:looks[look],look,key:style.key??look};
  if(look==='rose')return makeRose(mat,fine,detail);
  if(!Object.hasOwn(builds,look))throw new Error('Unknown outfit '+look);
  const r=rig(mat,fine,detail);
  builds[look](r);r.pose();
  return r.model;
}
