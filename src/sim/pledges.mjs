// A council can make one concrete promise to each band. The proposals
// follow its two norms, leader, equipment, memories and visible situation.
// Hearing or declining a proposal never advances an RNG stream.
import {REGION_IDS} from './canon_texas.mjs';
import {law,knows,LAW_DEFS,PREFERENCES,clamp} from './constants.mjs';
import {free,townAt,log,remember} from './world.mjs';
import {fieldAt,hasRoof} from './field.mjs';
import {pride} from './bands.mjs';

const terms=(name,request,task,goal,unit,days,reward,activity,icon,action)=>({
  name,request,task,goal,unit,days,reward,activity,icon,action
});
const choice={
  survey:terms('Beyond the road','Let us see what lies over the next two ridges.',
    'Have this band discover two places that your society has never visited.',2,'discoveries',16,38,'explore','binoculars','route'),
  repair:terms('A fire by the road','We could leave a roof and a light for the next crew.',
    'Have this band finish restoring a rural site. Bring scrap or scavenge it there.',1,'site',22,50,'guard','factory','route'),
  salvage:terms('First pick of the ruins','Tools are wearing out. Give us time to hunt for parts.',
    'Have this band finish two successful salvage runs. Stripping a site or opening vault lockers also counts.',2,'runs',16,38,'salvage','gear-hammer','route'),
  freight:terms('Safe passage','The merchants only remember the wagons that make it home.',
    'Send this band on a convoy. Complete a delivery, trade or cache pickup and survive the return trip.',1,'round trip',28,52,'trade','truck','convoy'),
  watch:terms('Stand the watch','Our own streets need a guard. Give us a week on the walls.',
    'Keep this band idle in one of your settlements with at least four ammo crates for seven consecutive days.',7,'days',15,30,'guard','military-fort','equipment'),
  relief:terms('Time to recover','Let the wounded rest. We need food, clean water and a medic.',
    'Spend five consecutive days at home or under a restored roof. Keep a Med-Stim on hand, health above 70 and both food and water needs at 80 or more.',5,'days',18,34,'recover','hospital-cross','equipment'),
  arm:terms('Ready for the road','We cannot keep taking losses over empty magazines.',
    'Equip at least three rifles per four survivors, fourteen ammo crates and two Med-Stims. Hold that loadout for four consecutive days.',4,'days',16,34,'battle','rifle','equipment')
};
export function pledgeTerms(key){
  if(Object.hasOwn(choice,key))return choice[key];
  const slot=typeof key==='string'&&/^law-[0-3]-[0-2]$/.test(key)?+key[4]:-1;
  if(slot<0)return null;
  const [lawId,name]=LAW_DEFS[slot][2][+key[6]];
  return {...terms(name,'We need a seat at the table when this vote comes up.',
    'Enact '+name+' under '+LAW_DEFS[slot][1]+'. Keep it in force for six consecutive days.',6,'days',16,44,'guard','scales','laws'),lawId,slot};
}
const asks={
  'Brotherhood Orthodoxy':['watch','arm'],'Lawkeepers':['watch','repair'],
  'Relic Preservers':['repair','salvage'],'Civic Builders':['repair','relief'],
  'Frontier Mercantile':['freight','survey'],'Convoy Runners':['freight','survey'],
  'Civic Defenders':['watch','arm'],'Wasteland Pragmatists':['survey','salvage'],
  'Fortress Defenders':['watch','arm'],'Wasteland Scavengers':['salvage','survey'],
  'Mutant Solidarity':['relief','repair'],'Attis Remnants':['arm','survey'],
  'Stealth Scouts':['survey','freight'],'Attis Supremacy':['arm','watch'],'Raider Brutality':['salvage','arm']
};
const roles={Scribe:'repair',Medic:'relief',Marshal:'watch',Scout:'survey',Caravaneer:'freight',
  Paladin:'arm',Warlord:'salvage',Diplomat:'freight'};
