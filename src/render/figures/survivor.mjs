import {walker} from './trudge.mjs';
import {illustratedFinish,strokes} from './atelier/ink.mjs';
import {illustration} from './atelier/rose/illustration.mjs';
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

export function survivor(b,mat,fine=true,onRoad=false,kit=equipmentStyle(b)){
  if(kit.look){
    if(!kit.ink)return makeLook(kit.look,mat,fine,kit);
    const rose=kit.look==='rose';
    const figure=makeLook(kit.look,rose?illustration():illustratedFinish(),fine,kit);
    // At map scale the stroke overwhelms tiny weapons. Bring it back
    // when the full castings replace the distant silhouette.
    if(fine)strokes(figure,(rose?.609:.88)*(onRoad?.82:1));
    return figure;
  }
  if(kit.bird)return flock(kit,mat,fine,onRoad);
  const body=new T.Group(),legs=new Sculpt(fine),chest=new Sculpt(fine),head=new Sculpt(fine||kit.escort);
  lowerBody(legs,kit);torso(chest,kit);arms(chest,kit);
  buildHead(head,kit);
  const mount=decorations(chest,kit);
  body.name=kit.name;
  const shell=legs.bake(mat,'Field kit'),upper=chest.bake(mat,'Armament'),portrait=head.bake(mat,'Head');
  const lower=onRoad?walker(shell,legs.legGroups,kit):shell;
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
  body.userData.pose=(t=0,w=0)=>{
    const phase=t*Math.PI*2/1.2;
    if(onRoad){
      const pos=lower.userData.move(t,w);
      shoulders.position.set(pos.x,8+pos.y,pos.z);
    }
    const breath=1-w;
    shoulders.rotation.set(.018+breath*.009*Math.sin(t*1.93)+w*.062,
      -.073+breath*.014*Math.sin(t*.87)+w*.12*Math.sin(phase),-.014+w*.031*Math.sin(phase+.4));
    portrait.rotation.set(-.027+breath*.021*Math.cos(t*1.54)+w*.021*Math.cos(phase*2),
      .21+breath*.102*Math.sin(t*.79)-w*.097*Math.sin(phase),.038+breath*.008*Math.sin(t*1.64));
  };
  body.userData.pose();
  return body;
}
