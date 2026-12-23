// A short, deterministic first week. All changes go through the same
// order validator and daily clock as a full campaign. No scripted rewards.
import {newGame} from '../sim/state.mjs';
import {bandsOf} from '../sim/world.mjs';
import {issue} from '../sim/commands.mjs';
import {tick} from '../sim/tick.mjs';
import {rank} from '../sim/legends.mjs';

export function firstWeek(){
  const state=newGame(2077,'eden'),[watch]=bandsOf(state);
  return {state,lesson:{step:'junction',initial:{...watch.needs},fuel:watch.gear.fuel,
    from:'junction',to:'brady',hint:false}};
}
export function hardestNeed(s,lesson){
  const [watch]=bandsOf(s),drop=k=>lesson.initial[k]-watch.needs[k];
  return Object.keys(lesson.initial).sort((a,b)=>drop(b)-drop(a))[0];
}
export function practice(s,l,action){
  const [watch,medics]=bandsOf(s);
  const unavailable={ok:false,reason:'Choose one of the current lesson actions.'};
  const go=(next,plan)=>{
    if(plan)Object.assign(l,plan);
    l.step=next;return {ok:true};
  };
  function submit(c,step,plan){
    const result=issue(s,c);
    return result.ok?go(step,plan):result;
  }
  const travel=(target,step)=>submit({type:'Move',bandId:watch.id,targetRegionId:target},step);
  const advisor=(task,step,options)=>submit({type:'Advisor',advisor:'scout',task,...options},step);
  const advance=next=>tick(s)?go(next):unavailable;
  switch(l.step){
    case 'junction':if(action==='send')return travel('brady','enroute');break;
    case 'enroute':if(action==='day')return advance('arrive');break;
    case 'arrive':if(action==='day')return advance('needs');break;
    case 'needs':
      if(['nutrition','shelter','hydration'].includes(action)){
        if(action===hardestNeed(s,l))return go('contact');
        l.hint=true;return {ok:true};
      }
      break;
    case 'contact':
      if(['oath','paid'].includes(action))return advisor('hire','seat',{terms:action});
      break;
    case 'seat':if(action==='appoint')return advisor('appoint','next',{});
      break;
    case 'next':
      if(action==='send'){
        const result=travel('ballinger','crossing');
        if(result.ok){l.from='brady';l.to='ballinger'}
        return result;
      }
      break;
    case 'crossing':if(action==='day')return advance('river');break;
    case 'river':if(action==='day')return advance('idea');break;
    case 'idea':if(action==='research')return submit({type:'Research',idea:'irrigation'},'credit');break;
    case 'credit':
      if(action==='day'&&tick(s))return go(rank(s.advisors.roster.scout)?'lesson':'council');
      break;
    case 'lesson':if(action==='teach')return advisor('teach','council',{bandId:medics.id});break;
    case 'council':
      if(action==='day'&&tick(s))return go('crisis');
      break;
    case 'crisis':
      if(action==='records'||action==='farms'){
        const choice=action==='records'?0:1;
        return submit({type:'CrisisChoice',choice},'finish',{choice});
      }
      break;
  }
  return unavailable;
}
