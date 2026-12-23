// Optional coaching for an actual campaign. Nothing here issues an order,
// ticks the clock, mutates the simulation or goes into a portable save.
import {firstSurvey} from './first-orders.mjs';
import {bandById,bandsOf,free,unity} from '../sim/world.mjs';
import {sites} from '../sim/canon_texas.mjs';
import {NEEDS,fmt} from '../sim/constants.mjs';
import {needWeights} from '../sim/bands.mjs';
import {teachingNeed} from './need-priority.mjs';
import {showdown} from './endgame.mjs';

const topics=['survey','travel','band','equipment','ideas','goals','done'];
const label=n=>n[0].toUpperCase()+n.slice(1);
export const activeSurvey=g=>g?.page==='survey';
export const teaching=lesson=>lesson?.step==='junction'||lesson?.step==='next';

function follow(g,b){
  g.band=b.id;
  g.target=b.order.targetRegionId;
  g.page='travel';
  g.before={...b.needs};
  g.start=b.pride;
}
export function guideStart(s,id,practiced=false){
  if(s.result)return null;
  const list=bandsOf(s);
  const b=list.find(t=>t.id===id)||list[0];
  if(!b)return null;
  const g={page:'band',band:b.id,target:''};
  if(practiced)return g;
  if(b.order.type==='Move'){
    follow(g,b);return g;
  }
  const target=free(b)&&firstSurvey(s,b);
  if(target){g.target=target;g.page='survey'}
  return g;
}
export function guideOrder(s,g,c){
  if(!activeSurvey(g))return;
  const b=bandById(s,c.bandId);
  if(!b||b.factionId!==s.player)return;
  if(c.type==='Move'&&b.order.type==='Move')follow(g,b);
  else if(g.band===b.id&&!free(b))g.page='band';
}
export function guideTick(s,g){
  if(!g||s.result)return null;
  const b=bandById(s,g.band);
  if(!b||b.factionId!==s.player)return guideStart(s);
  if(activeSurvey(g))return guideStart(s,b.id);
  if(g.page==='travel'&&b.order.type!=='Move'){
    g.page='band';
    if(b.regionId===g.target){
      const k=NEEDS.reduce((key,n)=>b.needs[n]-g.before[n]<b.needs[key]-g.before[key]?n:key);
      const change=b.pride-g.start;
      const need=b.needs[k]<g.before[k]?label(k)+' fell '+fmt(g.before[k]-b.needs[k])+'. ':'';
      g.after=need+(change>0?'You gained '+fmt(change)+' Pride. ':'');
      g.arrival=g.target;
    }
  }
  return g;
}
// A detour into settings, a decision, a different menu, or a disabled
// control should never count as completing a lesson.
export function guideVisited(g,panel){
  if(g&&g.page===panel&&['band','equipment','ideas','goals'].includes(panel)){
    g.page=topics[topics.indexOf(panel)+1];
  }
}
export function guideTip(s,g){
  if(!g||s.result)return;
  const b=bandById(s,g.band);
  if(!b||b.factionId!==s.player)return;
  const entry=(title,body,caption,icon,action=g.page)=>({
    title,body,caption,icon,action,number:topics.indexOf(g.page)+1,count:topics.length-1
  });
  switch(g.page){
    case 'survey':return entry('Scout the fog',
      'The star is your home. Pick '+sites(g.target)+' on the map or use the button below. Check your supplies, then press Explore.',
      'Find '+sites(g.target),'pin');
    case 'travel':{
      const left=b.order.daysLeft;
      return entry('On the road to '+sites(g.target),
        (left===1?'One day':left+' days')+' to '+(b.order.route.length>1?sites(b.order.route[0]):'arrival')+
        '. Press Next day to move one day or Play to run the clock. The guide pauses at your destination.',
        g.focused?'Next day':'Follow band',g.focused?'skip':'target');
    }
    case 'band':{
      const k=teachingNeed(b,needWeights(s,b));
      return entry(g.arrival?'Arrival at '+sites(g.arrival):'Meet your survivors',
        (g.after||'')+'Seven needs shape motivation. Select '+label(k)+' to see what affects it. At 100 Pride, choose a Custom.',
        'Inspect band','three-friends');
    }
    case 'equipment':return entry('Count what you carry',
      'Your band has '+b.gear.ammo+' ammo and '+b.gear.fuel+' fuel. Guns use ammo. Bikes burn fuel. Stock stays here. The Band column travels with you.',
      'Check equipment','rifle');
    case 'ideas':{
      const f=s.factions[s.player];
      const i=f.ideas.find(x=>x.unlocked&&!x.researched);
      return entry('Explore to learn',
        (i?'You discovered '+i.name+'. Check its cost and benefit.':'Research appears as you discover sites and tackle shortages.')+
        ' Only start a project if you can spare the supplies.',
        'See Ideas','light-bulb');
    }
    case 'goals':{
      const war=showdown(s),held=unity(s).nodes.length;
      return entry(war.mandate,
        'You hold '+held+' of 5 trade nodes. Hold or charter 3. Keep average motivation at 60 or more for 30 straight days without paying '+war.payment+'.',
        'View goals','star');
    }
    case 'done':return entry('You have command',
      'Send another band out or keep one home to help the town. Open Manage for laws, advisors and convoys. Replay this guide in the Field manual.',
      'Finish tutorial','check');
  }
}
