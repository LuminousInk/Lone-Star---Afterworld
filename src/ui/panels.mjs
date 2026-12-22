import {ARCHIVE} from '../sim/archive.mjs';
import {icon,crest} from './icons.mjs';
import {ORIGINS,FACTIONS,REGIONS,REGION_IDS,NODES,MINORS,HOSTILES,sites,factionName} from '../sim/canon_texas.mjs';
import {inventory,CUSTOMS,LAW_DEFS,GEAR,BUILDINGS,GEAR_KEYS,STOCK,RES,NEEDS,U,level,law,knows,fmt,div,makeSlot} from '../sim/constants.mjs';
import {capital,explored,free,frontier,townAt,townsOf,bandsOf,assetsAt,pathTo,unity,leaders} from '../sim/world.mjs';
import {luxury,needWeights,mood,legalOpinion,demand} from '../sim/bands.mjs';
import {production,forecast,price,ambushRisk,marketQuote} from '../sim/economy.mjs';
import {power,defenses} from '../sim/combat.mjs';
import {TRIGGERS} from '../sim/ideas.mjs';
import {explain,charterCost} from '../sim/commands.mjs';
import {legTime} from '../sim/orders.mjs';
import {read} from './storage.mjs';
import {esc,pad,title,pct,pips,sub,command,meter,status,mini,art,portrait,btn,iconBtn,hint,chosen,currentTown,resLabel,value,resIcon,signed,choice,switchBand,bname,countLabel} from './common.mjs';

