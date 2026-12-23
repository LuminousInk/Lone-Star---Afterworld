// The council seat represents a band. The three advisory posts are held by
// individual travelers. Old saves and players who never hire anyone acquire
// no extra fields, logs, costs, bonuses or random draws.
import {LEGENDS,OFFICES,RANKS,TERM,TASKS,knownLegend,contactReady,rank,appointed,progressOaths} from './legends.mjs';
import {U,clamp} from './constants.mjs';
import {bandById,capital,log,free} from './world.mjs';
import {pride} from './bands.mjs';

export const ROTATION=3;
export const LESSON=25;
export const amends=id=>LEGENDS[id].fee+6;
const officeIds=Object.keys(OFFICES);
const emptyPosts=()=>Object.fromEntries(officeIds.map(key=>[key,{id:'',opens:0}]));

export function advisorReason(s,c,owner=s.player){
  if(owner!==s.player)return 'Advisors serve the player’s government.';
  if(!knownLegend(c.advisor))return 'Unknown advisor.';
  const id=c.advisor,info=LEGENDS[id],r=s.advisors?.roster[id],slot=s.advisors?.posts[info.post];
  const f=s.factions[owner],stock=capital(s,owner)?.stock;
  if(!f?.alive||!stock||s.result)return 'No seat of government remains.';
  if(c.task==='hire'){
    if(r)return 'Already recruited.';
    if(!contactReady(s,id))return 'No contact yet. '+info.signal+' or wait until day '+info.radio+'.';
    if(c.terms==='paid')return stock.caps<U(info.fee)?'Needs '+info.fee+' caps in the capital.':'';
    if(c.terms!=='oath')return 'Choose a retainer or a promise.';
    if(s.day+TERM-1>365)return 'Fewer than '+TERM+' days remain. Offer a retainer instead.';
    if(info.contract==='research'&&f.ideas.every(i=>i.researched))return 'All research is complete.';
    return '';
  }
  if(!r)return 'Recruit this traveler first.';
  if(c.task==='settle'){
    if(r.terms!=='broken')return 'There is no broken promise to settle.';
    return stock.caps<U(amends(id))?'Needs '+amends(id)+' caps in the capital.':'';
  }
  if(r.terms==='broken')return 'Make amends before asking for help.';
  if(c.task==='teach'){
    if(!appointed(s,id))return 'Assign this advisor to a post first.';
    if(!rank(r))return 'Earn Veteran rank before teaching.';
    if(r.taught)return 'This advisor has already taught a band.';
    const b=bandById(s,c.bandId);
    if(!b||b.factionId!==owner)return 'Choose a band of your own.';
    if(!free(b)||b.regionId!==f.capital)return 'The band must be idle in the capital.';
    if(b.offers.length||b.pride>=1000)return 'Choose a Custom before another lesson.';
    return '';
  }
  if(c.task!=='appoint'&&c.task!=='relieve')return 'Unknown appointment order.';
  if(c.task==='appoint'&&slot.id===id)return 'Already in office.';
  if(c.task==='relieve'&&slot.id!==id)return 'This advisor is not in office.';
  if(slot.opens>s.day)return 'This post can change hands on day '+slot.opens+'.';
  return '';
}
export function advisorOrder(s,c){
  const id=c.advisor,info=LEGENDS[id],home=capital(s);
  s.advisors??={roster:{},posts:emptyPosts()};
  const {roster,posts}=s.advisors;
  const slot=posts[info.post];
  const report=message=>log(s,s.player,info.name+' '+message,'advisor',home.regionId);
  if(c.task==='hire'){
    const task=TASKS[info.contract],oath=c.terms==='oath';
    const due=oath?s.day+TERM-1:0;
    if(!oath)home.stock.caps-=U(info.fee);
    roster[id]={joined:s.day,terms:c.terms,due,days:0,taught:false,
      base:oath&&task.metric?task.metric(s.factions[s.player]):0,count:0};
    report(oath?'joined on a promise. '+task.label+' by day '+due+'.':'joined for '+info.fee+' caps.');
    return;
  }
  if(c.task==='settle'){
    home.stock.caps-=U(amends(id));roster[id].terms='settled';
    report('accepted restitution. You can offer a post again.');return;
  }
  if(c.task==='teach'){
    const b=bandById(s,c.bandId),old=b.pride;
    roster[id].taught=true;
    pride(s,b,LESSON,info.lesson);
    b.loyalty=clamp(b.loyalty+U(5),-450,450);
    report('taught '+b.name+'. Pride +'+(b.pride-old)/10+', loyalty +5.');return;
  }
  const outgoing=slot.id;
  slot.id=c.task==='appoint'?id:'';
  // A vacant post can be filled immediately. A newly seated advisor serves
  // at least three days. Dismissing them cannot bypass the rotation limit.
  slot.opens=slot.id?s.day+ROTATION:0;
  report(slot.id?'took the '+OFFICES[info.post]+' post'+(outgoing?' from '+LEGENDS[outgoing].name:'')+'.':
    'stepped down and remains available.');
}

