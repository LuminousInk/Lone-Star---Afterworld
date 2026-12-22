import {ORIGINS,FACTIONS,REGION_IDS,REGIONS} from './canon_texas.mjs';
import {NEEDS,GEAR_KEYS,STOCK,makeSlot,inventory} from './constants.mjs';
import {makeRng,roll,choose,STREAMS} from './rng.mjs';
import {stateHash} from './hash.mjs';
import {openingNeeds} from './bands.mjs';
import {ideaTree} from './ideas.mjs';
import {createBand,addTown,log} from './world.mjs';
export const VERSION='owb-3d.save.v1';
const policies={tex_bos:[0,0,1,0],lon_star:[0,1,0,2],alamo:[1,0,1,0],austin:[0,1,0,0],shale:[1,2,1,1]};
export function newGame(seed=2077,player='tex_bos'){
  if(!FACTIONS.includes(player)) throw Error('Unknown origin.');
  const s={version:VERSION,seed:seed>>>0,player,day:1,rng:makeRng(seed),factions:{},regions:{},towns:[],bands:[],
    weather:{type:'Clear',left:0,next:17},crisis:null,history:[],log:[],effects:[],result:null,
    dominion:{id:player==='shale'?'tex_bos':'shale',active:false,day:0,tribute:false,next:0,attacks:0},battles:[],counter:0};
  s.dominion.day=90+roll(s,'events',61);s.weather.next+=roll(s,'events',9);
  for(const regionId of REGION_IDS){
    const r=REGIONS[regionId];
    s.regions[regionId]={site:regionId,cache:inventory(),salvage:(r.ruin?3:1)+roll(s,'world',3),
      richness:75+roll(s,'world',61),water:r.river?145:60+roll(s,'world',66),threat:roll(s,'world',18),
      wanderer:null,cleared:false,raid:0};
  }
  const options=REGION_IDS.filter(id=>!REGIONS[id].minor&&!REGIONS[id].node&&!REGIONS[id].ruin&&id!=='stockton');
  for(const name of ['Brazos Brahmin Herders','Attis Remnant Veterans','Abilene Caravan Guild']){
    const id=choose(s,'world',options);s.regions[id].wanderer=name;options.splice(options.indexOf(id),1);
  }
  for(const id of FACTIONS){
    const o=ORIGINS[id],rich=id==='lon_star';
    const f=s.factions[id]={id,capital:o.home,alive:true,seen:[o.home],ideas:ideaTree(),research:null,unionDays:0,
      laws:policies[id].map((choice,i)=>makeSlot(i,choice)),policyDay:0,council:id+'-1',renown:0,
      charters:{},relations:{tex_bos:rich?35:0,lon_star:id==='tex_bos'?35:0},
      wars:[],stats:{customs:0,ideas:0,crises:0,trades:0,victories:0,defeats:0,scavenges:0,migrations:0,mutinies:0,intercepts:0}};
    addTown(s,id,o.home,inventory([104,122,48,rich?174:68],[12,2,1,3,26,20,9]));
    o.bands.forEach((b,i)=>openingNeeds(s,createBand(s,id+'-'+(i+1),id,o.home,b)));
  }
  addTown(s,'houston','houston',inventory([60,70,32,95],[14,4,0,2,35,16,5])).guard=115;
  log(s,player,ORIGINS[player].leader+' took command in '+REGIONS[ORIGINS[player].home].name+'.','report',ORIGINS[player].home);
  return s;
}
export function serialize(s){return JSON.stringify({format:VERSION,hash:stateHash(s),state:s})}
export function deserialize(text){
  if(typeof text!=='string'||text.length>2000000)throw Error('Invalid save size.');
  const data=JSON.parse(text,(k,v)=>{
    if(['__proto__','prototype','constructor'].includes(k)||typeof v==='number'&&!Number.isSafeInteger(v))throw Error('Illegal save data.');
    return v;
  });
  const s=data?.state;
  if(data?.format!==VERSION||s?.version!==VERSION)throw Error('Expected an owb-3d.save.v1 campaign.');
  if(data.hash!==stateHash(s))throw Error('Save checksum mismatch. The current campaign was kept.');
  const stockOK=(t,keys)=>keys.every(k=>Number.isSafeInteger(t[k])&&t[k]>=0);
  if(!FACTIONS.includes(s.player)||!Number.isInteger(s.day)||s.day<1||s.day>365||
    !STREAMS.every(k=>s.rng[k].length===4&&s.rng[k].every(Number.isInteger))||
    !REGION_IDS.every(k=>s.regions[k]?.site===k&&stockOK(s.regions[k].cache,STOCK))||
    !FACTIONS.every(id=>s.factions[id]?.id===id&&s.factions[id].laws.length===4&&s.factions[id].seen.every(r=>REGION_IDS.includes(r)))||
    !s.towns.every(t=>REGION_IDS.includes(t.regionId)&&stockOK(t.stock,STOCK))||
    !s.bands.every(b=>REGION_IDS.includes(b.regionId)&&FACTIONS.includes(b.factionId)&&b.coreNorms.length===2&&
      stockOK(b.needs,NEEDS)&&stockOK(b.gear,GEAR_KEYS)&&b.order&&b.pop>=0&&b.pop<=120))throw Error('Inconsistent campaign data.');
  return s;
}
