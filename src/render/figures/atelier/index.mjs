import {oracle} from './oracle.mjs';
import {halo} from './halo.mjs';
import {rig} from './rig.mjs';
import {mohawk} from './mohawk.mjs';
import {makeRose} from './rose/rig.mjs';
import {scout} from './scout.mjs';

import {powerArmor} from './power/suit.mjs';
import {looks,suits} from '../../../sim/appearances.mjs';
import {diviner} from './companions/diviner.mjs';
import {warden} from './companions/warden.mjs';
import {duelist} from './companions/duelist.mjs';
import {ranger} from './companions/ranger.mjs';
import {cowgirl} from './companions/western.mjs';
export {looks};
const builds={scout,mohawk,halo,oracle,
  marshal:r=>cowgirl(r,'marshal'),ribbon:r=>cowgirl(r,'ribbon'),flint:r=>cowgirl(r,'flint'),ranger,duelist,witch:diviner,warden};
export function makeLook(look,mat,fine=true,style={}){
  const detail={...style,name:looks[look],look,key:style.key??look};
  if(Object.hasOwn(suits,look))return powerArmor(look,mat,fine,detail);
  if(look==='rose')return makeRose(mat,fine,detail);
  if(!Object.hasOwn(builds,look))throw new Error('Unknown outfit '+look);
  const r=rig(mat,fine,detail);
  builds[look](r);r.pose();
  return r.model;
}