export function advisorDay(s){
  if(!s.advisors)return;
  const {roster,posts}=s.advisors;
  const tiers=Object.fromEntries(Object.entries(roster).map(([id,r])=>[id,rank(r)]));
  for(const post of Object.values(posts))if(post.id)roster[post.id].days++;
  for(const [id,success] of progressOaths(s)){
    const r=roster[id],info=LEGENDS[id];
    r.terms=success?'kept':'broken';
    if(!success&&appointed(s,id))posts[info.post]={id:'',opens:0};
    log(s,s.player,info.name+(success?' · Promise kept. Seven days of service credit earned.':
      ' withdrew after a broken promise. Offer restitution in Advisors.'),success?'advisor':'danger');
  }
  for(const [id,r] of Object.entries(roster)){
    const level=rank(r);
    if(level!==tiers[id])log(s,s.player,LEGENDS[id].name+' reached '+RANKS[level]+'. '+(level===1?'A lesson is ready.':LEGENDS[id].perk+' improved.'),'advisor');
  }
}

// Enforce the full optional record. Even a save with a matching checksum
// cannot place an advisor in two posts or keep a broken contract active.
const integer=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h;
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const fields=(x,keys)=>object(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
export function validAdvisors(s){
  if(!Object.hasOwn(s,'advisors'))return true;
  const a=s.advisors;
  if(!fields(a,['roster','posts'])||!fields(a.posts,officeIds)||!object(a.roster))return false;
  const roster=Object.entries(a.roster);
  if(!roster.length)return false;
  const f=s.factions[s.player];
  for(const [id,r] of roster){
    if(!knownLegend(id)||!fields(r,['joined','terms','due','days','taught','base','count']))return false;
    if(!integer(r.joined,1,s.day)||!integer(r.days,0,s.day-r.joined+(s.result?1:0))||
       typeof r.taught!=='boolean'||r.taught&&!rank(r))return false;
    if(!['paid','oath','kept','broken','settled'].includes(r.terms))return false;
    const task=TASKS[LEGENDS[id].contract];
    if(r.terms==='paid'){
      if(r.due!==0||r.base!==0||r.count!==0)return false;
    }else{
      if(r.due!==r.joined+TERM-1||r.due>365||r.terms==='oath'&&r.due<s.day)return false;
      if(['broken','settled'].includes(r.terms)&&s.day<r.due)return false;
      if(!integer(r.base,0,task.metric?task.metric(f):0)||!integer(r.count,0,task.daily?task.need:0))return false;
      if(task.daily&&(r.count>Math.min(TERM,s.day-r.joined+(s.result?1:0))||(r.terms==='kept')!==(r.count===task.need)))return false;
      if(task.metric&&r.terms==='kept'&&task.metric(f)-r.base<task.need)return false;
    }
  }
  for(const key of officeIds){
    const slot=a.posts[key];
    if(!fields(slot,['id','opens'])||!integer(slot.opens,0,s.day+ROTATION))return false;
    if(slot.id===''){if(slot.opens!==0)return false;continue}
    if(!knownLegend(slot.id)||LEGENDS[slot.id].post!==key||!Object.hasOwn(a.roster,slot.id)||
       a.roster[slot.id].terms==='broken'||slot.opens<a.roster[slot.id].joined+ROTATION)return false;
  }
  return true;
}
