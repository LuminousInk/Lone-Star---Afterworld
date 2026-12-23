// A moment is a route through a campaign. Each starting position is
// rebuilt from public orders instead of embedding editable state dumps.
import {newGame} from './state.mjs';
import {issue} from './commands.mjs';
import {tick} from './tick.mjs';
import {playBot} from './ai.mjs';
import {bandsOf} from './world.mjs';

const at=(id,origin,day,seed=2077)=>({id,origin,day,seed});
export const MOMENTS=[
  at('waco','tex_bos',7),at('ambush','lon_star',7),at('crusher','austin',7),
  at('signal','alamo',10),at('houston','tex_bos',16),at('eden','eden',38),
  at('calix','tex_bos',143,2082),at('shale','shale',96,2106),
  at('needs','tex_bos',21,2081),at('vault','shale',3)
];
export const momentById=id=>MOMENTS.find(m=>m.id===id);

export function playMoment(id){
  const entry=momentById(id);
  if(!entry)throw Error('Unknown campaign moment.');
  const {origin,day,seed}=entry,s=newGame(seed,origin);
  const [a,b]=bandsOf(s);
  const send=(type,params={})=>{
    const result=issue(s,{type,...params});
    if(!result.ok)throw Error(id+' · day '+s.day+' · '+result.reason);
  };
  const until=d=>{
    while(s.day<d)if(!tick(s))throw Error(id+' paused on day '+s.day);
    if(s.day!==d)throw Error(id+' passed day '+d);
  };
  const trip=(crew,targetRegionId,type='Move')=>send(type,{bandId:crew.id,targetRegionId});
  const council=choice=>send('CrisisChoice',{choice});
  const custom=crew=>send('Custom',{bandId:crew.id,custom:crew.offers[0]});
  const study=idea=>send('Research',{idea});
  const ship=(targetRegionId,options={})=>send('Convoy',{
    bandId:b.id,targetRegionId,item:'water',amount:10,purchase:null,...options
  });
  if(id==='calix'||id==='shale'){
    while(s.day<day){playBot(s);until(s.day+1)}
  }else if(id==='vault'){
    trip(a,'bigbend');
  }else if(id==='signal'){
    for(const target of ['sam','houston','space','space']){
      if(s.crisis)council(0);
      trip(a,target,a.regionId===target?'Scavenge':'Move');
      while(a.order.type!=='Idle')until(s.day+1);
    }
  }else if(id==='eden'){
    send('Build',{item:'cistern',regionId:'junction'});
    trip(a,'austin');until(2);trip(b,'stockton');until(3);
    council(0);trip(a,'austin','Parley');trip(a,'junction');until(4);
    custom(a);trip(b,'odessa');until(6);council(0);custom(b);trip(b,'junction');
    for(const d of [7,19,21]){until(d);council(0)}
    until(29);custom(a);until(33);study('rationing');until(35);study('clinics');
  }else if(origin==='tex_bos'){
    send('Equip',{bandId:a.id,item:'powerArmor',amount:1});
    send('Build',{regionId:'dallas',item:'farm'});
    trip(a,'waco');until(3);study('irrigation');trip(a,'waco','Scavenge');
    // The Dallas patrol keeps the original Waco cache for the next crew.
    // Use the same checkbox setting as the convoy in the portable saves.
    until(6);ship('waco',{leaveCache:true});until(7);council(1);trip(a,'hood');
    if(day>7){
      until(9);custom(a);trip(a,'hood','Scavenge');until(12);council(1);
      trip(a,'austin');until(14);council(1);custom(a);trip(a,'austin','Parley');
      study('convoys');send('Law',{slot:1,choice:1});ship('austin');trip(a,'houston');
    }
    if(day>16){
      until(16);trip(a,'houston','Attack');until(17);custom(a);trip(a,'austin');
      until(20);custom(b);until(21);council(0);
    }
  }
  until(day);
  if(s.result)throw Error('Campaign ended before the requested decision.');
  return s;
}
