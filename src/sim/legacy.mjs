import {knows} from './constants.mjs';
import {townAt,log,bandsOf,remember} from './world.mjs';
import {EDEN_STAGES} from './origins.mjs';
import {pride} from './bands.mjs';

export const EDEN_REPORTS=[['austin','Austin’s knowledge'],['odessa','Ironmongers’ ingenuity'],['stockton','CALIX’s resourcefulness']];
export function edenProgress(s){
  const f=s.factions.eden;
  if(!f)return [];
  return [...EDEN_REPORTS.map(([id,label])=>[label,f.seen.includes(id)]),
    ['Build a water tower at the vault',!!townAt(s,'junction')?.buildings.includes('cistern')],
    ['Research Rad-Scrubber Clinics',knows(f,'clinics')]];
}
export function restoreEden(s){
  const f=s.factions.eden;
  if(!f?.alive)return;
  const goals=edenProgress(s);
  // The field reports can arrive in any order. The final repair also
  // requires clean water, medical research and physical control of the vault.
  const stage=goals.every(x=>x[1])&&townAt(s,'junction')?.owner==='eden'?4:goals.slice(0,3).filter(x=>x[1]).length;
  if(stage<=f.eden)return;
  f.eden=stage;f.renown+=stage===4?65:14;
  for(const b of bandsOf(s,'eden')){
    pride(s,b,stage===4?55:25,'recover');
    if(stage===4)remember(b,'G.E.C.K. Restored');
  }
  log(s,'eden','Vault of Eden · '+EDEN_STAGES[stage]+(stage===4?'. Restored fields feed the vault.':'. The red jungle recedes.'),'custom','junction');
}
