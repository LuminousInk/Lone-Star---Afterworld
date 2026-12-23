// Original guest characters from the player's references. None is an OWB
// government, a replacement for a named band leader or an alternate start.
import {fmt,U} from './constants.mjs';
import {bandsOf} from './world.mjs';

export const OFFICES=Object.freeze({people:'People',field:'Field',works:'Works'});
export const TERM=14;
export const RANKS=['Advisor','Veteran','Legend'];
export const RANK_DAYS=[0,10,30];

// A contact is a lead earned by play. Radio dates are absolute fallbacks
// for societies that have no reason to fight, trade or pursue a given Idea.
function contact(name,post,fee,signal,requirement,radio,contract,voice,perk,values,description,lesson){
  return Object.freeze({name,post,fee,signal,requirement,radio,contract,voice,perk,values,description,lesson});
}
export const LEGENDS=Object.freeze({
  scout:contact('Mara Quill','field',10,'Survey a second location',f=>f.seen.length>=2,8,'trail',
    'I mark the wells in chalk. The families coming up behind us can read that much.',
    'Trail marks',[5,8,12],n=>'+'+n+' Pride to the band that reaches a new location.','explore'),
  flint:contact('Flint Reyes','field',14,'Survey four locations',f=>f.seen.length>=4,17,'longTrail',
    'Every red light on the ridge was a campfire. Took me three nights to learn which ones were safe.',
    'Cold camps',[7,11,15],n=>'+'+n+' to the shelter target away from an owned town, including in storms.','explore'),
  mohawk:contact('Nell Serrano','field',18,'Win a battle',f=>f.stats.victories>=1,29,'armed',
    'Bring a full crate. I teach people when to stop firing.',
    'Fire discipline',[4,7,10],n=>'+'+n+'% attack bonus for bands carrying a loaded rifle.','battle'),
  duelist:contact('Sabine Crow','field',16,'Salvage two sites or caches',f=>f.stats.scavenges>=2,24,'watch',
    'Swords are quiet. That matters when there are children asleep on the other side of a door.',
    'Rear guard',[6,9,12],n=>'+'+n+'% defensive bonus for bands in battle.','guard'),
  ribbon:contact('Rita “Ribbon” Solís','field',12,'Complete a market trade',f=>f.stats.trades>=1,21,'trade',
    'If I tie red cloth to the bridge rail, come across. If I don’t, keep driving.',
    'Safe crossings',[6,9,12],n=>n+' percentage points less ambush risk on every convoy leg.','trade'),

  rose:contact('Rose','works',12,'Complete a salvage trip',f=>f.stats.scavenges>=1,12,'salvage',
    'I can return this machine to service. Please put back the screw you took.',
    'Parts recovery',[2,3,5],n=>'+'+n+' scrap from each completed salvage job.','salvage'),
  oracle:contact('Iris Venn','works',14,'Unlock two Ideas',f=>f.stats.ideas>=2,20,'research',
    'Under the static there’s a night class. Mathematics on Monday. Pumps on Thursday.',
    'Night school',[2,3,4],n=>n+' fewer caps to start each new research project.','explore'),
  t51:contact('June Mercer','works',21,'Finish two research projects',f=>f.ideas.filter(i=>i.researched).length>=2,35,'salvage',
    'The suit still runs. My old crew kept a shop open with what fell off it.',
    'Reclamation',[5,8,11],n=>'+'+fmt(n)+' scrap per day in the capital. The pilot brings no spare suit.','salvage'),
  ranger:contact('Tess Navarro','works',16,'Survey six locations',f=>f.seen.length>=6,26,'longTrail',
    'The vault issued us a handbook on growing food. Someone had written the useful bits in the margins.',
    'Kitchen plots',[4,6,8],n=>'+'+fmt(n)+' water and +'+fmt(n)+' rations per day in the capital.','recover'),

  marshal:contact('Marshal Calder','people',15,'Adopt a Custom',f=>f.stats.customs>=1,19,'fed',
    'No sentence before breakfast. Learned that the day we almost hanged an innocent woman.',
    'Open hearings',[7,10,13],n=>fmt(n)+' less resentment each day for every band that had food and water.','guard'),
  halo:contact('Vera Hale','people',18,'Settle two crises',f=>f.stats.crises>=2,31,'custom',
    'Put the names of the cooks and the stretcher bearers on that plaque too.',
    'Roll of honor',[5,8,11],n=>'+'+n+' to each working band’s standing target.','battle'),
  witch:contact('Viridian','people',12,'Discover an Idea',f=>f.stats.ideas>=1,14,'fed',
    'They call it witchcraft. It’s a piece of glass that changes color before the well makes you sick.',
    'Field clinic',[5,8,11],n=>'+'+fmt(n)+' daily healing for fed bands, including those away from town.','recover'),
  warden:contact('Rowan Ash','people',19,'Adopt three Customs',f=>f.stats.customs>=3,40,'free',
    'I used to guard a locked gate. One day I had to decide which side of it I was on.',
    'Sanctuary',[4,6,8],n=>'+'+n+' to the trust target of every band free from domination.','guard')
});
export const legendIds=Object.freeze(Object.keys(LEGENDS));
export const knownLegend=id=>typeof id==='string'&&Object.hasOwn(LEGENDS,id);
export const contactReady=(s,id)=>knownLegend(id)&&(s.day>=LEGENDS[id].radio||LEGENDS[id].requirement(s.factions[s.player]));
export const service=r=>r?r.days+(r.terms==='kept'?7:0):0;
export const rank=r=>service(r)>=RANK_DAYS[2]?2:service(r)>=RANK_DAYS[1]?1:0;
export const appointed=(s,id)=>!!s.advisors&&knownLegend(id)&&s.advisors.posts[LEGENDS[id].post].id===id;
export function bonus(s,id,owner=s.player){
  if(owner!==s.player||!appointed(s,id))return 0;
  return LEGENDS[id].values[rank(s.advisors.roster[id])];
}
export function researchFee(s,f,idea){
  return Math.max(0,idea.cost.caps-U(bonus(s,'oracle',f.id)));
}

