import {ORIGINS,FACTIONS} from '../sim/canon_texas.mjs';
import {ARCHIVE} from '../sim/archive.mjs';
import {townAt} from '../sim/world.mjs';
import {storyArt} from './title.mjs';

// A home-region match alone never discloses an expedition that hasn't landed.
const extra=FACTIONS.map(id=>ORIGINS[id]).filter(o=>o.opening).map(o=>({
  origin:o.id,title:o.name+' · '+o.opening.title,article:o.page.replaceAll('_',' '),revision:o.rev,
  site:o.home,art:storyArt(o),first:o.briefing,second:'Council question — '+o.opening.question
}));
export function reports(s){
  const seen=s?.factions[s.player].seen;
  const choices=extra.filter(e=>!s||e.origin===s.player||seen.includes(e.site)&&townAt(s,e.site)?.owner===e.origin);
  return [...choices,...ARCHIVE.filter(e=>!s||seen.includes(e.site))];
}
