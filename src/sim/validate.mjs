import {vaultAt} from './vault.mjs';
import {validAdvisors} from './advisors.mjs';
import {validLook} from './appearances.mjs';
// Portable campaigns contain data only. A valid checksum catches accidents,
// but it is not proof that the embedded data fits this version of the game.
import {FACTIONS,REGION_IDS,REGIONS,NODES,liveFactions,isMarketSite,VISITORS} from './canon_texas.mjs';
import {PREFERENCES,CUSTOMS,NEEDS,STOCK,GEAR_KEYS,BUILDINGS,LAW_DEFS,makeSlot} from './constants.mjs';
import {pledgeTerms} from './pledges.mjs';
import {fieldAt,workOrder} from './field.mjs';
import {ideaTree,fieldDesign} from './ideas.mjs';
import {EVENTS,crisisFor} from './crises.mjs';
import {STREAMS} from './rng.mjs';
import {LEGACIES} from './origins.mjs';
import {canonical} from './hash.mjs';

function expect(condition,part){
  if(!condition)throw Error('Inconsistent campaign data ('+part+').');
}
const eq=(a,b)=>canonical(a)===canonical(b);
const integer=(v,min=0,max=100000000)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const region=id=>REGION_IDS.includes(id);
const faction=id=>FACTIONS.includes(id);
const owner=id=>faction(id)||id==='independent'||id==='houston';
const list=(a,check,max=500)=>Array.isArray(a)&&a.length<=max&&a.every(check);
const unique=a=>new Set(a).size===a.length;
const numbers=(t,keys,max)=>t&&keys.every(k=>integer(t[k],0,max));
const stock=t=>numbers(t,STOCK);
const label=x=>typeof x==='string'&&x.length>0&&x.length<=300;
const custom=id=>Object.hasOwn(CUSTOMS,id);
const event=id=>Object.hasOwn(EVENTS,id);
const baseIdeas=ideaTree();

function validIdea(i,n){
  const {unlocked,researched,day,source,...spec}=i;
  const defaults=n<baseIdeas.length?baseIdeas[n]:fieldDesign(i.id);
  if(!defaults||(n>=baseIdeas.length&&!unlocked))return false;
  return eq({...spec,unlocked:false,researched:false,day:null,source:null},defaults)&&
    typeof unlocked==='boolean'&&typeof researched==='boolean'&&
    (unlocked?integer(day,1,365)&&label(source):day===null&&source===null&&!researched);
}
function validSlot(l,n){
  const j=LAW_DEFS[n]?.[2].findIndex(a=>a[0]===l.activeLawId);
  return j>=0&&eq(makeSlot(n,j),l);
}
function validPledge(b,day){
  const p=b.pledge,last=b.lastPledge;
  if(last!==undefined&&(!last||!pledgeTerms(last.key)||!integer(last.day,1,day)||typeof last.kept!=='boolean'))return false;
  if(p===undefined)return true;
  const t=p&&pledgeTerms(p.key);
  return !!t&&!b.isDominated&&integer(p.day,1,day)&&(!last||p.day>=last.day+14)&&
    p.due===Math.min(365,p.day+t.days-1)&&p.due>=day&&integer(p.count,0,t.goal-1);
}
function validOrder(b){
  const o=b.order;
  if(o.type==='Idle')return o.daysLeft===0&&o.targetRegionId===null&&!o.route;
  if(!region(o.targetRegionId)||!integer(o.legDays,1,10)||!integer(o.daysLeft,1,o.legDays))return false;
  if(workOrder(o))return !!fieldAt(b.regionId)&&o.targetRegionId===b.regionId&&!o.route&&!o.cargo&&o.legDays<=(o.type==='Strip'?2:6);
  if(o.type==='Scavenge')return o.targetRegionId===b.regionId&&!o.route;
  if(!['Convoy','Migrate','Attack','Move'].includes(o.type)||!region(o.origin)||
    !list(o.route,region,REGION_IDS.length)||!list(o.travelled,region,REGION_IDS.length))return false;
  if(!o.route.length)return o.type==='Attack'&&o.targetRegionId===b.regionId;
  let here=b.regionId;
  for(const next of o.route){
    if(!REGIONS[here].links.includes(next))return false;
    here=next;
  }
  if(here!==o.targetRegionId)return false;
  if(o.type==='Convoy')return stock(o.cargo)&&stock(o.backhaul)&&(o.receipt===undefined||o.receipt===true&&o.returning)&&
    (o.collect===undefined||o.collect===true&&!o.purchase&&!o.leaveCache&&(o.returning||STOCK.every(k=>!o.cargo[k])))&&
    (o.leaveCache===undefined||o.leaveCache===true&&!o.purchase)&&
    (!o.purchase||GEAR_KEYS.includes(o.purchase))&&typeof o.returning==='boolean';
  if(o.type==='Migrate')return stock(o.cargo)&&typeof o.makeCapital==='boolean'&&typeof (o.abandon??false)==='boolean';
  return true;
}

