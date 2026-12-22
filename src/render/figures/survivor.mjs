import {makeLook} from './atelier/index.mjs';
import {decorations} from './insignia.mjs';
import {flock} from './flock.mjs';
import * as T from '../../../vendor/three.module.min.js';
import {Sculpt} from './sculpt.mjs';
import {equipmentStyle} from './kit.mjs';
import {lowerBody} from './wardrobe.mjs';
import {torso} from './torso.mjs';
import {arms} from './arms.mjs';
import {portrait as buildHead} from './face.mjs';

export function survivor(b,mat,fine=true){
  const kit=equipmentStyle(b);
  if(kit.look)return makeLook(kit.look,mat,fine,kit);
  if(kit.bird)return flock(kit,mat,fine);
  const body=new T.Group(),legs=new Sculpt(fine),chest=new Sculpt(fine),head=new Sculpt(fine);
  lowerBody(legs,kit);torso(chest,kit);arms(chest,kit);
  buildHead(head,kit);
  const mount=decorations(chest,kit);
  body.name=kit.name;
  const lower=legs.bake(mat,'Field kit'),upper=chest.bake(mat,'Armament'),portrait=head.bake(mat,'Head');
  mount(upper);
  const shoulders=new T.Group();shoulders.position.y=100;
  upper.position.y=-100;
  // Adjust the relative breadth of chest and head for each field role.
  const frame=kit.heavy?1:kit.mutant?1.226:kit.female?.86:1;
  upper.scale.set(frame,1,kit.mutant?1.125:kit.female?.94:1);
  lower.scale.set(kit.mutant?1.162:kit.female?.915:1,1,kit.mutant?1.14:1);
  if(kit.mutant)portrait.scale.set(1.186,1.1,1.13);
  if(kit.female&&!kit.heavy)portrait.scale.set(.95,.98,.96);
  portrait.position.set(0,66.88,2.44);
  shoulders.add(upper,portrait);body.add(lower,shoulders);
  body.userData.style=kit;
  body.userData.pose=(t=0)=>{
    shoulders.rotation.set(.018+.009*Math.sin(t*1.93),-.073+.014*Math.sin(t*.87),-.014);
    portrait.rotation.set(-.027+.021*Math.cos(t*1.54),.21+.102*Math.sin(t*.79),.038+.008*Math.sin(t*1.64));
  };
  body.userData.pose();
  return body;
}
