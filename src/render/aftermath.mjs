// The public campaign record is the only input. Factions fighting
// beyond the player's knowledge never leave a visible marker.
export function aftermath(s,id){
  const battle=s.battles?.find(b=>b.regionId===id&&b.day<=s.day);
  if(!battle)return '';
  const age=s.day-battle.day;
  return age<3?'burning':age<6?'smoldering':age<14?'scorched':'';
}
