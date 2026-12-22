import {ORIGINS,sites} from '../sim/canon_texas.mjs';

// The same stored payment and victory flags are used by both campaigns.
// Present them from the player's side of the ultimatum.
export function showdown(s){
  const d=s.dominion,rival=ORIGINS[d.id],seat=sites(rival.home);
  const shale=s.player==='shale';
  const rivalName=shale?'Rusk’s coalition':'the Dominion';
  const payment=shale?'the indemnity':'tribute';
  const subject=shale?'Rusk’s coalition':'Shale and CALIX';
  return {
    mandate:shale?'Texas Dominion':'Provisional Republic',
    heading:shale?'Rusk’s coalition':'Dominion',
    seat,payment,
    target:'Hold '+seat+' after mobilization to defeat '+rivalName+'.',
    alert:!d.active?'':d.tribute?(shale?'Indemnity':'Tribute')+' due · Day '+d.next:
      shale?'Coalition mobilized':'Dominion mobilized',
    status:!d.active?'Expect an ultimatum from '+subject+' between days 90 and 150.':
      d.tribute?'The next 20 caps are due to '+rival.name+' on day '+d.next+'. End payments before uniting the nodes.':
      'Take '+seat+' to win. '+(s.factions[d.id].alive?'You are at war with '+rival.name+'.':'The old capital is still the objective.'),
    resist:shale?'Stop paying Rusk':'Renounce tribute',
    victory:shale?'Shale’s Army took '+seat+' and scattered Rusk’s coalition.':
      ORIGINS[s.player].name+' broke the Dominion at '+seat+'.'
  };
}

// Older saves include the original dispatch text in their state hashes.
// Change only how a Shale player reads it, including in the rolling feed.
const shaleText=new Map([
  ['Tribute paid · 20 caps.','Indemnity paid to Rusk · 20 caps.'],
  ['Tribute default. The Dominion is marching.','Indemnity unpaid. Rusk’s coalition is marching.'],
  ['Tribute repudiated. Prepare for war.','Payments to Rusk ended. Prepare for war.'],
  ['Dominion threat','Coalition threat'],
  ['Renounce tribute in Campaign objectives before attacking your overlord.','Stop paying Rusk in Goals before attacking the Brotherhood.']
]);
export function campaignText(s,text){
  return s.player==='shale'?shaleText.get(text)??text:text;
}
