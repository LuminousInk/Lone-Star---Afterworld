// The three collapsed depots already come from the world stream. Derive
// one unmarked underground store from that roll, in a fixed order, so
// loading a pre-expansion campaign does not consume a draw or move a town.
import {SEATS,sites,ORIGINS} from './canon_texas.mjs';
import {clamp} from './constants.mjs';
import {log,townAt,explored} from './world.mjs';
import {pride} from './bands.mjs';
import {credit} from './pledges.mjs';

export function vaultAt(s,id){
  if(!s.regions[id]?.wreck)return null;
  const depots=SEATS.filter(k=>s.regions[k]?.wreck);
  if(depots[s.seed%depots.length]!==id)return null;
  return s.regions[id].vault||'sealed';
}
export const LOCKERS=Object.freeze({ammo:14,fuel:7,medStims:5});
export const PUMP_COST=4;
export function vaultOffer(b,plan){
  const shelter=plan==='refuge';
  const protect=b.coreNorms.some(n=>/Civic|Solidarity|Lawkeepers|Preservers|Defenders/.test(n));
  const strip=b.coreNorms.some(n=>/Raider|Supremacy|Scavengers|Mercantile/.test(n));
  const value=shelter?(protect?80:strip?-30:40):(protect?-60:strip?70:10);
  return {trust:clamp(b.needs.trust+value)-b.needs.trust,pride:shelter?30:20};
}
export function vaultReason(s,b,c){
  const id=b.regionId,t=townAt(s,id);
  if(c.targetRegionId!==id||!explored(s.factions[b.factionId],id))return 'Bring the band to the surveyed vault.';
  if(vaultAt(s,id)!=='sealed')return 'There is no sealed storm vault here.';
  if(t&&t.owner!==b.factionId)return 'A foreign garrison controls this vault.';
  if(!['refuge','emptied'].includes(c.plan))return 'Choose a plan for the vault.';
  if(c.plan==='refuge'&&b.gear.fuel<PUMP_COST)return 'Carry '+PUMP_COST+' fuel drums to drain the flooded entrance.';
  return '';
}
export function openVault(s,b,plan){
  const id=b.regionId,f=b.factionId,refuge=plan==='refuge',offer=vaultOffer(b,plan);
  const a=s.regions[id];
  a.vault=plan;
  // The medicine and fuel remain with the infirmary if the shelter opens.
  if(refuge)b.gear.fuel-=PUMP_COST;
  else for(const [key,n] of Object.entries(LOCKERS))b.gear[key]+=n;
  b.needs.trust+=offer.trust;
  if(!refuge)credit(b,'salvage');
  pride(s,b,offer.pride,refuge?'recover':'salvage');
  const note=refuge?'drained the vault at '+sites(id)+'. Crews can shelter and recover here.':
    'took the sealed stores at '+sites(id)+'. The entrance collapsed.';
  const type=refuge?'industry':'salvage';
  log(s,f,b.name+' '+note,type,id);
  if(f!==s.player&&explored(s.factions[s.player],id))log(s,s.player,ORIGINS[f].name+' '+note,type,id);
}
// Decide only at the site, with the band's own equipment and norms.
export function vaultPlan(s,b){
  if(vaultAt(s,b.regionId)!=='sealed')return null;
  const g=b.gear;
  if(g.fuel<PUMP_COST||g.ammo<5||!g.medStims)return 'emptied';
  return b.pledge?.key==='relief'||s.weather.type==='Rad-storm'||
    g.fuel>=8&&vaultOffer(b,'refuge').trust>=vaultOffer(b,'emptied').trust?'refuge':'emptied';
}
