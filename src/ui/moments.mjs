import {MOMENTS,momentById,playMoment} from '../sim/moments.mjs';
import {ORIGINS} from '../sim/canon_texas.mjs';
import {bandsOf} from '../sim/world.mjs';
import {read,loadLocal} from './storage.mjs';
import {btn,pad,art,choice} from './common.mjs';
import {icon,crest} from './icons.mjs';
import {shell} from './panel-parts.mjs';

const scenes={
  waco:[2,'Water to Waco','Convoys & Customs',
    'The Tech-Scribes are hauling water. Iron Spur is two days from Fort Hood and a choice of three Customs.',
    'Follow the convoy, then advance two days. Open Iron Spur in Bands to choose a tradition.'],
  ambush:[2,'Blood on I-20','Hand Gang',
    'The Hand Gang has stopped Cho Bang’s caravan. The guild wants to buy safe passage. The lawmen want an armed escort.',
    'Read how each choice affects the two bands. Check the field log for the consequences.'],
  crusher:[5,'Crusher’s ultimatum','Mutant politics',
    'Lieutenant Crusher wants the Nightkin to take charge. Mayor Keats wants the vote to stand.',
    'Choose who speaks for Austin, then inspect the changes to trust in both bands.'],
  signal:[3,'Houston Space Center','Salvage & diplomacy',
    'The Alamo Knights have reached a pre-war transmitter. Houston wants a share of the signal.',
    'Resolve the vote, then check the Knights for a new Custom and see what they can take home.'],
  houston:[0,'The Houston assault','Ammunition & fuel',
    'Iron Spur has reached Houston. A fight could secure a second market for Dallas, but it will use up ammunition and fuel.',
    'Review both forces. If you order the assault, advance one day and open the battle log.'],
  eden:[4,'The last repair','Vault of Eden',
    'Scarlet holds Junction. The scouts have returned, the water tower is up and the clinic project is almost finished.',
    'Advance one day to finish the repair. Follow a band to see the canopy change.'],
  calix:[3,'The price of submission','Dominion',
    'CALIX wants 20 caps every thirty days. The council could use the time to rearm, but tribute rules out a republic.',
    'Resist now or buy time. You can renounce tribute later from Campaign objective.'],
  shale:[5,'Rusk’s last offer','Shale’s Army',
    'Dallas leads a coalition against Fort Stockton. Shale has three bands and a choice between indemnity and war.',
    'Answer the coalition, then compare the strength of the three bands before committing to an attack.'],
  needs:[0,'A warning from Houston','Motivation & drought',
    'In Austin, Dallas Tech-Scribes hear about the fighting in Houston. The water supply is also under pressure.',
    'Compare Security and Hydration. Open Standing to offer a gift, or choose a different band to see how its outlook differs.'],
  vault:[3,'Below Big Bend','Shelter & supplies',
    'The Attis Warband Veterans have found a flooded entrance. A working infirmary could save a crew in a storm. The lockers are full of useful gear.',
    'Preview both plans in 3D. Decide whether to spend fuel on shelter or empty the lockers.']
};
const slot='moment';
function saved(){
  try{
    const {player,day}=JSON.parse(read(slot)).state;
    if(Object.hasOwn(ORIGINS,player)&&Number.isSafeInteger(day))return ORIGINS[player].name+' · Day '+day;
  }catch{}
  return '';
}
export function moments(s,u){
  const entry=momentById(u.tab)||MOMENTS[0],{id,day,origin}=entry;
  const [image,name,theme,hook,help]=scenes[id],society=ORIGINS[origin],prior=saved();
  const options=MOMENTS.map((m,i)=>[m.id,pad(i+1)+'   '+scenes[m.id][1]]);
  return shell('Campaign moments','Ten playable decisions','book-cover',`
    <div class="moments-grid">
      <nav aria-label="Choose a campaign moment">
        ${MOMENTS.map((m,i)=>`<button data-tab="${m.id}" aria-pressed="${id===m.id}">
          <small>${pad(i+1)}</small><b>${scenes[m.id][1]}</b><small>Day ${m.day}</small>
        </button>`).join('')}
      </nav>
      ${choice('tab',options,id,'Campaign moment')}
      <div class="episode">
        ${art(image)}
        <div class="episode-copy">
          <div class="kicker">${theme} &nbsp; / &nbsp; Day ${day}</div>
          <h3>${name}</h3>
          <div class="episode-title">${crest(origin)} ${society.name} · ${society.leader}</div>
          <p>${hook}</p><p>${help}</p>
        </div>
      </div>
    </div>
    <div class="bottom-row">
      <small>${prior?'Starting replaces the last moment.':'Moments use a separate autosave.'} Your main autosave stays safe.</small>
      ${prior?btn('resumeMoment','Resume moment','load','',prior):''}
      ${btn('play:'+id,'Take command','arrow','primary')}
    </div>`,'big moments-panel');
}

export function linkedMoment(key){
  return key==='moments'?'waco':key.startsWith('play-')&&momentById(key.slice(5))?.id;
}
export function enterMoment(key,{start,open,toast,selectBand,render}){
  try{
    const s=key?playMoment(key):loadLocal(slot);
    start(s,false,true);
    if(!key||s.crisis||s.result)return;
    const [a,b]=bandsOf(s);
    selectBand(['needs','waco'].includes(key)?b.id:a.id);
    if(key==='needs')open('condition',false,'security');
    else if(key==='vault')open('stormVault');
    else if(key==='houston')open('attack');
    else render();
  }catch(error){toast('Could not start the moment. '+error.message,5500)}
}
