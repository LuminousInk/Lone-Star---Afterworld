import {tradeList,nodePanel} from './trade-node.mjs';
import {stormVault} from './vault.mjs';
import {moments} from './moments.mjs';
import {condition} from './condition.mjs';
import {council} from './council.mjs';
import {field} from './field.mjs';
import {fieldAt} from '../sim/field.mjs';
import {journal} from './log.mjs';
import {storyArt} from './title.mjs';
import {LEGACIES,EDEN_STAGES} from '../sim/origins.mjs';
import {edenProgress} from '../sim/legacy.mjs';
import {catalog,archive} from './catalog.mjs';
import {shell,tabs,line,cargoList,focusBand,townSwitch} from './panel-parts.mjs';
import {inspect,model} from './inspector.mjs';
import {icon,crest} from './icons.mjs';
import {ORIGINS,REGIONS,REGION_IDS,sites,factionName} from '../sim/canon_texas.mjs';
import {inventory,STOCK,LAW_DEFS,GEAR,BUILDINGS,GEAR_KEYS,RES,level,law,fmt,div,makeSlot} from '../sim/constants.mjs';
import {capital,explored,townAt,bandsOf,assetsAt,routesFrom,unity,leaders} from '../sim/world.mjs';
import {legalOpinion,demand} from '../sim/bands.mjs';
import {production,forecast,price,marketQuote} from '../sim/economy.mjs';
import {power,defenses,shortages} from '../sim/combat.mjs';
import {TRIGGERS} from '../sim/ideas.mjs';
import {explain} from '../sim/commands.mjs';
import {legSummary} from './journey.mjs';
import {read,memoryOnly,encodeCampaign} from './storage.mjs';
import {esc,pad,title,pct,sub,command,meter,mini,art,portrait,btn,iconBtn,hint,chosen,resLabel,value,resIcon,signed,choice,bname} from './common.mjs';

