import {NEEDS} from '../sim/constants.mjs';

// Point the tutorial at the same urgent need as the inspector. When the
// band is doing well, pick a reading to explore without raising an alarm.
export function priorityNeed(b,weights){
  const cost=k=>(1000-b.needs[k])*weights[k];
  const atRisk=NEEDS.filter(k=>b.needs[k]<650);
  return atRisk.reduce((worst,k)=>!worst||cost(k)>cost(worst)?k:worst,'');
}
export const teachingNeed=(b,weights)=>priorityNeed(b,weights)||
  NEEDS.reduce((key,n)=>b.needs[n]<b.needs[key]?n:key);
