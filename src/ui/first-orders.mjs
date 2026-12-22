import {REGIONS} from '../sim/canon_texas.mjs';
import {frontier} from '../sim/world.mjs';
import {explain} from '../sim/commands.mjs';

const landmarks={tex_bos:'waco',alamo:'sam',lon_star:'dyess',austin:'hood',shale:'junction',eden:'brady'};

// This is a suggestion only. The orders panel quotes the actual journey
// and the player decides whether to leave, change bands or stay home.
export function firstSurvey(s,b){
  const f=s.factions[s.player];
  return [landmarks[s.player],...REGIONS[b.regionId].links].find(id=>id&&frontier(f,id)&&
    !explain(s,{type:'Move',bandId:b.id,targetRegionId:id}));
}