const introImg={tex_bos:0,lon_star:2,alamo:1,austin:0,shale:5};
function briefing(s,u){
  const o=ORIGINS[s.player],b=chosen(s,u);
  const location=sites(o.home);
  const suggested={tex_bos:'waco',alamo:'sam',lon_star:'dyess',austin:'hood',shale:'junction',eden:'brady'}[s.player];
  const target=[suggested,...REGIONS[o.home].links].find(id=>id&&!explored(s.factions[s.player],id)&&
    !explain(s,{type:'Move',bandId:b.id,targetRegionId:id}));
  return shell('A foothold in '+location,'Day 001 &nbsp; / &nbsp; '+o.leader,'flag',`
    ${art(introImg[s.player]??storyArt(o),'panorama')}
    <div class="story-copy">
      <p>${esc(o.briefing)}</p>
      <p class="first-order"><strong>${esc(bname(b))}</strong> is ready. ${target?'Preview the road to '+esc(sites(target))+', then choose Explore.':'Choose a destination to send them out.'} Use Next day or Play to travel.</p>
      <div class="button-row">${target?btn('scout:'+target,'Find '+esc(sites(target)),'pin','primary'):''}${btn('dismiss','View map','map',target?'':'primary')}${btn('help','Field manual','book-cover','link')}</div>
    </div>`,'story briefing','',true);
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
      const days=Math.max(1,p.days-(t.buildings.includes('workshop')?1:0)-(s.factions[s.player].legacy==='lines'?1:0));
      return `<div class="plan"><strong>${icon(p.icon||'military-fort')}${crafting?p.amount+' × ':''}${p.name}</strong><small>${reason.startsWith('Research')?reason:p.detail}</small>
      ${mini('scrap',p.scrap)}<span>${days}d</span>
      ${command(s,cmd,t.buildings.includes(k)?'Built':crafting?'Make':'Build','','tiny')}</div>`;
    }).join('')}</div>
    <div class="bottom-row"><span class="muted">One project per settlement. Scrap comes from local stores.</span>${btn('equipment','Equipment ledger','rifle','link')}</div>`,'big workshop',townSwitch(s,u));
}
function ideas(s,u){
  const f=s.factions[s.player],store=capital(s).stock;
  const available=f.ideas.filter(i=>i.unlocked);
  const branches=available.some(i=>i.triggerType==='field')?{...TRIGGERS,field:'Field work'}:TRIGGERS;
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
      ${Object.entries(branches).map(([type,label],index)=>{
        const branch=available.filter(n=>n.triggerType===type);
        return `<div class="branch ${branch.length?'lit':''}">
          <div class="branch-root">${icon(['water-drop','truck','military-fort','radioactive','rifle','gear-hammer'][index])}<small>${['Rivers','Contact','Ruins','Weather','Combat','Field work'][index]}</small></div>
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
         <div class="resources-mini">${mini('scrap',fmt(item.cost.scrap))}${mini('caps',fmt(item.cost.caps))}<span class="mini">${icon('time')}${Math.max(1,item.cost.days-(f.legacy==='science'?2:0))}d</span></div>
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
  const routes=routesFrom(b.regionId,f);
  return REGION_IDS.filter(k=>k!==b.regionId&&(explore||routes.known.has(k))).map(k=>{
    const path=routes.path(k);
    if(!path)return null;
    const known=routes.known.has(k),t=known&&townAt(s,k),stock=known&&s.regions[k].cache;
    const tag=!known?'':t?.market&&t.owner!==s.player?' · Trade':t?'':STOCK.some(i=>stock[i])?' · Cache':fieldAt(k)?' · '+fieldAt(k).name:'';
    return {id:k,path,label:(known?'':'? ')+sites(k)+tag};
  }).filter(Boolean).sort((a,b)=>a.path.length-b.path.length);
}
function journey(s,u,explore=false){
  const b=chosen(s,u),f=s.factions[s.player],origin=b.regionId,t=townAt(s,origin);
  const choices=destinations(s,u,explore),dest=choices.find(x=>x.id===u.dest)||choices[0];
  const destination=dest?.id,to=townAt(s,destination),market=!!to&&to.owner!==s.player&&to.market;
  const migrate=!explore&&u.tab==='migrate',collect=!explore&&u.tab==='collect',cargo=u.cargo||'water';
  const cache=dest&&!to&&s.regions[destination].cache;
  const contents=cache?STOCK.filter(k=>cache[k]>0):[];
  const type=explore?'Move':migrate?'Migrate':'Convoy';
  const options=choices.map(x=>[x.id,x.label]);
  const name=explore?'Choose destination':'Convoys & migration';
  const amount=u.amount||10;
  const buy=market&&cargo==='caps'?u.purchase:null;
  const cmd={type,bandId:b.id,targetRegionId:destination,...(explore?{}:collect?{collect:true}:migrate?{makeCapital:u.relocate,abandon:!!u.abandon}:{item:cargo,amount,purchase:buy,...(to?{}:{leaveCache:u.leaveCache!==false})})};
  let trade='';
  if(market&&!migrate&&!explore&&!collect&&cargo!=='scrap'){
    const load=inventory();load[cargo]=amount*(cargo==='ammo'?1:10);
    const q=marketQuote(f,to,load,buy);
    trade=(buy?'Buy up to '+q.quantity+' for '+fmt(q.cost)+' caps.':cargo==='caps'?'Give '+amount+' caps to the traders.':'Earn up to '+fmt(q.revenue)+' caps.')+' Completed trades earn 25 reputation. Cargo and stock can change en route.';
  }
  const reason=dest?explain(s,cmd):'Explore a second region before sending a convoy.';
  const {plan,supply}=legSummary(s,b,dest?.path,cmd);
  const stock=t?.owner===s.player?t.stock:s.regions[origin].cache;
  return shell(name,'Operations &nbsp; / &nbsp; '+sites(origin),explore?'map':'truck',`
    ${!explore?tabs([['ship','Supply convoy'],['collect','Collect cache'],['migrate','Band migration']],migrate?'migrate':collect?'collect':'ship'):''}
    <div class="journey-grid">
    <div>${sub('Departure')}${line('Band',esc(b.name))}${line('From',sites(origin))}
      ${sub('Destination')}
      ${choices.length?choice('dest',options,destination,'Destination'):'<p>Survey another region first.</p>'}
      ${dest?`<div class="route-track">${icon('map')}<span>${[origin,...dest.path].map(sites).join(' → ')}</span></div>
      ${plan}`:''}
      ${sub('Local supplies')}${cargoList(stock)}
    </div>
    <div class="dispatch-card">
      ${art(explore?0:migrate?4:2,'small-art')}
      <div class="detail-copy">${explore?`
        <h3>${dest&&explored(f,destination)?'Return to known ground':'Into the dust'}</h3>
        <p>Scout one unknown region at a time. The band forages along the road and draws from caches before opening its pack. Bikes use one fuel per leg.</p>`:
        collect?`<h3>Collect a field cache</h3>
        <p>Travel light, load the goods still here on arrival and bring them home. Ambushes can cost supplies on the way back.</p>
        ${contents.length?sub('On hand today')+cargoList(cache,contents):'<p class="accent">Look for a destination marked Cache.</p>'}`:
        migrate?`<h3>Move the band</h3><p>Found a settlement for 20 scrap or join one you own. ${u.abandon?'Take every remaining supply and piece of gear. The old town becomes independent on arrival.':'Carry one third of supplies, ammo, fuel and Med-Stims. The old settlement stays under your control.'}</p>
        <label class="check"><input type="checkbox" data-field="abandon" ${u.abandon?'checked':''}>Evacuate and give up ${sites(origin)}</label>
        ${u.abandon&&f.capital===origin?'<p class="accent">The capital moves with this band.</p>':'<label class="check"><input type="checkbox" data-field="relocate" '+(u.relocate?'checked':'')+'>Move the capital here</label>'}`:
        `<div class="form-pair"><label>Cargo${choice('cargo',['water','rations','ammo','caps','scrap'].map(k=>[k,resLabel(k)]),cargo,'Cargo')}</label>
        <label>Amount${choice('amount',[...new Set([1,3,5,10,15,20,25,30,40,50,75,100,amount])].sort((a,b)=>a-b).map(n=>[String(n),String(n)]),String(amount),'Amount')}</label></div>
        ${market&&cargo==='caps'?'<label>Buy at market'+choice('purchase',[['','Send as a gift'],...GEAR_KEYS.map(k=>[k,GEAR[k].name+' · '+fmt(price(f,k))+' caps · '+to.market[k]+' left'])],u.purchase||'','Buy at market')+'</label>':''}
        <p>${market?(trade||'Scrap can go to one of your settlements or a field cache.'):to?'Deliver cargo to the settlement, then return home.':'Drop the supplies into this cache, then return to '+sites(origin)+'.'}</p>
        ${dest&&!to?'<label class="check"><input type="checkbox" data-field="leaveCache" '+(u.leaveCache!==false?'checked':'')+'>Leave existing supplies here for other crews</label>':''}`}
      </div>
    </div>
    </div>
    ${supply}
    <div class="bottom-row"><small>${esc(reason||'Each leg advances with the campaign clock.')}</small>
    ${dest?command(s,cmd,explore?'Set out':migrate?'Migrate':collect?'Collect goods':'Send convoy',explore?'footsteps':'truck','primary'):btn('route','Explore','map','primary')}</div>`,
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
      ${shortages(b).length?'<p class="bad">Out of '+shortages(b).join(' and ')+'. Each shortage cuts strength by 45%.</p>':''}
      <p>Attacking breaks any charter here. The garrison may change before you arrive. Fighting consumes up to four ammo crates and two fuel. A defeated band retreats with losses.</p>
      <div class="bottom-row"><div class="resources-mini">${cost}</div>
      ${command(s,{type:'Attack',bandId:b.id,targetRegionId:loc},'Order assault','rifle','danger')}</div>
    </div>`,'story');
}
function crisis(s){
  const e=s.crisis;
  const image=({union:2,board:0,boycott:2,signal:3,depot:3,broadcast:0,battlewagon:2,gas:2,orthodoxy:1,inspection:1,petition:1,crusher:5,assembly:0,ambush:2,toll:2,vault:3,quarantine:3,
    calix:3,dissent:1,drought:4,storm:4,dominion:5,coalition:1})[e.id]??(e.id.startsWith('opening_')?storyArt(ORIGINS[s.player]):0);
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
  const legacy=LEGACIES[f.legacy];
  return shell('The fate of Texas','Campaign objectives','star',`
    ${legacy?'<div class="policy-summary"><strong>'+legacy[0]+'</strong><span>'+legacy[1]+'</span></div>':''}
    ${f.id==='eden'?'<button class="eden-link" data-do="eden">'+icon('wheat')+' Vault of Eden · '+EDEN_STAGES[f.eden]+' '+icon('next')+'</button>':''}
    <div class="split goals"><div>
      ${sub(coalition?'Control the trade nodes':'Provisional Republic of Texas')}
      <p>Unite at least three trade nodes through charters or conquest. Keep average motivation at 60 or higher for 30 consecutive days without paying tribute.</p>
      ${line('Trade nodes',a.nodes.length+' / 3')}${line('Average motivation',pct(a.motivation)+' / 60')}${line('Consecutive days',a.days+' / 30')}${meter(Math.floor(a.days*1000/30))}
      ${sub('Alternative victories')}
      <p>Defeat the Dominion by holding ${sites(rival.home)} after mobilization, or lead Texas at the close of Day 365.</p>
      <small>Leadership rewards trade nodes, towns, survivors, morale, exploration, research and renown. Losing all settlements or all bands ends your campaign.</small>
    </div><div>
      ${sub('Major trade nodes')}
      ${tradeList(s,u)}
      <p>Choose a market to plan a survey or a trade convoy. A charter needs 25 reputation, research and a delegation in town.</p>
      ${sub('Dominion')}
      <p>${!d.active?'Expect an ultimatum from '+rival.name+' between days 90 and 150.':d.tribute?'Paying tribute. The next 20 caps are due on day '+d.next+'. Renounce tribute before uniting the nodes.':'War with '+rival.name+'. Hold '+sites(rival.home)+' to prevail.'}</p>
      ${d.tribute?command(s,{type:'Resist'},'Renounce tribute','flag','danger'):line('Your leadership',leaders(s).find(x=>x.id===s.player)?.score||0)}
    </div></div>`,'big');
}
function eden(s){
  const f=s.factions.eden;
  return shell('Vault of Eden','G.E.C.K. restoration &nbsp; / &nbsp; '+(f.eden+1)+' of 5','wheat',`
    <h3 class="accent">${EDEN_STAGES[f.eden]}</h3>
    <p>Send field parties to Austin, Odessa and Fort Stockton in any order. Each report pushes back the red jungle. To finish the repair, hold the vault at Junction, build its water tower and complete the clinic research.</p>
    ${sub('Restoration requirements')}
    ${edenProgress(s).map(([name,ok])=>line(name,ok?'<span class="good">Complete</span>':'Pending')).join('')}
    ${sub('Vault production')}
    <p>${['−1 ration a day. Your unprepared bands lose 18% strength until the first report.','−0.5 rations a day. Your bands are now prepared.','Normal food production restored.','+1.2 rations per day. Only the interior is still overgrown.','Paradise produces an extra 4.2 rations and 2.4 water every day.'][f.eden]}</p>
    <div class="bottom-row">${btn('route','Plan journey','map')}${btn('ideas','Open ideas','light-bulb','primary')}</div>`,'small-panel');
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
  return shell('Campaign files',s&&u.inMoment?'Moment &nbsp; / &nbsp; Separate autosave':'Private &nbsp; / &nbsp; Offline','save',`
    ${s?`<div class="save-current">${crest(s.player)}<span><h3>${ORIGINS[s.player].name}</h3><small>Day ${s.day} · Seed ${s.seed} · ${s.factions[s.player].seen.length} surveyed</small></span></div>
    <div class="button-row">${btn('saveLocal','Quick save','save')}${btn('export','Export save','download','primary')}</div>`:''}
    ${!s?'<div class="button-row">'+btn('moments','Play a campaign moment','book-cover','primary')+'</div>':''}
    ${sub(memoryOnly()?'Session only':'Local campaigns')}
    ${memoryOnly()?'<small class="bad">Browser storage is blocked. Export or copy a save before closing this tab.</small>':''}
    ${['auto','manual'].map(k=>{
      let data;try{data=JSON.parse(read(k))?.state}catch{}
      const label=data&&ORIGINS[data.player]?ORIGINS[data.player].name+' · Day '+data.day:'Empty';
      return '<div class="file-row"><span><b>'+(k==='auto'?'Main autosave':'Quick save')+'</b><small>'+esc(label)+'</small></span>'+btn('load:'+k,'Load','load','','',!data?'This slot is empty.':'')+'</div>';
    }).join('')}
    ${sub('Portable save')}
    <p>Export a <strong>.owb-save.json</strong> file to keep your campaign when moving the game. Some browsers restrict storage for local files.</p>
    <div class="button-row">${btn('import','Import file','load')}${btn('code','Save codes','book-cover')}</div>`,'small-panel');
}
function codePanel(s){
  return shell('Campaign code','Offline transfer &nbsp; / &nbsp; Base64','save',`
    <p>Copy this text to a safe place. To restore a campaign, paste its entire code in the box and select Load code.</p>
    <textarea id="save-code" aria-label="Base64 campaign code" placeholder="Paste a saved code here" maxlength="3000000" spellcheck="false" autocorrect="off">${s?encodeCampaign(s):''}</textarea>
    <div class="button-row">${btn('copyCode','Copy code','save')}${btn('restoreCode','Load code','load','primary')}</div>`,'small-panel');
}
function settings(s,u){
  return shell('Settings','Field terminal','settings',`
    ${sub('Display theme')}
    ${tabs([['amber','New Vegas Amber'],['green','Pip-Boy Green'],['contrast','High contrast']],u.theme,'theme')}
    ${sub('3D map resolution')}
    ${tabs([['auto','Adaptive'],['full','Full'],['battery','Battery saver']],u.detail||'auto','detail')}
    <div class="setting">${line('Interface audio',btn('audio',u.muted?'Off':'On',u.muted?'mute':'sound','tiny'))}
    ${line('CRT scanlines',btn('crt',u.crt?'On':'Off','layers','tiny'))}
    ${line('Pause on band arrival',btn('pauseOrder',u.pauseOrder?'On':'Off','flag','tiny'))}</div>
    <div class="button-row">${btn('help','Field manual','book-cover')}${btn('save','Campaign files','save')}</div>
    ${s?btn('menu','Return to title','home','full') : ''}
    ${btn('archive','Texas field archive','book-cover','full')}
    <div class="bottom-row"><small>Afterworld × OWB Texas · 2.0</small>${btn('credits','Credits','star','link')}</div>`,'small-panel');
}
const manual=[
  ['Explore','Dispatch a band','Choose a band by its portrait. Pick an uncharted town on the map or use Choose destination, then Explore. Unknown regions can only be the last leg of a route. Each stop reveals its settlement, supplies and ruins.','Move the camera','Drag or use WASD to pan. Scroll to zoom. Shift-drag to orbit, or use Z/X to rotate and Q/E to tilt. Double-click a town to zoom in. F follows the selected band, Home centers the capital and M shows Texas.','Control time','Play starts time. The speed button cycles between 1×, 2× and 4×. Space pauses or resumes. Enter advances a single day. Use 1, 2 or 4 to set speed. Orders move once daily. Band arrivals and urgent council decisions pause time.'],
  ['Bands','Keep people fed','A band at home draws water and rations from local stores. In the field it forages, draws from the local cache and uses its pack. Refill before a long trip. A drought cuts pump output to a quarter. Build cisterns and brahmin pens early.','Hear a leader','B opens the inspector. R brings leaders to council. Select any need to see how it affects motivation. Needs and memories shape the proposals. Check the deadline before making a promise. Each band has two norms. Use L to choose laws. Coercion can force discipline but raises mutiny risk.','Earn Customs','Working, exploring and guarding earn Pride. At 100, pick one of three weighted Customs. Repeat a specialty up to level III. Research new Ideas with I after encounters and disasters.'],
  ['Supply','Carry or cache','Scavenge ruins for equipment. Away from home the band carries its gear, while excess supplies wait in the field cache. Send a convoy from home to collect them. G opens equipment transfers.','Convoys and migration','C opens logistics. Dispatch caps to trade for gear. A convoy comes back, a migration stays. Settle empty surveyed land for 20 scrap. Mark it as your new capital to move your seat of government.','Fight with supplies','Rifles need ammunition. Armor needs fuel. Battles consume up to four ammo and two fuel, and bikes burn one fuel per leg. Manufacture gear at your workshop. Open J to review dispatches, decisions and battles.'],
  ['Routes','Read the forecast','Choose a band and destination. The forecast shows how long the route takes, including the return for a convoy. Check pack space, bike fuel and the first day without supplies before confirming.','Work a site','Send a band to a rural site and open its field report. Restore equipment for a continuing benefit or strip it for a single haul. A depot can supply travelers. Bring a convoy to drop off goods or collect the cache.','Sign a charter','Open Campaign objectives and pick a market. Survey each unknown leg, then sell surplus or buy supplies to gain reputation. Research Chartered Brahmin Convoys and send a band to sign. Keep enough caps at your capital. Only one society can hold the charter.'],
  ['Camera','On a touchscreen','Open Map for the whole state, political borders or zoom. Drag to pan. Pinch to zoom, twist to turn and slide two fingers up or down to tilt. Select a band and tap Follow to reach the ground. Drag with one finger to circle it.','Take a photograph','V enters photo mode. F finds your band. Choose noon, sunset or moonlight. H hides the controls. P takes a picture you can save as a JPG. Press V or Escape to return. In the model viewer, Art restores the illustrated pose.','Map resolution','Adaptive lowers resolution during movement on slower devices. Full keeps the same detail while moving. Battery saver limits resolution and frame rate. All three use the same photograph settings.'],
  ['Victory','Forge the Republic','Hold or charter three of five trade nodes. Stay independent with average motivation of at least 60 for 30 straight days. A foreign charter requires research, 25 reputation, a visit and a fee.','Break the Dominion','Between days 90 and 150, Shale and CALIX demand tribute. Shale faces Rusk instead. Refuse and take the enemy seat, or pay until you can renounce tribute in Campaign objectives.','Lead on day 365','If the war and the council remain undecided, the highest leadership score wins. Trade, survivors, victories, towns, knowledge and morale matter. All bands or all towns lost means defeat.']
];
function help(s,u){
  const item=manual[Number(u.tab)]||manual[0];
  return shell('Field manual','Operations guide','book-cover',`
    ${tabs(manual.map((m,i)=>[String(i),m[0]]),String(manual.indexOf(item)))}
    ${[1,3,5].map(i=>'<div class="manual-section"><h3>'+item[i]+'</h3><p>'+item[i+1]+'</p></div>').join('')}
    <div class="bottom-row">${btn('archive','Texas field archive','book-cover','link')}${btn('close','Understood','check','primary')}</div>`,'manual');
}
function credits(){
  return shell('Credits','Afterworld × OWB Texas','star',`
    <p>Original strategy game based on the supplied Texas scenario. The scenario and OWB Wiki supply the faction histories. The paintings depict anonymous field personnel and imagined events.</p>
    ${sub('Technology')}<p>Three.js r170 · Polylabel · tinyqueue · TopoJSON · ZzFX by Frank Force.</p>
    ${sub('Cartography')}<p>US Census via US Atlas · Natural Earth · Mapzen Terrain Tiles, USGS and contributing sources.</p>
    ${sub('Artwork & typography')}<p>Original illustrations generated with OpenAI. Five playable models based on supplied artwork. Heads use CC0 MakeHuman meshes. Terrain uses CC0 Poly Haven scans by Rob Tuytel. Game-icons.net glyphs by Lorc, Delapouite, sbed and Skoll under CC BY 3.0. Anton, Barlow and IBM Plex Mono under the SIL Open Font License.</p>
    <small>Full license texts are embedded in this HTML file.</small>`,'small-panel');
}
export function panel(s,u){
  const pages={moments,eden,node:nodePanel,council,condition,stormVault,field,model,code:codePanel,nations:catalog,archive,briefing,band:inspect,equipment,workshop,ideas,laws,convoy:journey,route:(s,u)=>journey(s,u,true),
    attack:battle,goals,log:journal,crisis,ending,settings,save:savePanel,load:savePanel,help,credits};
  return pages[u.modal]?.(s,u)||'';
}
