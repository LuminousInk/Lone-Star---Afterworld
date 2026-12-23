import {bonus} from '../sim/legends.mjs';
import {NEEDS,fmt,knows} from '../sim/constants.mjs';
import {REGIONS,sites} from '../sim/canon_texas.mjs';
import {assetsAt,townAt,free} from '../sim/world.mjs';
import {hasRoof} from '../sim/field.mjs';
import {demand,socialTargets,mood,reportedRaid,revoltChance,needWeights,motivationTerms,luxury} from '../sim/bands.mjs';
import {icon} from './icons.mjs';
import {shell,focusBand,line} from './panel-parts.mjs';
import {chosen,title,esc,bname,btn,command,meter,sub,choice} from './common.mjs';

const signed=n=>(n>0?'+':'')+fmt(n);
const tone=n=>n>0?'good':n<0?'bad':'';
const delta=n=>'<strong class="'+tone(n)+'">'+signed(n)+'</strong>';
const symbols={nutrition:'wheat',hydration:'water-drop',shelter:'barracks-tent',medicine:'hospital-cross',
  security:'military-fort',trust:'scales',standing:'star'};

export function explainNeed(s,b,k){
  const f=s.factions[b.factionId],loc=b.regionId,t=townAt(s,loc),a=s.regions[loc];
  const home=t?.owner===f.id,atHome=home&&!b.order.route,duty=free(b),local=atHome?assetsAt(s,loc,b.factionId):a.cache;
  const social=socialTargets(f,b,atHome?t:null,s),storm=s.weather.type==='Rad-storm';
  const card={facts:[],actions:[],reason:'',advice:''};
  const fact=(name,n)=>card.facts.push([name,n]);
  const jump=(page,name,glyph)=>card.actions.push(btn('advice:'+page,name,glyph,'tiny'));
  const act=(type,name,glyph)=>card.actions.push(command(s,{type,bandId:b.id},name,glyph,'tiny'));
  if(k==='nutrition'||k==='hydration'){
    const water=k==='hydration',item=water?'water':'rations',drinking=water&&REGIONS[loc].river&&!atHome;
    const thirsty=s.weather.type==='Drought';
    fact('Daily need before foraging',fmt(demand(f,b)[item]));
    fact('In the band’s pack',fmt(b.pack[item]));
    fact((atHome?'Stores':'Cache')+' at '+sites(loc),fmt(local[item]));
    card.reason=water?(thirsty?'Drought doubles the importance of water.':'Water carries twice the weight of standing.'):
      b.hunger?'A missed meal or water shortage makes food urgent.':'A steady food supply supports health and survival.';
    card.advice=drinking?'The '+REGIONS[loc].river+' supplies the band’s water here. Refill the pack before leaving.':
      atHome?'The band draws from local stores first. A full pack holds 21 units of each supply.':
        'The band forages, then uses the local cache and its pack. A convoy can leave supplies at a surveyed stop.';
    if(duty)act('Supply','Refill packs','truck');
    jump('convoy','Logistics','truck');
  }else if(k==='shelter'){
    const roof=hasRoof(a)&&!b.order.route&&(!t||home);
    fact('Shelter',atHome?(t.buildings.includes('walls')?'Walls':'Settlement'):roof?a.vault==='refuge'?'Storm refuge':'Restored site':'Exposed');
    fact('Weather',s.weather.type);
    if(!atHome&&bonus(s,'flint',f.id))fact('Cold camps','+'+bonus(s,'flint',f.id));
    fact('Rad-Scrubber Clinics',knows(f,'clinics')?'Active':'Unavailable');
    card.reason=storm?'A rad-storm makes shelter five times as important.':'Settlements and working field sites protect people from storms.';
    card.advice=atHome?'Walls improve shelter and help defend the settlement.':roof?'Stay here during a storm to reduce injuries. A moving band remains exposed.':'A restored site or a drained vault shelters the band while it rests there.';
    jump('workshop','Workshop','factory');jump('route','Plan route','map');
  }else if(k==='security'){
    const raid=reportedRaid(s,b),danger=s.dominion.active&&!s.dominion.tribute;
    fact('Raid report',raid?sites(raid):'None nearby');
    fact('Ammo crates',b.gear.ammo);
    fact('Fortified walls',atHome&&t.buildings.includes('walls')?'Present':'None here');
    card.reason=raid?'Recent fighting '+(raid===loc?'here':'on a neighboring surveyed road')+' doubles the weight of security.':
      b.inCombat?'The band is recovering from a fight.':danger?'The ultimatum has put the band on alert.':'Armed guards help the band feel safe.';
    card.advice='Carry ammunition and take shelter behind walls. News of attacks can travel one surveyed road. Several threats still count as one alert.';
    jump('equipment','Check arms','rifle');jump('workshop','Workshop','factory');
  }else if(k==='medicine'){
    fact('Health',fmt(b.health)+' / 100');
    fact('Carried Med-Stims',b.gear.medStims);
    fact(atHome?'In stores':'In the cache',local.medStims);
    card.reason=b.health<600?'Below 60 health, medicine counts four times as much.':'Treatment and stocked medical supplies sustain the band.';
    card.advice='Every third day, below 74 health, the band can use one carried Med-Stim. Two consecutive days short of food or water stop treatment.';
    jump('equipment','Take supplies','hospital-cross');jump('ideas','Review Ideas','light-bulb');
  }else{
    const trust=k==='trust',seat=f.council===b.id;
    fact('Current policy target',fmt(social[k]));
    fact('Council seat',seat?'Held':'No seat');
    fact(trust?'Loyalty':'Privilege',signed(trust?b.loyalty:b.privilege));
    card.reason=trust?(b.isDominated?'Coercion lowers trust and doubles its weight.':'Laws that respect both core norms earn the band’s trust.'):
      'Representation and control of a settlement give this band more standing.';
    card.advice=trust?'A kept promise earns trust. A broken one costs trust and increases resentment.':
      'This band values '+luxury(b).name+'. A gift also lowers resentment by up to 13 points.';
    if(trust){
      if(b.isDominated)act('Coerce','Release','flag');
      else jump('council','Talk to leader','three-friends');
      jump('laws','Review laws','scales');
    }else{
      if(!seat)act('Seat','Grant seat','scales');
      act('Gift','Gift · 10 caps','bottle-cap');
    }
  }
  return card;
}
export function condition(s,u){
  const b=chosen(s,u),w=needWeights(s,b),m=motivationTerms(b,w);
  const key=NEEDS.includes(u.tab)?u.tab:'trust';
  const note=explainNeed(s,b,key);
  const risk=revoltChance(b.resentment);
  return shell('Band motivation',esc(bname(b))+' · Day '+s.day,'heart-beats',`
    <div class="needs-balance">
      <section class="needs-breakdown">
        <div class="mood-label"><span>${b.isDominated?'Dominated':'Standard'} · ${mood(b)}</span><strong>${fmt(b.motivation)} / 100</strong></div>
        ${meter(b.motivation,b.isDominated?'red segmented':'segmented')}
        ${sub('Seven needs','<small>Score &nbsp; Weight</small>')}
        ${NEEDS.map(k=>'<button class="need-pick" data-tab="'+k+'" aria-pressed="'+(key===k)+'">'+icon(symbols[k])+
          '<span>'+title(k)+'</span>'+meter(b.needs[k],b.needs[k]<450?'red':'green')+'<b>'+fmt(b.needs[k])+'</b><small>×'+w[k]+'</small></button>').join('')}
        <div class="terms"><span>Weighted average</span><b>${fmt(m.mean)}</b></div>
      </section>
      <section class="need-detail">
        <div class="pressure-name">${icon(symbols[key])}<h3>${title(key)}</h3>
          ${choice('tab',NEEDS.map(k=>[k,title(k)+' · '+fmt(b.needs[k])]),key,'Need and current score')}
          <small>Weight ${w[key]} of ${m.total}</small></div>
        <p>${esc(note.reason)}</p>
        <div>${note.facts.map(([label,val])=>line(esc(label),esc(val))).join('')}</div>
        <p>${esc(note.advice)}</p>
        <div class="button-row">${note.actions.join('')}</div>
        ${sub('Resentment','<small class="'+(risk?'bad':'')+'">'+fmt(b.resentment)+' / 100</small>')}
        ${meter(b.resentment,risk?'red':'amber')}
        <p class="risk-note">At 70 resentment, mutiny has a 7% daily chance. At 100, the band leaves.</p>
      </section>
    </div>
    <div class="outlook-math">${[['Needs',fmt(m.mean)],['Health',delta(m.health)],['Trust',delta(m.trust)],
      ['Loyalty',delta(m.loyalty)],['Target',fmt(m.target)],['Daily shift',delta(m.step)]].map(([name,value])=>'<div><small>'+name+'</small><b>'+value+'</b></div>').join('')}</div>
    <div class="bottom-row"><small>Motivation moves up to 3 points a day. The target updates when conditions change.</small>
    ${btn('close','Back','back')}</div>`,'big condition-panel',focusBand(s,u));
}
