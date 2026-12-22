import * as T from '../../vendor/three.module.min.js';

// Strategic figures have a base. On foot, keep the same marker origin
// and continuously return to the scale of the workers at the town gate.
const {smoothstep}=T.MathUtils;
export const fieldScale=d=>.218+.782*smoothstep(d,.235,1.46);
export const plinth=.021;
export const baseHeight=d=>plinth*fieldScale(d)*smoothstep(d,.48,1.27);
export const chest=d=>baseHeight(d)+.095*fieldScale(d);
export function cameraRange(object,aspect){
  if(object.userData.axles)return Math.max(.61,.42/aspect);
  const look=object.userData.survivor?.look;
  const width=look==='oracle'?.109:look==='rose'?.103:.081;
  return Math.max(look==='oracle'?.121:look==='scout'?.107:.096,width/aspect);
}
export function orient(model,distance,slotYaw,travel){
  const root=model.parent;
  const {style,forwardYaw=0}=model.userData;
  const toward=({rose:0,scout:-.33,mohawk:.26,halo:.14,oracle:-.42})[style.look]??-.32;
  if(travel)model.rotation.y=-forwardYaw;
  else {
    const aim=slotYaw-root.rotation.y+toward,table=-forwardYaw;
    const arc=Math.atan2(Math.sin(table-aim),Math.cos(table-aim));
    model.rotation.y=aim+arc*smoothstep(distance,.18,.91);
  }
}