export const TASKS=Object.freeze({
  trail:{label:'Survey another location',need:1,metric:f=>f.seen.length},
  longTrail:{label:'Survey two more locations',need:2,metric:f=>f.seen.length},
  salvage:{label:'Complete another salvage job',need:1,metric:f=>f.stats.scavenges},
  trade:{label:'Complete a market trade',need:1,metric:f=>f.stats.trades},
  research:{label:'Complete a research project',need:1,metric:f=>f.ideas.filter(i=>i.researched).length},
  custom:{label:'Adopt a new Custom or upgrade one',need:1,metric:f=>f.stats.customs},
  armed:{label:'Keep every band supplied with a rifle and ammo for 5 days',need:5,
    daily:(_,bs)=>bs.every(b=>b.gear.scrapRifles+b.gear.laserRifles>0&&b.gear.ammo>0)},
  watch:{label:'Leave a band on watch in the capital for 5 days',need:5,
    daily:(f,bs)=>bs.some(b=>b.regionId===f.capital&&b.order.type==='Idle')},
  fed:{label:'Keep every band fed and watered for 5 days',need:5,daily:(_,bs)=>bs.every(b=>!b.hunger)},
  free:{label:'Keep all bands free of domination for 7 days',need:7,daily:(_,bs)=>bs.every(b=>!b.isDominated)}
});
export function objective(s,id){
  const r=s.advisors?.roster[id],task=TASKS[LEGENDS[id].contract];
  const progress=!r?0:task.metric?task.metric(s.factions[s.player])-r.base:r.count;
  return {label:task.label,need:task.need,progress:Math.min(task.need,progress),daily:!!task.daily};
}
export function progressOaths(s){
  const f=s.factions[s.player],bs=bandsOf(s),outcomes=[];
  for(const [id,r] of Object.entries(s.advisors.roster)){
    if(r.terms!=='oath')continue;
    const task=TASKS[LEGENDS[id].contract];
    if(task.daily&&bs.length&&task.daily(f,bs))r.count++;
    const goal=objective(s,id);
    if(goal.progress>=goal.need)outcomes.push([id,true]);
    else if(s.day>=r.due)outcomes.push([id,false]);
  }
  return outcomes;
}
