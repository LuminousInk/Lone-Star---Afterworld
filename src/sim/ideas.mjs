import {REGIONS,RIVER_IDEAS,MINORS,sites} from './canon_texas.mjs';
import {vaultAt} from './vault.mjs';
import {fieldAt} from './field.mjs';
import {log,townAt,explored} from './world.mjs';
import {U,knows,law} from './constants.mjs';
export const TRIGGERS={
  river:'Reach the Brazos, Trinity, Colorado or Rio Grande',contact:'Reach a market or meet a friendly band',
  military:'Salvage Fort Hood, Dyess or Fort Sam Houston',weather:'Survive a drought or rad-storm',
  mutants:'Fight or parley with super mutants'
};
const ideas=[
  ['river','irrigation','River Irrigation & Purifiers','Survival',12,6,5,'River towns produce +2 rations and +3 water each day.'],
  ['contact','convoys','Chartered Brahmin Convoys','Commerce',10,10,4,'+12 caps on trade runs. Unlock trade node charters.'],
  ['contact','doctrine','Organized Doctrine','Defense',16,8,6,'+15% defense in all engagements.'],
  ['military','tooling','Pre-War Machine Tooling','Engineering',17,10,6,'Build laser rifles. Every workshop gains 1 scrap a day.'],
  ['military','armor','Power Armor Logistics','Engineering',24,16,8,'Produce power armor and halve its fuel cost.','tooling'],
  ['weather','rationing','Cistern Rationing','Survival',10,6,4,'Cut water demand by 25% in the field and at home.'],
  ['weather','clinics','Rad-Scrubber Clinics','Survival',14,12,6,'Restore 1 more health daily. Halve rad-storm damage.','rationing'],
  ['mutants','heavy','Anti-Mutant Heavy Ordnance','Defense',20,15,7,'+35% armed strength against super mutants.'],
  ['mutants','integration','Mutant Integration Charter','Society',14,14,5,'+12 trust. Halve the price of mutant charters.']
];
export function ideaTree(){
  return ideas.map(([triggerType,id,name,category,scrap,caps,days,effects,parent=null])=>({
    id,name,category,triggerType,unlocked:false,researched:false,cost:{scrap:U(scrap),caps:U(caps),days},effects,parent,day:null,source:null
  }));
}
// These designs do not even join the research catalogue until a crew
// finishes a job. A saved campaign retains the order of its discoveries.
const designs={
  depots:['Roadside Depots','Commerce',14,8,5,'Restored sites make 25% more supplies. Remote caches can store twice their normal output.'],
  reclamation:['Parts Reclamation','Engineering',16,8,5,'Gain 20% more material from ordinary salvage runs and from dismantling field sites.']
};
export function fieldDesign(id){
  if(!Object.hasOwn(designs,id))return null;
  const [name,category,scrap,caps,days,effects]=designs[id];
  return {id,name,category,triggerType:'field',unlocked:false,researched:false,
    cost:{scrap:U(scrap),caps:U(caps),days},effects,parent:null,day:null,source:null};
}
export function fieldLesson(s,b,id){
  const f=s.factions[b.factionId];
  if(f.ideas.some(i=>i.id===id))return;
  const topic=fieldDesign(id);
  f.ideas.push(topic);
  trigger(s,b.factionId,'field',sites(b.regionId)+' · '+fieldAt(b.regionId).name);
}
export function trigger(s,id,kind,source){
  const f=s.factions[id];
  for(const idea of f.ideas)if((kind==='parley'?idea.id==='integration':idea.triggerType===kind)&&!idea.unlocked){
    idea.unlocked=true;idea.day=s.day;idea.source=source;
    log(s,id,`Idea discovered · ${idea.name} at ${source}.`,'idea');
    f.stats.ideas++;
  }
}
export function discover(s,b,region){
  const f=s.factions[b.factionId],r=REGIONS[region];
  if(!explored(f,region)){
    f.seen.push(region);
    const report=({denton:'broadcast',odessa:'battlewagon',carthage:'gas'})[region];
    if(report&&f.id===s.player&&townAt(s,region)?.owner!==f.id)s.effects.push({type:report,due:s.day});
    const vault=vaultAt(s,region);
    const find=r.ruin||MINORS[region]||s.regions[region].wanderer||r.node||(vault?({sealed:'Sealed storm vault',refuge:'Storm refuge',emptied:'Empty vault'})[vault]:null)||
      (s.regions[region].wreck?'Collapsed depot':fieldAt(region)?.name||r.river);
    log(s,f.id,`${b.name} surveyed ${sites(region)}${find?' · '+find:''}.`,'survey',region);
  }
  if(RIVER_IDEAS.includes(r.river))trigger(s,f.id,'river',r.river+' River');
  const t=townAt(s,region);
  if((t?.owner?t.owner!==f.id:!!r.minor)||s.regions[region].wanderer)trigger(s,f.id,'contact',sites(region));
  // Meetings away from a settlement count for both parties. A column
  // travelling between stops has already left its last camp.
  if(b.regionId!==region||b.order.type==='Attack')return;
  for(const other of s.bands){
    if(other.factionId===f.id||other.regionId!==region||!other.pop||other.order.route)continue;
    const g=s.factions[other.factionId];
    if(!g.alive||g.wars.includes(f.id)||f.wars.includes(g.id))continue;
    if(Math.max(g.relations[f.id]||0,f.relations[g.id]||0)<25)continue;
    trigger(s,f.id,'contact',sites(region)+' · '+other.name);
    trigger(s,g.id,'contact',sites(region)+' · '+b.name);
  }
}
export function researchReason(f,i){
  if(!i?.unlocked)return 'No field report yet.';
  if(i.researched)return 'Already researched.';
  if(f.research)return 'Research is already under way.';
  if(i.parent&&!knows(f,i.parent))return 'Research '+f.ideas.find(x=>x.id===i.parent).name+' first.';
  if(i.id==='integration'&&law(f,'purge'))return 'Repeal the Purge first.';
  if((i.id==='integration'&&knows(f,'heavy'))||(i.id==='heavy'&&knows(f,'integration')))return 'The opposing doctrine has already been adopted.';
  return '';
}
export function think(s,f){
  if(!f.research||--f.research.daysLeft>0)return;
  const i=f.ideas.find(i=>i.id===f.research.id);i.researched=true;f.research=null;
  log(s,f.id,'Research complete · '+i.name+'.','idea');
}