export const restedUntil=b=>b.lastPledge?b.lastPledge.day+14:1;
export function proposals(s,b){
  const f=s.factions[b.factionId],t=townAt(s,b.regionId),gear=b.gear,n=b.needs;
  const scores=new Map();
  function prefer(key,weight,reason){
    const old=scores.get(key)||{score:0,weight:0};
    scores.set(key,{score:weight+old.score,reason:weight>old.weight?reason:old.reason,weight:Math.max(weight,old.weight)});
  }
  if(b.hunger||n.hydration<540||n.nutrition<540)prefer('relief',145,'Short rations');
  if(b.health<700||n.medicine<430)prefer('relief',118,'Medical need');
  if(b.traumas.includes('Survived Famine')||b.traumas.includes('Rad-Scarred'))prefer('relief',65,'Field injuries');
  if(b.traumas.includes('Ambushed'))prefer('freight',67,'Remembered ambush');
  if(b.traumas.includes('Defeated')||b.traumas.includes('Broke the Siege'))prefer('arm',63,'Battle memory');
  if(n.security<520||gear.ammo<4)prefer('arm',113,'Low security');
  if(s.dominion.active&&!s.dominion.tribute)prefer('watch',64,'Dominion threat');
  if(fieldAt(b.regionId)&&!s.regions[b.regionId].field)prefer('repair',102,'Local machinery');
  if(s.regions[b.regionId].salvage>1)prefer('salvage',18,'Local salvage');
  const role=b.prominentLeader.trait;
  if(roles[role])prefer(roles[role],33,role);
  for(const [i,norm] of b.coreNorms.entries()){
    const [a,c]=asks[norm];prefer(a,i?36:50,norm);prefer(c,i?19:26,norm);
  }
  let lawChoice;
  for(const [slot,current] of f.laws.entries()){
    const index=PREFERENCES[b.coreNorms[0]][slot];
    const key='law-'+slot+'-'+index,term=pledgeTerms(key);
    if(current.activeLawId===term.lawId||term.lawId==='purge'&&(knows(f,'integration')||f.research?.id==='integration'))continue;
    const both=PREFERENCES[b.coreNorms[1]][slot]===index;
    const score=(both?62:30)+(n.trust<520?63:0)+(n.standing<480?17:0)+(role==='Diplomat'?35:0);
    if(!lawChoice||score>lawChoice.score)lawChoice={score,key};
  }
  if(lawChoice&&f.policyDay<=s.day+10)prefer(lawChoice.key,lawChoice.score,b.coreNorms[0]);
  const territory=f.seen.filter(id=>{const q=townAt(s,id);return !q||q.owner===f.id});
  const knownField=territory.some(id=>fieldAt(id)&&!s.regions[id].field);
  const salvage=territory.reduce((v,id)=>v+s.regions[id].salvage,0);
  const possible={
    survey:f.seen.length<=REGION_IDS.length-2,
    repair:knownField,salvage:salvage>=2||f.seen.length<REGION_IDS.length,
    freight:t?.owner===f.id&&f.seen.some(id=>id!==b.regionId&&(!townAt(s,id)||townAt(s,id).owner===f.id||townAt(s,id).market))
  };
  for(const k of ['survey','watch','arm','relief','salvage','repair','freight'])if(!scores.has(k))prefer(k,4,role);
  return [...scores].filter(([key])=>possible[key]!==false).map(([key,{score,reason}])=>{
    const term=pledgeTerms(key);
    const due=Math.min(365,s.day+term.days-1),minimum=term.unit==='days'?term.goal:key==='salvage'?4:key==='survey'?2:6;
    return {key,...term,score:score-(key===b.lastPledge?.key?180:0),reason,due,minimum};
  }).filter(p=>p.minimum<=p.due-s.day+1).sort((a,c)=>c.score-a.score).slice(0,2);
}

export function pledgeReason(s,b,key){
  if(b.pledge)return 'This band is already counting on your word.';
  if(b.isDominated)return 'Release the band from coercion before negotiating.';
  if(!free(b))return 'Finish the current order before taking a new request.';
  if(restedUntil(b)>s.day)return 'The next council is on day '+restedUntil(b)+'.';
  return proposals(s,b).some(p=>p.key===key)?'':'Choose one of the current requests.';
}
export function promise(s,b,key){
  const {due,name}=proposals(s,b).find(p=>p.key===key);
  b.pledge={key,day:s.day,due,count:0};
  log(s,b.factionId,b.name+' · Promised “'+name+'” by the end of day '+due+'.','pledge',b.regionId);
}
export function credit(b,key){
  const p=b.pledge;
  if(p&&p.key===key)p.count=Math.min(pledgeTerms(key).goal,p.count+1);
}
export function closePledge(s,b,kept){
  const p=b.pledge,term=pledgeTerms(p.key);
  b.lastPledge={key:p.key,day:s.day,kept};
  delete b.pledge;
  b.needs.trust=clamp(b.needs.trust+(kept?80:-110));
  b.loyalty=clamp(b.loyalty+(kept?60:-90),-450,450);
  b.privilege=clamp(b.privilege+(kept?70:-75),-300,400);
  b.resentment=clamp(b.resentment+(kept?-110:130));
  if(kept){
    b.traumas=b.traumas.filter(t=>t!=='Broken Promise');
    pride(s,b,term.reward,term.activity);
  }else remember(b,'Broken Promise');
  log(s,b.factionId,b.name+' · '+term.name+(kept?' fulfilled. +'+term.reward+' Pride, +8 trust.':' broken. −11 trust, +13 resentment.'),kept?'pledge':'danger',b.regionId);
}
export function settlePledge(s,b){
  const p=b.pledge;
  if(!p||!b.pop)return;
  const term=pledgeTerms(p.key),n=b.needs,g=b.gear,f=s.factions[b.factionId];
  if(term.unit==='days'){
    const t=townAt(s,b.regionId),sheltered=!b.order.route&&(t?t.owner===b.factionId:hasRoof(s.regions[b.regionId]));
    const ok=p.key==='watch'?free(b)&&townAt(s,b.regionId)?.owner===f.id&&g.ammo>=4:
      p.key==='arm'?4*(g.scrapRifles+g.laserRifles)>=3*b.pop&&g.ammo>=14&&g.medStims>=2:
      p.key==='relief'?sheltered&&b.health>700&&n.nutrition>=800&&n.hydration>=800&&g.medStims>0:law(f,term.lawId);
    p.count=ok?p.count+1:0;
  }
  if(p.count>=term.goal)closePledge(s,b,true);
  else if(s.day>=p.due)closePledge(s,b,false);
}
