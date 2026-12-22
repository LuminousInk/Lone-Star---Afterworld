import {ORIGINS,FACTIONS,SEATS,BACKCOUNTRY,REGIONS,liveFactions,OUTPOSTS,VISITORS} from './canon_texas.mjs';
import {validate} from './validate.mjs';
import {makeSlot,inventory} from './constants.mjs';
import {makeRng,roll,choose} from './rng.mjs';
import {stateHash} from './hash.mjs';
import {openingNeeds} from './bands.mjs';
import {ideaTree} from './ideas.mjs';
import {createBand,addTown,log,declareWar} from './world.mjs';
export const VERSION='owb-3d.save.v1';
const policies={tex_bos:[0,0,1,0],lon_star:[0,1,0,2],alamo:[1,0,1,0],austin:[0,1,0,0],shale:[1,2,1,1]};
function seedArea(s,regionId){
  const r=REGIONS[regionId];
  s.regions[regionId]={site:regionId,cache:inventory(),salvage:(r.ruin?3:1)+roll(s,'world',3),
    richness:75+roll(s,'world',61),water:r.river?145:60+roll(s,'world',66),threat:roll(s,'world',18),
    wanderer:null,cleared:false,raid:0};
}
export function newGame(seed=2077,player='tex_bos'){
  if(!FACTIONS.includes(player)) throw Error('Unknown origin.');
  const s={version:VERSION,seed:seed>>>0,player,day:1,rng:makeRng(seed),factions:{},regions:{},towns:[],bands:[],
    weather:{type:'Clear',left:0,next:17},crisis:null,history:[],log:[],effects:[],result:null,
    dominion:{id:player==='shale'?'tex_bos':'shale',active:false,day:0,tribute:false,next:0,attacks:0},battles:[],counter:0};
  s.dominion.day=90+roll(s,'events',61);s.weather.next+=roll(s,'events',9);
  for(const regionId of SEATS)seedArea(s,regionId);
  const options=SEATS.filter(id=>!REGIONS[id].minor&&!REGIONS[id].node&&!REGIONS[id].ruin&&id!=='stockton'&&!OUTPOSTS.some(k=>ORIGINS[k].home===id)&&id!==ORIGINS[player].home);
  for(const name of ['Brazos Brahmin Herders','Attis Remnant Veterans','Abilene Caravan Guild']){
    const id=choose(s,'world',options);s.regions[id].wanderer=name;options.splice(options.indexOf(id),1);
  }
  for(const id of liveFactions(player)){
    const o=ORIGINS[id],rich=['lon_star','taa','bayou','coalition','pecos'].includes(id);
    const f=s.factions[id]={id,capital:o.home,alive:true,seen:[o.home],ideas:ideaTree(),research:null,unionDays:0,
      legacy:null,eden:0,talks:[],laws:(policies[id]||o.doctrine).map((choice,i)=>makeSlot(i,choice)),policyDay:0,council:id+'-1',renown:0,
      charters:{},relations:{tex_bos:rich?35:0,lon_star:id==='tex_bos'?35:0},
      wars:[],stats:{customs:0,ideas:0,crises:0,trades:0,victories:0,defeats:0,scavenges:0,migrations:0,mutinies:0,intercepts:0}};
    addTown(s,id,o.home,inventory([104,122,48,rich?174:68],[12,2,1,3,26,20,9]));
    o.bands.forEach((b,i)=>openingNeeds(s,createBand(s,id+'-'+(i+1),id,o.home,b)));
  }
  // Independent towns trade and defend their holdings. The five regional
  // powers and the chosen expedition have mobile bands and full councils.
  for(const id of OUTPOSTS){
    const loc=ORIGINS[id].home;
    if(!s.towns.some(t=>t.regionId===loc)){
      const t=addTown(s,id,loc,inventory([36,38,17,60],[10,1,0,2,22,15,4]));
      t.guard=id==='ironmongers'?84:105;
    }
  }
  // Place visiting traders and three collapsed supply depots on empty sites.
  // No map marker, cache or occupant is known to a new society in advance.
  const vacant=k=>!s.towns.some(t=>t.regionId===k)&&!s.regions[k].wanderer;
  for(const [visitor,places] of Object.entries(VISITORS)){
    const placesLeft=places.filter(k=>vacant(k)&&!REGIONS[k].minor);
    if(visitor===player||!placesLeft.length)continue;
    const k=choose(s,'world',placesLeft);
    addTown(s,visitor,k,inventory([22,26,10,28],[4,0,0,1,9,5,2])).guard=53;
  }
  const sites=SEATS.filter(k=>vacant(k)&&!REGIONS[k].ruin&&!REGIONS[k].node&&!REGIONS[k].minor);
  for(let n=0;n<3&&sites.length;n++){
    const k=sites.splice(roll(s,'world',sites.length),1)[0];
    s.regions[k].cache=inventory([3,5,6+roll(s,'world',9),5],[3,0,0,0,3+roll(s,'world',7),2,1]);
    s.regions[k].wreck=true;
  }
  const h=ORIGINS[player].home;
  s.regions[h].cleared=true;
  if(['tubeheads','lubbock','territories'].includes(player))s.factions[player].relations.tex_bos=35;
  if(player==='hand')declareWar(s,player,'lon_star');
  if(player==='crusher')declareWar(s,player,'austin');
  if(player==='choir')s.bands.find(b=>b.factionId===player).isDominated=true;
  if(player!=='houston')addTown(s,'houston','houston',inventory([60,70,32,95],[14,4,0,2,35,16,5])).guard=115;
  // Keep the occupants, weather and kit of all older openings unchanged.
  for(const key of BACKCOUNTRY)seedArea(s,key);
  s.mapRevision=2;
  log(s,player,ORIGINS[player].leader+' took command in '+REGIONS[ORIGINS[player].home].name+'.','report',ORIGINS[player].home);
  return s;
}
export function serialize(s){return JSON.stringify({format:VERSION,hash:stateHash(s),state:s})}
export function deserialize(text){
  if(typeof text!=='string'||text.length>2000000)throw Error('Invalid save size.');
  const data=JSON.parse(text,(k,v)=>{
    if(['__proto__','prototype','constructor'].includes(k)||/[<>]/.test(k)||typeof v==='string'&&/[<>]/.test(v)||typeof v==='number'&&!Number.isSafeInteger(v))throw Error('Illegal save data.');
    return v;
  });
  const s=data?.state;
  if(data?.format!==VERSION||s?.version!==VERSION)throw Error('Expected an owb-3d.save.v1 campaign.');
  if(data.hash!==stateHash(s))throw Error('Save checksum mismatch. The current campaign was kept.');
  try{
    // Check the original payload *before* adding terrain. New ground is
    // recreated from the opening seed, never from the player's live streams.
    if(s.mapRevision===undefined&&Object.keys(s.regions).length===SEATS.length&&
       SEATS.every(k=>s.regions[k]?.site===k)){
      const initial=newGame(s.seed,s.player);
      for(const k of BACKCOUNTRY)s.regions[k]=initial.regions[k];
      s.mapRevision=2;
    }
    return validate(s)
  }
  catch(e){
    if(e.message.startsWith('Inconsistent campaign'))throw e;
    throw Error('Incomplete campaign. Check the selected file.');
  }
}
