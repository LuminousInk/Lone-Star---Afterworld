import {expressions} from './expression.mjs';
import {applyVisibility} from './visibility.mjs';
import {carry} from './carry.mjs';
import {walker} from './trudge.mjs';
import {illustratedFinish,strokes} from './atelier/ink.mjs';
import {illustration} from './atelier/rose/illustration.mjs';
import {makeLook} from './atelier/index.mjs';
import {decorations} from './insignia.mjs';
import {flock} from './flock.mjs';
import * as T from '../../../vendor/three.module.min.js';
import {Forge} from './atelier/forge.mjs';
import {fieldHead} from './atelier/power/field.mjs';
import {Sculpt} from './sculpt.mjs';
import {equipmentStyle} from './kit.mjs';
import {lowerBody} from './wardrobe.mjs';
import {torso} from './torso.mjs';
import {arms} from './arms.mjs';
import {portrait as buildHead} from './face.mjs';

export function survivor(b,mat,fine=true,onRoad=false,kit=equipmentStyle(b)){
  const finish=body=>fine&&mat?.userData.occlude?applyVisibility(body,kit):body;
  if(kit.look){
    if(!kit.ink)return finish(makeLook(kit.look,mat,fine,kit));
    const rose=kit.look==='rose';
    const figure=makeLook(kit.look,rose?illustration():illustratedFinish(),fine,kit);
    // At map scale the stroke overwhelms tiny weapons. Bring it back
    // when the full castings replace the distant silhouette.
    if(fine)strokes(figure,(rose?.609:.88)*(onRoad?.82:1));
    return figure;
  }
  if(kit.bird)return finish(flock(kit,mat,fine));
  const Tool=kit.heavy?Forge:Sculpt;
  const body=new T.Group(),legs=new Tool(fine),chest=new Tool(fine),head=new Tool(fine||kit.escort);
  lowerBody(legs,kit);torso(chest,kit);
  const grip=arms(chest,kit);
  if(kit.heavy)fieldHead(head,kit);else buildHead(head,kit);
  const mount=decorations(chest,kit,grip.sides[1]);
  body.name=kit.name;
  const lower=walker(legs.bake(mat,'Field kit'),legs.legGroups,kit);
  const upper=carry(chest.bake(mat,'Armament'),grip,kit,mount);
  const portrait=expressions(head.bake(mat,'Head'),head.features);
  const shoulders=new T.Bone(),neck=new T.Bone();
  shoulders.name='Chest';neck.name='Neck';
  shoulders.position.y=100;
  upper.position.y=-100;
  // Adjust the relative breadth of chest and head for each field role.
  const frame=kit.heavy?1:kit.mutant?1.226:kit.female?.86:1;
  upper.scale.set(frame,1,kit.mutant?1.125:kit.female?.94:1);
  lower.scale.set(kit.mutant?1.162:kit.female?.915:1,1,kit.mutant?1.14:1);
  if(kit.mutant&&!kit.heavy)portrait.scale.set(1.119,1.074,1.103);
  if(kit.female&&!kit.heavy)portrait.scale.set(.95,.98,.96);
  neck.position.set(0,kit.mutant&&!kit.heavy?69.271:66.88,2.44);neck.add(portrait);
  shoulders.add(upper,neck);body.add(lower,shoulders);
  body.userData.style=kit;
  body.userData.cycle={watch:4,march:1.2};
  body.userData.pose=(t=0,w=0)=>{
    const phase=t*Math.PI*2/1.2,idle=t*Math.PI/2;
    const pos=lower.userData.move(t,w);
    shoulders.position.set(pos.x,8+pos.y,pos.z);
    upper.userData.move(t,w);
    portrait.userData.look?.(t,w,body.userData.cycle.march,kit.negative);
    const breath=1-w;
    shoulders.rotation.set(.018+breath*.015*Math.sin(idle)+w*.062,
      -.073+breath*.026*Math.sin(idle)+w*.12*Math.sin(phase),-.014+w*.031*Math.sin(phase+.4));
    neck.rotation.set(-.027+breath*.025*Math.cos(idle)+w*.021*Math.cos(phase*2),
      .21+breath*(.128*Math.sin(idle)+.034*Math.sin(idle*2))-w*.097*Math.sin(phase),
      .038+breath*.012*Math.sin(idle)-w*.013*Math.sin(phase));
  };
  body.userData.pose();
  return finish(body);
}
