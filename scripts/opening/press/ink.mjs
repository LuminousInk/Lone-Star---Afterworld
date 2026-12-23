// Only the optional personal edition uses this adapter. Keep the wear pass
// and the choice of a clean or torn edge identical to the regular release.
import {drawStandard as campaign,fatigue} from '../../../src/render/standards.mjs';
export const personal=new Map();

export function drawStandard(g,id,width,aged=false){
  const replacement=personal.get(id);
  if(!replacement)return campaign(g,id,width,aged);
  g.save();
  g.imageSmoothingQuality='high';
  g.drawImage(replacement,0,0,width,Math.round(width*5/8));
  g.restore();
  if(aged)fatigue(g,width,id);
}