function shell(name,eyebrow,glyph,body,cls='',right='',noClose=false){
  return `<section class="panel ${cls}" role="dialog" aria-modal="true" aria-label="${esc(name)}">
    <header class="panel-head">
      ${icon(glyph,'panel-icon')}<div><span class="kicker">${eyebrow}</span><h2>${name}</h2></div>
      <div class="panel-tools">${right}${!noClose?iconBtn('close','close','Close · Esc'):''}</div>
    </header>
    <div class="panel-body">${body}</div></section>`;
}
const tabs=(list,current,field='tab')=>'<div class="tabs">'+list.map(([id,name])=>'<button data-'+field+'="'+id+'" aria-pressed="'+(id===current)+'">'+esc(name)+'</button>').join('')+'</div>';
const line=(key,val)=>'<div class="info-line"><span>'+key+'</span><b>'+val+'</b></div>';
const numberBar=(name,v,cls='')=>'<div class="number-bar"><span>'+name+'</span><b>'+pct(v)+'</b>'+meter(v,cls)+'</div>';
const cargoList=(data,keys=RES)=>'<div class="resources-mini">'+keys.map(k=>mini(k,value(data[k],k))).join('')+'</div>';
const focusBand=(s,u)=>switchBand(s,u)+iconBtn('focusBand','target','Find this band on the map');
const townSwitch=(s,u)=>choice('town',townsOf(s).map(t=>[t.regionId,sites(t.regionId)]),u.town,'Settlement');
const introImg={tex_bos:0,lon_star:2,alamo:1,austin:0,shale:5};
function briefing(s,u){
  const o=ORIGINS[s.player],b=chosen(s,u);
  const location=sites(o.home),to={tex_bos:'Waco',alamo:'Fort Sam Houston',lon_star:'Dyess',austin:'Killeen',shale:'Junction'}[s.player];
  return shell('A foothold in '+location,'Day 001 &nbsp; / &nbsp; '+o.leader,'flag',`
    ${art(introImg[s.player],'panorama')}
    <div class="story-copy">
      <p>${o.briefing}</p>
      ${sub('First orders')}
      <div class="lesson"><b>01</b><span>Select <strong>${esc(bname(b))}</strong>, then pick <strong>${to}</strong> on the map and choose Explore.</span></div>
      <div class="lesson"><b>02</b><span>Press <kbd>Space</kbd> to run time or use Next day. Your band will report when it arrives.</span></div>
      <div class="lesson"><b>03</b><span>Scavenge for gear. Each discovery can open an Idea, and at 100 Pride your band chooses a Custom.</span></div>
      <div class="button-row">${btn('dismiss','Take command','arrow','primary')}${btn('help','Field manual','book-cover')}</div>
    </div>`,'story briefing','',true);
}
function inspect(s,u){
  const b=chosen(s,u),f=s.factions[s.player],w=needWeights(s,b),d=demand(f,b);
  const name=b.name,gift=luxury(b),notes={
    nutrition:'Needs '+fmt(d.rations)+' rations each day before foraging.',
    hydration:'Needs '+fmt(d.water)+' water each day. Rivers supply water in the field.',
    shelter:'Rest in a settlement or build fortified walls.',
    trust:'Council representation, laws and memories shape trust.',
    standing:'Raise standing with a council seat, luxuries and local control.',
    security:'Ammunition and walls help. Raids and war make protection urgent.',
    medicine:'Carry Med-Stims and research clinics.'
  };
  const identity=`<div class="identity-row">
      ${portrait(b,'large')}<div><h3>${esc(name)}</h3><p>${esc(b.prominentLeader.name)} <span class="accent">· ${b.prominentLeader.trait}</span></p>
      <div class="resources-mini">${mini('people',b.pop,'Survivors')}${mini('scrapRifles',power(s,b),'Combat strength')}<span class="mini">${icon('pin')}${sites(b.regionId)}</span></div>
      <small>${esc(status(b))}</small></div>
    </div>
    ${sub('Core norms')}<div class="tags">${b.coreNorms.map(n=>'<span>'+esc(n)+'</span>').join('')}</div>
    <div class="key-meters">${numberBar('Health',b.health,'green')}${numberBar('Pride',b.pride,'amber')}</div>
    <div class="mood-label"><span>${b.isDominated?'Dominated':'Standard'} motivation</span><strong>${mood(b)} · ${pct(b.motivation)}</strong></div>
    ${meter(b.motivation,b.isDominated?'red segmented':'segmented')}
    ${sub('Memories & traumas')}<div class="tags memories">${b.traumas.map(t=>'<span>'+esc(t)+'</span>').join('')||'<small>No lasting memories yet.</small>'}</div>`;
  const needs=`<div class="needs">${sub('Seven needs','<small>Weight</small>')}
    ${NEEDS.map(k=>`<div class="need" ${hint(notes[k])}><span>${title(k)}</span>${meter(b.needs[k],b.needs[k]<450?'red':'green')}<b>${pct(b.needs[k])}</b><small class="${w[k]>=4?'bad':''}">×${w[k]}</small></div>`).join('')}
    ${sub('Tribe policy',b.resentment?'<small class="bad">Mutiny · '+pct(b.resentment)+'%</small>':'<small>Stable</small>')}
    <div class="button-row dense">
      ${command(s,{type:'Seat',bandId:b.id},f.council===b.id?'Seated':'Seat','scales','','Grant the council seat to improve standing.')}
      ${command(s,{type:'Gift',bandId:b.id},'Gift · 10','bottle-cap','','Spend 10 caps on '+gift.name+'. Standing target +'+pct(gift.standing)+' · Loyalty +'+pct(gift.loyalty)+'. Lowers resentment.')}
      ${command(s,{type:'Coerce',bandId:b.id},b.isDominated?'Release':'Coerce','flag',b.isDominated?'primary':'danger','Force obedience at the cost of trust. Prolonged coercion risks armed mutiny.')}
    </div></div>`;
  const customs=b.offers.length?`<div class="custom-choices">${b.offers.map(id=>command(s,{type:'Custom',bandId:b.id,custom:id},CUSTOMS[id].name+' '+pips(level(b,id)+1),'star','','Per level · '+CUSTOMS[id].effect)).join('')}</div>`:
    '<div class="tags customs">'+(b.customs.length?b.customs.map(c=>'<span '+hint(CUSTOMS[c.id].effect+' per level')+'>'+CUSTOMS[c.id].name+' '+pips(c.level)+'</span>').join(''):'<small>Earn 100 Pride by exploring, salvaging, trading or defending a crossing.</small>')+'</div>';
  return shell('Band inspector','Survivor bands &nbsp; / &nbsp; '+sites(b.regionId),'three-friends',
    `<div class="inspector split"><div>${identity}</div>${needs}</div>
    <div class="custom-wrap">${sub(b.offers.length?'Choose a Custom · 100 Pride':'Customs',btn('equipment','Equipment','rifle','link'))}${customs}</div>`,
    'big inspect-panel',focusBand(s,u));
}
function equipment(s,u){
  const b=chosen(s,u),stock=assetsAt(s,b.regionId,s.player),t=townAt(s,b.regionId);
  const swap=(k,amount)=>command(s,{type:'Equip',bandId:b.id,item:k,amount},(amount>0?'+':'−')+Math.abs(amount),'','tiny','Transfer '+Math.abs(amount)+' '+GEAR[k].name+(amount>0?' to band':' to stores'));
  return shell('Equipment ledger','Physical inventory &nbsp; / &nbsp; '+sites(b.regionId),'rifle',`
  <div class="info-strip"><span>${icon('rifle')} Strength <b>${power(s,b)}</b></span><span>${icon('flag')} ${esc(bname(b))}</span><span>${icon('pin')}${t?.owner===s.player?'Settlement stores':'Field cache'}</span></div>
  <div class="gear-table">
   <div class="gear-row head"><span>Equipment</span><span>Stock</span><span>Band</span><span>Transfer to band</span><span>Use</span></div>
   ${GEAR_KEYS.map(k=>`<div class="gear-row">
    <strong>${icon(GEAR[k].icon)}${GEAR[k].name}</strong><b>${stock[k]}</b><b class="${b.gear[k]?'accent':'bad'}">${b.gear[k]}</b>
    <div>${swap(k,-5)}${swap(k,-1)}${swap(k,1)}${swap(k,5)}</div><small>${GEAR[k].detail}</small></div>`).join('')}
  </div>
  <div class="bottom-row"><div>${sub('Field pack')}${cargoList(b.pack,['rations','water'])}</div>
    ${command(s,{type:'Supply',bandId:b.id},'Refill pack','wheat','','Draw up to 21 water and 21 rations from local stores.')}
    ${btn('workshop','Workshop','factory')}${btn('convoy','Trade convoy','truck','primary')}
  </div>`,'big',focusBand(s,u));
}
function workshop(s,u){
  const t=townAt(s,u.town)?.owner===s.player?townAt(s,u.town):capital(s);
  const crafting=u.tab!=='build',plans=crafting?GEAR:BUILDINGS,{gain,use}=forecast(s,t);
  return shell('Settlement workshop','Production &nbsp; / &nbsp; '+sites(t.regionId),'factory',`
    <div class="stock-line">${RES.map(k=>`<div ${hint('Produces '+fmt(gain[k])+' · uses '+fmt(use[k])+' daily before field packs.')}>${icon(resIcon[k])}${title(k)} <b>${fmt(t.stock[k])}</b><small class="${gain[k]<use[k]?'bad':'good'}">${signed(fmt(gain[k]-use[k]))}</small></div>`).join('')}</div>
    <div class="bottom-row">${tabs([['craft','Manufacture'],['build','Structures']],crafting?'craft':'build')}
    <span class="muted">${t.queue?(GEAR[t.queue.item]||BUILDINGS[t.queue.item]).name+' · '+t.queue.daysLeft+'d remaining':'Workshop available'}</span></div>
    <div class="plan-list">${Object.entries(plans).map(([k,p])=>{
      const cmd={type:crafting?'Manufacture':'Build',regionId:t.regionId,item:k},reason=explain(s,cmd);
      const days=Math.max(1,p.days-(t.buildings.includes('workshop')?1:0));
      return `<div class="plan"><strong>${icon(p.icon||'military-fort')}${crafting?p.amount+' × ':''}${p.name}</strong><small>${reason.startsWith('Research')?reason:p.detail}</small>
      ${mini('scrap',p.scrap)}<span>${days}d</span>
      ${command(s,cmd,t.buildings.includes(k)?'Built':crafting?'Make':'Build','','tiny')}</div>`;
    }).join('')}</div>
    <div class="bottom-row"><span class="muted">One project per settlement. Scrap comes from local stores.</span>${btn('equipment','Equipment ledger','rifle','link')}</div>`,'big workshop',townSwitch(s,u));
}
function ideas(s,u){
  const f=s.factions[s.player],store=capital(s).stock;
  const available=f.ideas.filter(i=>i.unlocked);
  const item=available.find(i=>i.id===u.idea)||available.find(i=>!i.researched)||available[0];
  function node(i){
    const active=f.research?.id===i.id;
    return `<button class="idea-node ${i===item?'selected':''} ${i.researched?'done':''}" data-idea="${i.id}">
      ${icon(i.researched?'check':active?'time':'light-bulb')}<span>${i.name}<small>${i.researched?'Researched':active?f.research.daysLeft+'d left':i.category}</small></span>
    </button>`;
  }
  return shell('Dynamic ideas','Field research &nbsp; / &nbsp; '+available.length+' discoveries','light-bulb',`
    <div class="idea-grid">
      <div class="tree">
      ${Object.entries(TRIGGERS).map(([type,label],index)=>{
        const branch=available.filter(n=>n.triggerType===type);
        return `<div class="branch ${branch.length?'lit':''}">
          <div class="branch-root">${icon(['water-drop','truck','military-fort','radioactive','rifle'][index])}<small>${['Rivers','Contact','Ruins','Weather','Combat'][index]}</small></div>
          <div class="branch-nodes">${branch.length?branch.map(node).join('<i>'+(branch[1]?.parent?'→':type==='mutants'?'or':'·')+'</i>'):'<span class="hint-path">'+icon('lock')+label+'</span>'}</div>
        </div>`
      }).join('')}
      </div>
      <div class="research-detail">${art(item?.triggerType==='military'?3:item?.triggerType==='weather'?4:0,'small-art')}
       <div class="detail-copy">${item?`
         <span class="kicker">${item.category} · Day ${item.day}</span>
         <h3>${item.name}</h3><p>${item.effects}</p>
         <small>Found at ${esc(item.source)}</small>
         ${sub('Research cost')}
         <div class="resources-mini">${mini('scrap',fmt(item.cost.scrap))}${mini('caps',fmt(item.cost.caps))}<span class="mini">${icon('time')}${item.cost.days}d</span></div>
         ${command(s,{type:'Research',idea:item.id},item.researched?'Researched':f.research?.id===item.id?'In progress':'Start research','light-bulb','primary full')}
         <small>${esc(explain(s,{type:'Research',idea:item.id})||'Paid from '+sites(f.capital)+' stores.')}</small>`:
          '<h3>Bring back a field report</h3><p>Ideas grow out of your journeys. Send a band to a major river or a trade partner to uncover your first project.</p>'+btn('route','Plan a journey','map','primary full')}
       </div>
      </div>
    </div>
    <div class="bottom-row"><span class="muted">${f.research?'In progress · '+f.ideas.find(i=>i.id===f.research.id).name+' · '+f.research.daysLeft+'d':'No active project'}</span>${cargoList(store,['scrap','caps'])}</div>`,'big ideas-panel');
}
function laws(s,u){
  const f=s.factions[s.player],bands=bandsOf(s);
  return shell('Society laws','Council &nbsp; / &nbsp; 4 law slots','scales',`
    <p class="panel-intro">Your bands judge each law by both Core Norms. Hover over a proposal to preview its effect on trust.</p>
    <div class="laws">${LAW_DEFS.map(([id,name,options],slot)=>`
      <div class="law-row">
        <h4>${icon(['wheat','scales','three-friends','gear-hammer'][slot])}${name}</h4>
        ${options.map(([key,label,detail],index)=>{
          const active=law(f,key);
          const change=bands.map(b=>bname(b)+' · '+signed(fmt(legalOpinion(b,[makeSlot(slot,index)])[0]-legalOpinion(b,[f.laws[slot]])[0]))+' trust').join('\n');
          return command(s,{type:'Law',slot,choice:index},'<span><strong>'+label+(active?icon('check'):'')+'</strong><small>'+detail+'</small></span>','','proposal'+(active?' current':''),change);
        }).join('')}
      </div>`).join('')}</div>
    <div class="bottom-row"><small>${s.day<f.policyDay?'Next vote on day '+f.policyDay:'Council ready · One change every 5 days'}</small>${btn('band','Review band needs','three-friends','link')}</div>`,'big laws-panel');
}
export function destinations(s,u,explore=false){
  const f=s.factions[s.player],b=chosen(s,u);
  return REGION_IDS.filter(k=>k!==b.regionId&&(explored(f,k)||explore&&frontier(f,k))).map(k=>{
    const path=pathTo(b.regionId,k,f);
    return {id:k,path,label:(explored(f,k)?'':'? ')+sites(k)+(explored(f,k)&&REGIONS[k].node?' · Trade':'')};
  }).filter(x=>x.path).sort((a,b)=>a.path.length-b.path.length);
}
function journey(s,u,explore=false){
  const b=chosen(s,u),f=s.factions[s.player],origin=b.regionId,t=townAt(s,origin);
  const choices=destinations(s,u,explore),dest=choices.find(x=>x.id===u.dest)||choices[0];
  const destination=dest?.id,to=townAt(s,destination),market=!!to&&to.owner!==s.player&&NODES[destination];
  const migrate=!explore&&u.tab==='migrate',cargo=u.cargo||'water';
  const type=explore?'Move':migrate?'Migrate':'Convoy';
  const options=choices.map(x=>[x.id,x.label]);
  const name=explore?'Choose destination':'Convoys & migration';
  const amount=u.amount||10;
  const buy=market&&cargo==='caps'?u.purchase:null;
  const cmd={type,bandId:b.id,targetRegionId:destination,...(explore?{}:migrate?{makeCapital:u.relocate}:{item:cargo,amount,purchase:buy})};
  let trade='';
  if(market&&!migrate&&!explore){
    const load=inventory();load[cargo]=amount*(cargo==='ammo'?1:10);
    const q=marketQuote(f,to,load,buy);
    trade=(buy?'Buy up to '+q.quantity+' for '+fmt(q.cost)+' caps.':cargo==='caps'?'Give '+amount+' caps to the traders.':'Earn up to '+fmt(q.revenue)+' caps.')+' Completed trades earn 25 reputation. Cargo and stock can change en route.';
  }
  const reason=dest?explain(s,cmd):'Explore a second region before sending a convoy.';
  const days=dest?.path.reduce((sum,k,i)=>sum+legTime({...b,gear:{...b.gear,fuel:Math.max(0,b.gear.fuel-i)}},k,type),0);
  const hazard=dest?.path.filter(r=>explored(f,r)).map(r=>ambushRisk(s,b,r))||[];
  const stock=t?.owner===s.player?t.stock:s.regions[origin].cache;
  return shell(name,'Operations &nbsp; / &nbsp; '+sites(origin),explore?'map':'truck',`
    ${!explore?tabs([['ship','Supply convoy'],['migrate','Band migration']],migrate?'migrate':'ship'):''}
    <div class="journey-grid">
    <div>${sub('Departure')}${line('Band',esc(b.name))}${line('From',sites(origin))}
      ${sub('Destination')}
      ${choices.length?choice('dest',options,destination,'Destination'):'<p>Survey another region first.</p>'}
      ${dest?`<div class="route-track">${icon('map')}<span>${[origin,...dest.path].map(sites).join(' → ')}</span></div>
      ${line('Outbound travel',days+' days')}${line('Band fuel',b.gear.fuel+' units')}
      ${!explore&&!migrate?line('Highest ambush risk',Math.max(...hazard,0)+'% per leg'):''}`:''}
      ${sub('Local supplies')}${cargoList(stock)}
    </div>
    <div class="dispatch-card">
      ${art(explore?0:migrate?4:2,'small-art')}
      <div class="detail-copy">${explore?`
        <h3>${dest&&explored(f,destination)?'Return to known ground':'Into the dust'}</h3>
        <p>Scout one unknown region at a time. Your band uses its field pack and forages along the route. A journey by bike uses one fuel per leg.</p>
        ${cargoList(b.pack,['rations','water'])}`:
        migrate?`<h3>Move the band</h3><p>Found a settlement for 20 scrap or join one you own. The band carries one third of the remaining food, water, scrap, caps, ammo, fuel and Med-Stims.</p>
        <label class="check"><input type="checkbox" data-field="relocate" ${u.relocate?'checked':''}>Move the capital here</label>`:
        `<div class="form-pair"><label>Cargo${choice('cargo',['water','rations','ammo','caps'].map(k=>[k,resLabel(k)]),cargo,'Cargo')}</label>
        <label>Amount${choice('amount',[1,3,5,10,15,20,25,30,40,50,75,100].map(n=>[String(n),String(n)]),String(amount),'Amount')}</label></div>
        ${market&&cargo==='caps'?'<label>Buy at market'+choice('purchase',[['','Send as a gift'],...GEAR_KEYS.map(k=>[k,GEAR[k].name+' · '+fmt(price(f,k))+' caps · '+to.market[k]+' left'])],u.purchase||'','Buy at market')+'</label>':''}
        <p>${market?trade:to?'Deliver cargo to the settlement, then return home.':'Supply a remote band and collect cached salvage on the return leg.'}</p>`}
      </div>
    </div>
    </div>
    <div class="bottom-row"><small>${esc(reason||'Each leg advances with the campaign clock.')}</small>
    ${dest?command(s,cmd,explore?'Set out':migrate?'Migrate':'Send convoy',explore?'footsteps':'truck','primary'):btn('route','Explore','map','primary')}</div>`,
    'journey',focusBand(s,u));
}
function battle(s,u){
  const b=chosen(s,u),loc=u.region,t=townAt(s,loc);
  const attack=power(s,b,false,t?.owner||loc),def=defenses(s,loc,s.player);
  const cost=['ammo','fuel'].map(k=>mini(k,b.gear[k])).join('');
  return shell('Assault '+sites(loc),'War council','rifle',`
    ${art(2,'panorama')}
    <div class="story-copy">
      <div class="versus"><div><small>${esc(b.name)}</small><b>${attack}</b></div>VS<div><small>${esc(factionName(t?.owner||loc))}</small><b>${def.value}</b></div></div>
      <p>Attacking breaks any charter here. The garrison may change before you arrive. Fighting consumes up to four ammo crates and two fuel. A defeated band retreats with losses.</p>
      <div class="bottom-row"><div class="resources-mini">${cost}</div>
      ${command(s,{type:'Attack',bandId:b.id,targetRegionId:loc},'Order assault','rifle','danger')}</div>
    </div>`,'story');
}
function crisis(s){
  const e=s.crisis;
  const image=({signal:3,depot:3,broadcast:0,battlewagon:2,gas:2,orthodoxy:1,inspection:1,petition:1,crusher:5,assembly:0,ambush:2,toll:2,vault:3,quarantine:3,
    calix:3,dissent:1,drought:4,storm:4,dominion:5,coalition:1})[e.id];
  return shell(e.title,'Council crisis &nbsp; / &nbsp; Day '+pad(s.day-1,3),'warn',`
    ${art(image,'panorama')}
    <div class="story-copy">
      <p>${esc(e.canonContext)}</p>
      ${e.choices.map((c,choice)=>{
        const cmd={type:'CrisisChoice',choice},why=explain(s,cmd);
        return command(s,cmd,'<b>'+pad(choice+1)+'</b><span><strong>'+esc(c.label)+'</strong><small>'+esc(c.detail)+'</small>'+(why?'<small class="bad">'+esc(why)+'</small>':'')+'</span>'+icon('next'),'','crisis-choice');
      }).join('')}
    </div>`,'story crisis','',true);
}
function goals(s,u){
  const f=s.factions[s.player],a=unity(s),d=s.dominion;
  const coalition=s.player==='shale',rival=ORIGINS[d.id];
  return shell('The fate of Texas','Campaign objectives','star',`
    <div class="split goals"><div>
      ${sub(coalition?'Control the trade nodes':'Provisional Republic of Texas')}
      <p>Unite at least three trade nodes through charters or conquest. Keep average motivation at 70 and trust at 65 for 30 consecutive days.</p>
      ${line('Trade nodes',a.nodes.length+' / 3')}${line('Average motivation',pct(a.motivation)+' / 70')}${line('Average trust',pct(a.trust)+' / 65')}${line('Consecutive days',a.days+' / 30')}${meter(Math.floor(a.days*1000/30))}
      ${sub('Alternative victories')}
      <p>Defeat the Dominion by holding ${sites(rival.home)} after mobilization, or lead Texas at the close of Day 365.</p>
      <small>Leadership rewards trade nodes, towns, survivors, morale, exploration, research and renown. Losing all settlements or all bands ends your campaign.</small>
    </div><div>
      ${sub('Major trade nodes')}
      ${Object.entries(NODES).map(([id,name])=>{
        const known=f.seen.includes(id),t=townAt(s,id);
        return line(name,a.nodes.includes(id)?'<span class="good">'+(t.owner===f.id?'Held':'Charter')+'</span>':known?esc(ORIGINS[t.owner]?.short||'Local'):'Unknown');
      }).join('')}
      <p>Send a convoy to a foreign market for 25 reputation. Research Chartered Brahmin Convoys, visit the node and sign a charter there.</p>
      ${sub('Dominion')}
      <p>${!d.active?'Expect an ultimatum from '+rival.name+' between days 90 and 150.':d.tribute?'Paying tribute. The next 20 caps are due on day '+d.next+'. Renounce tribute before uniting the nodes.':'War with '+rival.name+'. Hold '+sites(rival.home)+' to prevail.'}</p>
      ${d.tribute?command(s,{type:'Resist'},'Renounce tribute','flag','danger'):line('Your leadership',leaders(s).find(x=>x.id===s.player)?.score||0)}
    </div></div>`,'big');
}
function journal(s,u){
  const page=Math.min(u.page||0,Math.max(0,Math.ceil(s.log.length/8)-1));
  return shell('Field log','Reports &nbsp; / &nbsp; Day '+pad(s.day,3),'book-cover',`
    <div class="log-rows">${s.log.slice(page*8,page*8+8).map(e=>`<div class="log-entry ${e.kind}">
      <small>Day ${pad(e.day,3)}</small><span>${esc(e.text)}</span>${e.regionId&&s.factions[s.player].seen.includes(e.regionId)?iconBtn('loc:'+e.regionId,'target','Find on map'):''}</div>`).join('')}</div>
    <div class="bottom-row">${btn('newer','Newer','prev','', '',!page?'Most recent reports':'')}<span>Page ${page+1} / ${Math.ceil(s.log.length/8)}</span>${btn('older','Older','next','','',(page+1)*8>=s.log.length?'Oldest report reached':'')}</div>`,'log-panel');
}
function ending(s){
  const r=s.result,v=r.victory,f=s.factions[s.player],own=ORIGINS[s.player];
  const title=v?(r.cause==='year'?'Texas endures':s.player==='shale'?'Shale rules Texas':'Provisional Republic of Texas'):'The last transmission';
  const why={
    year:'The final count is in. '+factionName(r.winner)+' led Texas at the end of the year.',
    dominion:own.name+' broke the Dominion at '+sites(ORIGINS[s.dominion.id].home)+'.',
    republic:factionName(r.winner)+' united three trade nodes for thirty days.',
    mutiny:'The government fell after an armed mutiny.',
    collapse:'Without both a settlement and a surviving band, the council could not hold.'
  }[r.cause];
  return shell(title,(v?'Victory':'Defeat')+' &nbsp; / &nbsp; Day '+pad(r.day,3),'star',`
    ${art(v?0:4,'panorama')}
    <div class="story-copy"><p>${esc(why)}</p>
    <div class="end-stats">${[['Regions',f.seen.length],['Customs',f.stats.customs],['Ideas',f.stats.ideas],['Crises',f.stats.crises],['Battles won',f.stats.victories]].map(([n,k])=>'<div><b>'+k+'</b><small>'+n+'</small></div>').join('')}</div>
    ${sub('Texas leadership')}
    ${r.ranking.slice(0,3).map(x=>line(factionName(x.id),x.score)).join('')}
    <div class="button-row">${btn('menu','New campaign','flag','primary')}${btn('export','Export record','download')}${btn('review','Review map','map')}</div></div>`,'story result','',true);
}
function savePanel(s,u){
  return shell('Campaign files','Private &nbsp; / &nbsp; Offline','save',`
    ${s?`<div class="save-current">${crest(s.player)}<span><h3>${ORIGINS[s.player].name}</h3><small>Day ${s.day} · Seed ${s.seed} · ${s.factions[s.player].seen.length} surveyed</small></span></div>
    <div class="button-row">${btn('saveLocal','Quick save','save')}${btn('export','Export save','download','primary')}</div>`:''}
    ${sub('Local campaigns')}
    ${['auto','manual'].map(k=>{
      let data;try{data=JSON.parse(read(k))?.state}catch{}
      const label=data&&ORIGINS[data.player]?ORIGINS[data.player].name+' · Day '+data.day:'Empty';
      return '<div class="file-row"><span><b>'+(k==='auto'?'Autosave':'Quick save')+'</b><small>'+esc(label)+'</small></span>'+btn('load:'+k,'Load','load','','',!data?'This slot is empty.':'')+'</div>';
    }).join('')}
    ${sub('Portable save')}
    <p>Export a <strong>.owb-save.json</strong> file to keep your campaign when moving the game. Some browsers restrict storage for local files.</p>
    ${btn('import','Import campaign','load','full')}`,'small-panel');
}
function settings(s,u){
  return shell('Settings','Field terminal','settings',`
    ${sub('Display theme')}
    ${tabs([['amber','New Vegas Amber'],['green','Pip-Boy Green'],['contrast','High contrast']],u.theme,'theme')}
    <div class="setting">${line('Interface audio',btn('audio',u.muted?'Off':'On',u.muted?'mute':'sound','tiny'))}
    ${line('CRT scanlines',btn('crt',u.crt?'On':'Off','layers','tiny'))}
    ${line('Pause on band arrival',btn('pauseOrder',u.pauseOrder?'On':'Off','flag','tiny'))}</div>
    <div class="button-row">${btn('help','Field manual','book-cover')}${btn('save','Campaign files','save')}</div>
    ${s?btn('menu','Return to title','home','full') : ''}
    ${btn('archive','Texas field archive','book-cover','full')}
    <div class="bottom-row"><small>Afterworld × OWB Texas · 1.0</small>${btn('credits','Credits','star','link')}</div>`,'small-panel');
}
const manual=[
  ['Explore','Dispatch a band','Click a portrait to select its band. Click a question mark or use Choose destination, then Explore. Unknown regions can only be the last leg of a route. Each stop reveals its settlement, supplies and ruins.','Move the camera','Drag or use WASD to pan. Wheel zooms. Shift-drag to orbit, or use Z/X to rotate and Q/E to tilt. Double-click a town for a close view. V hides the controls, Home centers the capital and M shows Texas.','Control time','Space pauses or resumes. Enter advances a single day. Use 1, 2 or 4 to set speed. Orders move once daily. Band arrivals and urgent council decisions pause time.'],
  ['Bands','Keep people fed','A band at home draws water and rations from local stores. In the field it forages, draws from the local cache and uses its pack. Refill before a long trip. A drought cuts pump output to a quarter. Build cisterns and brahmin pens early.','Shape a society','B opens the inspector. Each band has two norms. Choose laws with L, grant the council seat, or spend caps on luxuries. Coercion can force discipline but raises mutiny risk. Release coerced bands before resentment climbs.','Earn Customs','Working, exploring and guarding earn Pride. At 100, pick one of three weighted Customs. Repeat a specialty up to level III. Research new Ideas with I after encounters and disasters.'],
  ['Supply','Carry or cache','Scavenge ruins for equipment. Away from home the band carries its gear, while excess supplies wait in the field cache. Send a convoy from home to collect them. G opens equipment transfers.','Convoys and migration','C opens logistics. Dispatch caps to trade for gear. A convoy comes back, a migration stays. Settle empty surveyed land for 20 scrap. Mark it as your new capital to move your seat of government.','Fight with supplies','Rifles need ammunition. Armor needs fuel. Battles consume up to four ammo and two fuel, and bikes burn one fuel per leg. Manufacture gear at your workshop. Use J to read the field log.'],
  ['Victory','Forge the Republic','Hold or charter three of five trade nodes. Maintain at least 70 average motivation and 65 trust for 30 straight days. A foreign charter requires research, 25 reputation, a visit and a fee.','Break the Dominion','Between days 90 and 150, Shale and CALIX demand tribute. Shale faces Rusk instead. Refuse and take the enemy seat, or pay until you can renounce tribute in Campaign objectives.','Lead on day 365','If the war and the council remain undecided, the highest leadership score wins. Trade, survivors, victories, towns, knowledge and morale matter. All bands or all towns lost means defeat.']
];
function help(s,u){
  const item=manual[Number(u.tab)]||manual[0];
  return shell('Field manual','Operations guide','book-cover',`
    ${tabs(manual.map((m,i)=>[String(i),m[0]]),String(manual.indexOf(item)))}
    ${[1,3,5].map(i=>'<div class="manual-section"><h3>'+item[i]+'</h3><p>'+item[i+1]+'</p></div>').join('')}
    <div class="bottom-row">${btn('archive','Texas field archive','book-cover','link')}${btn('close','Understood','check','primary')}</div>`,'manual');
}
function archive(s,u){
  const list=ARCHIVE.filter(x=>!s||s.factions[s.player].seen.includes(x.site));
  const page=list.find(x=>x.title===u.file)||list.find(x=>x.site===u.region)||list[0];
  const i=list.indexOf(page);
  return shell('Texas field archive','Old World Blues &nbsp; / &nbsp; '+list.length+' reports','book-cover',`
    <div class="archive-flex">
    <div class="archive-nav">${choice('file',list.map(x=>[x.title,x.title]),page.title,'Field report')}
      <p>${s?'Survey Texas to uncover more reports. The map marks the place of contact, which can be far from a group’s home.':'Read the background of each society and the sites your bands can discover.'}</p>
      ${sub('Wiki reference')}<p>${esc(page.article)}</p><small>Old World Blues Wiki<br>Revision ${page.revision}<br>CC BY-SA 4.0</small>
    </div>
    <div class="archive-report">${art(page.art,'report-art')}<h3>${esc(page.title)}</h3><p>${esc(page.first)}</p><p>${esc(page.second)}</p></div></div>
    <div class="bottom-row">${btn('filePrev','Previous','prev','','',i===0?'First field report':'')}<span class="kicker">${pad(i+1)} / ${pad(list.length)}</span>${btn('fileNext','Next','next','','',i+1===list.length?'Last field report':'')}</div>`,'archive');
}
function credits(){
  return shell('Credits','Afterworld × OWB Texas','star',`
    <p>Original strategy game based on the supplied Texas scenario. The faction and location names come from the private handoff. The paintings depict anonymous field personnel and imagined events.</p>
    ${sub('Technology')}<p>Three.js r170 · Polylabel · tinyqueue · TopoJSON · ZzFX by Frank Force.</p>
    ${sub('Cartography')}<p>US Census via US Atlas · Natural Earth · Mapzen Terrain Tiles, USGS and contributing sources.</p>
    ${sub('Artwork & typography')}<p>Original illustrations generated with OpenAI. Game-icons.net glyphs by Lorc, Delapouite, sbed and Skoll under CC BY 3.0. Anton, Barlow and IBM Plex Mono under the SIL Open Font License.</p>
    <small>Full license texts are embedded in this HTML file.</small>`,'small-panel');
}
export function panel(s,u){
  const pages={archive,briefing,band:inspect,equipment,workshop,ideas,laws,convoy:journey,route:(s,u)=>journey(s,u,true),
    attack:battle,goals,log:journal,crisis,ending,settings,save:savePanel,load:savePanel,help,credits};
  return pages[u.modal]?.(s,u)||'';
}
