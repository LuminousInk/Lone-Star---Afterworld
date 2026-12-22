import {bandById,free} from '../sim/world.mjs';
import {explain,routeFor} from '../sim/commands.mjs';

// Only propose an ordinary move that the orders panel could issue now.
// Like the actual order, routing can cross the frontier only at the end.
export function previewPath(s,ui){
  if(ui.photo||ui.review||s.crisis||s.result)return [];
  const b=bandById(s,ui.band);
  if(!b||b.factionId!==s.player||!free(b)||b.regionId===ui.region)return [];
  const cmd={type:'Move',bandId:b.id,targetRegionId:ui.region};
  if(explain(s,cmd))return [];
  return [b.regionId,...routeFor(s,b,cmd)];
}