export function validate(s){
  expect(faction(s.player)&&integer(s.seed,0,4294967295)&&integer(s.day,1,365)&&integer(s.counter),'header');
  expect(STREAMS.every(k=>s.rng[k].length===4&&list(s.rng[k],x=>integer(x,0,4294967295))),'streams');
  expect(s.mapRevision===2&&Object.keys(s.regions).length===REGION_IDS.length&&REGION_IDS.every(k=>{
    const a=s.regions[k];
    return a?.site===k&&(a.wreck===undefined||a.wreck===true)&&
      (a.vault===undefined||['refuge','emptied'].includes(a.vault)&&vaultAt(s,k)===a.vault)&&
      (a.field===undefined||!!fieldAt(k)&&['stripped','restored'].includes(a.field.status)&&
      integer(a.field.day,1,s.day)&&Object.hasOwn(s.factions,a.field.sponsor)&&
      (a.field.status!=='stripped'||a.salvage===0))&&stock(a.cache)&&numbers(a,['richness','water','threat','salvage','raid'])&&
      typeof a.cleared==='boolean'&&(a.wanderer===null||label(a.wanderer));
  }),'terrain');
  expect(list(s.towns,t=>region(t.regionId)&&owner(t.owner)&&stock(t.stock)&&
    (!t.market?!NODES[t.regionId]:(isMarketSite(t.regionId)||Object.values(VISITORS).some(l=>l.includes(t.regionId)))&&stock(t.market))&&numbers(t,['guard','damage'])&&
    list(t.buildings,k=>Object.hasOwn(BUILDINGS,k),4)&&unique(t.buildings)&&
    (t.queue===null||integer(t.queue.daysLeft,1,10)&&(GEAR_KEYS.includes(t.queue.item)||Object.hasOwn(BUILDINGS,t.queue.item))),
    REGION_IDS.length)&&unique(s.towns.map(t=>t.regionId)),'settlements');
  expect(list(s.bands,b=>region(b.regionId)&&faction(b.factionId)&&label(b.name)&&
    new RegExp('^'+b.factionId+'-(?:1|2|new-[0-9]+)$').test(b.id)&&
    (b.look===undefined||validLook(b.look))&&(b.ink===undefined||b.ink===true&&validLook(b.look))&&
    label(b.prominentLeader.name)&&label(b.prominentLeader.trait)&&
    b.coreNorms.length===2&&list(b.coreNorms,k=>Object.hasOwn(PREFERENCES,k))&&
    list(b.traumas,label)&&list(b.offers,custom,3)&&unique(b.offers)&&(!b.offers.length||b.offers.length===3&&b.pride===1000)&&
    list(b.customs,c=>custom(c.id)&&integer(c.level,1,3),7)&&unique(b.customs.map(c=>c.id))&&
    numbers(b.needs,NEEDS,1000)&&numbers(b.gear,GEAR_KEYS)&&numbers(b.pack,['water','rations'])&&
    numbers(b,['health','motivation','resentment'],1000)&&integer(b.pride,0,1000)&&typeof b.isDominated==='boolean'&&
    numbers(b.recent,['explore','battle','trade','salvage','recover','guard'])&&
    numbers(b,['hunger','inCombat','rest','since'])&&integer(b.privilege,-400,400)&&integer(b.loyalty,-450,450)&&
    integer(b.pop,10,120)&&validPledge(b,s.day)&&validOrder(b),20)&&unique(s.bands.map(b=>b.id)),'survivor bands');
  const activeWork=s.bands.filter(b=>workOrder(b.order)).map(b=>b.regionId);
  expect(unique(activeWork)&&activeWork.every(id=>!s.regions[id].field)&&
    s.bands.every(b=>b.order.type!=='Scavenge'||!activeWork.includes(b.regionId)),'work orders');
  expect(Object.keys(s.factions).length===liveFactions(s.player).length&&liveFactions(s.player).every(id=>{
    const f=s.factions[id];
    return f?.id===id&&typeof f.alive==='boolean'&&(!f.legacy||Object.hasOwn(LEGACIES,f.legacy))&&integer(f.eden??0,0,4)&&
      (!f.alive||s.towns.some(t=>t.regionId===f.capital&&t.owner===id)&&s.bands.some(b=>b.factionId===id&&f.council===b.id))&&
      list(f.talks??[],faction)&&unique(f.talks??[])&&list(f.seen,region,REGION_IDS.length)&&unique(f.seen)&&list(f.wars,owner)&&f.laws.length===4&&list(f.laws,validSlot)&&
      Object.keys(f.charters).every(k=>NODES[k]&&owner(f.charters[k]))&&
      Object.values(f.relations).every(v=>integer(v,-1000,1000))&&
      numbers(f,['renown','unionDays','policyDay'])&&
      numbers(f.stats,['ideas','customs','crises','trades','victories','defeats','scavenges','migrations','mutinies','intercepts'])&&
      f.ideas.length>=baseIdeas.length&&f.ideas.length<=baseIdeas.length+2&&list(f.ideas,validIdea)&&
      unique(f.ideas.map(i=>i.id))&&
      (f.research===null||integer(f.research.daysLeft,1,10)&&f.ideas.some(i=>i.id===f.research.id&&i.unlocked&&!i.researched));
  }),'societies');
  expect(validAdvisors(s),'advisors');
  expect(['Drought','Clear','Rad-storm'].includes(s.weather.type)&&numbers(s.weather,['next','left'])&&
    s.dominion.id===(s.player==='shale'?'tex_bos':'shale')&&numbers(s.dominion,['day','next','attacks']),'world clock');
  expect(list(s.effects,e=>event(e.type)&&integer(e.due))&&list(s.history,h=>event(h.id)&&integer(h.day,1,365))&&
    list(s.log,e=>label(e.text)&&/^[a-z]+$/.test(e.kind)&&(!e.regionId||region(e.regionId)),75)&&
    list(s.battles,b=>region(b.regionId)&&integer(b.day,1,365),12),'reports');
  expect(s.crisis===null||!s.result&&event(s.crisis.id)&&eq(s.crisis,crisisFor(s,s.crisis.id)),'crisis');
  expect(s.result===null?s.factions[s.player].alive:
    (s.result.winner===null||faction(s.result.winner))&&s.result.day===s.day&&
    ['dominion','republic','year','mutiny','collapse'].includes(s.result.cause)&&
    list(s.result.ranking,p=>faction(p.id)&&integer(p.score),6),'verdict');
  return s;
}
