import {ORIGINS} from './canon_texas.mjs';
import {advanceField,operating} from './field.mjs';
import {restoreEden} from './legacy.mjs';
import {bandsOf,townsOf,townAt,capital,unity,leaders,log,resettle,severCharters} from './world.mjs';
import {settlePledge} from './pledges.mjs';
import {sustain} from './bands.mjs';
import {advanceOrder} from './orders.mjs';
import {produce} from './economy.mjs';
import {think} from './ideas.mjs';
import {events,climate} from './crises.mjs';
import {aiTurn} from './ai.mjs';

import {advisorDay} from './advisors.mjs';
export const PHASES=['climate','rival orders','production','travel','sustenance','research','collapse','events','union','verdict'];
function collapse(s){
  s.bands=s.bands.filter(b=>b.pop>=10);
  for(const f of Object.values(s.factions))if(f.alive){
    resettle(s,f.id);
    const bands=bandsOf(s,f.id);
    if(!f.capital||!bands.length){
      f.alive=false;
      for(const t of townsOf(s,f.id)){
        severCharters(s,t.regionId);
        t.owner='independent';t.queue=null;t.guard=35;
      }
      f.capital=null;
      s.bands=s.bands.filter(b=>b.factionId!==f.id);
      log(s,'all',ORIGINS[f.id].name+' has collapsed.','danger');
    }else if(!bands.some(b=>b.id===f.council))f.council=bands[0].id;
  }
}
export const MANDATE={nodes:3,motivation:600,days:30};
export function qualifies(u,tribute=false){
  return u.nodes.length>=MANDATE.nodes&&u.motivation>=MANDATE.motivation&&!tribute;
}
function checkUnion(s){
  for(const f of Object.values(s.factions))if(f.alive){
    const u=unity(s,f.id);
    const eligible=qualifies(u,f.id===s.player&&s.dominion.tribute);
    if(eligible&&!f.unionDays)log(s,f.id,'Three nodes united. Hold for 30 consecutive days.','custom');
    if(!eligible&&f.unionDays)log(s,f.id,'Charter broken. Restore three nodes, 60 motivation and independence.','danger');
    f.unionDays=eligible?f.unionDays+1:0;
  }
}
function verdict(s){
  const player=s.factions[s.player],d=s.dominion,rank=leaders(s);
  const outcome=(winner,cause)=>({winner,cause,day:s.day,victory:winner===s.player,ranking:rank});
  if(!player.alive){
    // An enemy seizing the last town wins the conquest even if a neutral
    // trader had the highest leadership score going into the battle.
    const last=s.battles[0];
    const conqueror=last?.day===s.day&&!last.won&&last.defender===s.player&&s.factions[last.attacker]?.alive?last.attacker:null;
    return outcome(conqueror||rank[0]?.id||null,!conqueror&&player.stats.mutinies?'mutiny':'collapse');
  }
  if(d.active&&townAt(s,ORIGINS[d.id].home)?.owner===s.player)return outcome(s.player,'dominion');
  const united=rank.find(r=>s.factions[r.id].unionDays>=MANDATE.days);
  if(united)return outcome(united.id,'republic');
  if(s.day===365)return outcome(rank[0]?.id||null,'year');
  return null;
}
function daysWork(s){
  // 1. Weather and transient map markers
  climate(s);
  const places=Object.values(s.regions);
  for(const r of places)if(r.raid)r.raid--;
  // 2. The other societies use the same command API as the player.
  for(const id of Object.keys(s.factions))if(id!==s.player)aiTurn(s,id);
  // 3. Production, repairs and finite workshop queues
  for(const t of s.towns)produce(s,t);
  for(const r of places)if(operating(r))advanceField(s,r);
  // 4. Orders in deterministic band creation order, including interception and combat
  for(const b of s.bands)if(b.pop)advanceOrder(s,b);
  // 5. Needs, equipment consumption, Pride and mutinies
  for(const b of s.bands)if(b.pop){
    sustain(s,b);
    if(b.pledge)settlePledge(s,b);
  }
  // 6. Research
  for(const f of Object.values(s.factions))if(f.alive)think(s,f);
  if(s.player==='eden')restoreEden(s);
  // Settle promises after production, surveys, daily needs and research.
  if(s.advisors)advisorDay(s);
  // 7. Remove lost governments and settle seats
  collapse(s);
  // 8. Crises only interrupt at day boundaries
  if(s.factions[s.player].alive)events(s);
  // 9. Consecutive society mandate
  checkUnion(s);
  // 10. Evaluate the world before the next dawn.
  return verdict(s);
}
export function tick(s){
  if(s.crisis||s.result)return false;
  s.result=daysWork(s);
  if(s.result)s.crisis=null;
  else s.day++;
  return true;
}
export function advance(s,days=1){
  let elapsed=0;
  while(elapsed<days&&tick(s))elapsed++;
  return elapsed;
}

// Headless observation uses the same ten phases. Report the normal verdict
// on its original day, but keep observing the world through the full year.
// This function is never called by the game or included in the HTML.
export function observeDay(s){
  if(s.crisis||s.result)throw Error('Resolve pending choices before observing a day.');
  const outcome=daysWork(s);
  if(s.day===365){s.result=outcome;s.crisis=null}
  else s.day++;
  return outcome;
}
