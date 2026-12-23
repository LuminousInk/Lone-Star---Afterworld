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
  if(look==='witch')return Math.max(.122,.115/aspect);
  if(look==='flint'||look==='ribbon')return Math.max(.108,.104/aspect);
  const width=look==='oracle'?.109:look==='rose'?.103:.081;
  return Math.max(look==='oracle'?.121:look==='scout'?.107:.096,width/aspect);
}
// A close orbit can put the second marcher on the sight line to the
// active character. Measure distance to the ray, in world units. A
// marcher standing behind the subject must never be cut away.
export function escortVisibility(sight,x,y,z){
  const forward=sight.x*x+sight.y*y+sight.z*z;
  if(forward<=0)return 1;
  const radial=Math.sqrt(Math.max(0,x*x+y*y+z*z-forward*forward));
  return 1-smoothstep(forward,.004,.022)*(1-smoothstep(radial,.012,.032));
}

export function orient(model,distance,slotYaw,travel){
  const root=model.parent;
  const {style,forwardYaw=0}=model.userData;
  const toward=({rose:0,scout:-.33,mohawk:.26,halo:.14,oracle:-.42})[style.look]??-.32;
  const aim=slotYaw-root.rotation.y+toward,table=-forwardYaw;
  const arc=Math.atan2(Math.sin(aim-table),Math.cos(aim-table));
  model.rotation.y=table+arc*(1-travel)*(1-smoothstep(distance,.18,.91));
}
