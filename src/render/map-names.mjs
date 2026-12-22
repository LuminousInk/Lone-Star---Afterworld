import {REGIONS} from '../sim/canon_texas.mjs';

// Name one unsurveyed road in each direction. Other frontier points
// stay selectable. This keeps one cluster of close towns from filling
// all four spots. The briefing's suggested first trip has priority.
export function nearbyNames(id,unknown,suggestion){
  const here=REGIONS[id],quadrants=new Map();
  if(!here)return new Set();
  for(const target of here.links){
    if(!unknown.has(target))continue;
    const r=REGIONS[target],dx=(r.lon-here.lon)*.86,dy=r.lat-here.lat;
    const side=Math.abs(dx)>Math.abs(dy)?dx>0?'east':'west':dy>0?'north':'south';
    const score=target===suggestion?-1:Math.abs(dx*dx+dy*dy-1);
    if(!quadrants.has(side)||score<quadrants.get(side).score)quadrants.set(side,{score,target});
  }
  return new Set([...quadrants.values()].map(q=>q.target));
}
