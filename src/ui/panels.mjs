import {roadOptions} from '../sim/roads.mjs';
import {equipment} from './armory.mjs';
import {advisors,advisorHelp} from './advisors.mjs';
import {researchFee} from '../sim/legends.mjs';
import {showdown} from './endgame.mjs';
import {laws,vote} from './statutes.mjs';
import {firstSurvey} from './first-orders.mjs';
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
import {inventory,STOCK,GEAR,BUILDINGS,GEAR_KEYS,RES,level,fmt,div} from '../sim/constants.mjs';
import {capital,explored,townAt,bandsOf,routesFrom,unity,leaders} from '../sim/world.mjs';
import {demand} from '../sim/bands.mjs';
import {production,forecast,price,marketQuote} from '../sim/economy.mjs';
import {power,defenses,shortages} from '../sim/combat.mjs';
import {TRIGGERS} from '../sim/ideas.mjs';
import {explain} from '../sim/commands.mjs';
import {legSummary,roadBook} from './journey.mjs';
import {read,memoryOnly,encodeCampaign} from './storage.mjs';
import {esc,pad,title,pct,sub,command,meter,mini,art,portrait,btn,iconBtn,hint,chosen,resLabel,value,resIcon,signed,choice,bname} from './common.mjs';

const introImg={tex_bos:0,lon_star:2,alamo:1,austin:0,shale:5};
function briefing(s,u){
  const o=ORIGINS[s.player],b=chosen(s,u);
  const location=sites(o.home);
  const target=firstSurvey(s,b);
  return shell('A foothold in '+location,'Day 1 · '+o.leader,'flag',`
    ${art(introImg[s.player]??storyArt(o),'panorama')}
    <div class="story-copy">
      <p>${esc(o.briefing)}</p>
      <p class="first-order"><strong>${esc(bname(b))}</strong> is ready. ${target?'Preview the road to '+esc(sites(target))+', then choose Explore.':'Choose a destination to send them out.'} Use Next day or Play to travel.</p>
      <div class="button-row">${target?btn('scout:'+target,'Find '+esc(sites(target)),'pin','primary'):''}${btn('dismiss','View map','map',target?'':'primary')}${btn('guide:on','Guide me','book-cover','guide-begin','Tutorial with your chosen nation')}</div>
    </div>`,'story briefing','',true);
}
function workshop(s,u){
  const t=townAt(s,u.town)?.owner===s.player?townAt(s,u.town):capital(s);
  const crafting=u.tab!=='build',plans=crafting?GEAR:BUILDINGS,{gain,use}=forecast(s,t);
  return shell('Workshop',sites(t.regionId),'factory',`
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
  return shell('Ideas',available.length+(available.length===1?' discovery':' discoveries'),'light-bulb',`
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
         <div class="resources-mini">${mini('scrap',fmt(item.cost.scrap))}${mini('caps',fmt(researchFee(s,f,item)))}<span class="mini">${icon('time')}${Math.max(1,item.cost.days-(f.legacy==='science'?2:0))}d</span></div>
         ${command(s,{type:'Research',idea:item.id},item.researched?'Researched':f.research?.id===item.id?'In progress':'Start research','light-bulb','primary full')}
         <small>${esc(explain(s,{type:'Research',idea:item.id})||'Paid from '+sites(f.capital)+' stores.')}</small>`:
          '<h3>Bring back a field report</h3><p>Ideas grow out of your journeys. Send a band to a major river or a trade partner to uncover your first project.</p>'+btn('route','Plan a journey','map','primary full')}
       </div>
      </div>
    </div>
    <div class="bottom-row"><span class="muted">${f.research?'In progress · '+f.ideas.find(i=>i.id===f.research.id).name+' · '+f.research.daysLeft+'d':'No active project'}</span>${cargoList(store,['scrap','caps'])}</div>`,'big ideas-panel');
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
  const roads=dest?roadOptions(s,b,destination,type):[];
  const road=roads.find(o=>o.key===u.road)||roads[0];
  const menu=roads.length>1?choice('road',roads.map(r=>[r.key,r.label+' · '+r.days+'d'+(r.risk?' · '+r.risk+' ambush':'')]),road.key,'Road itinerary'):'';
  const options=choices.map(x=>[x.id,x.label]);
  const name=explore?'Choose destination':'Convoys & migration';
  const amount=u.amount||10;
  const buy=market&&cargo==='caps'?u.purchase:null;
  const cmd={type,bandId:b.id,targetRegionId:destination,...(explore?{}:collect?{collect:true}:migrate?{makeCapital:u.relocate,abandon:!!u.abandon}:{item:cargo,amount,purchase:buy,...(to?{}:{leaveCache:u.leaveCache!==false})})};
  if(road&&road!==roads[0])cmd.road=road.path;
  let trade='';
  if(market&&!migrate&&!explore&&!collect&&cargo!=='scrap'){
    const load=inventory();load[cargo]=amount*(cargo==='ammo'?1:10);
    const q=marketQuote(f,to,load,buy);
    trade=(buy?'Buy up to '+q.quantity+' for '+fmt(q.cost)+' caps.':cargo==='caps'?'Give '+amount+' caps to the traders.':'Earn up to '+fmt(q.revenue)+' caps.')+' Completed trades earn 25 reputation. Cargo and stock can change en route.';
  }
  const reason=dest?explain(s,cmd):'Explore a second region before sending a convoy.';
  const {trip,plan,supply}=legSummary(s,b,road?.path,cmd);
  const stock=t?.owner===s.player?t.stock:s.regions[origin].cache;
  return shell(name,'From '+sites(origin),explore?'map':'truck',`
    ${!explore?tabs([['ship','Supply convoy'],['collect','Collect cache'],['migrate','Band migration']],migrate?'migrate':collect?'collect':'ship'):''}
    <div class="journey-grid">
    <div>${sub('Departure')}${line('Band',esc(b.name))}${line('From',sites(origin))}
      ${sub('Destination')}
      ${choices.length?choice('dest',options,destination,'Destination'):'<p>Survey another region first.</p>'}
      ${menu?'<div class="road-menu">'+menu+'</div>':''}
      ${dest?`<div class="route-track">${icon('map')}<span>${[origin,...road.path].map(sites).join(' → ')}</span></div>
      ${plan}${road.risk?line('Trip ambush chance',esc(road.risk)):''}`:''}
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
    ${type==='Convoy'&&trip?roadBook(trip):''}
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
  return shell(e.title,'Crisis · Day '+(s.day-1),'warn',`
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
  const coalition=s.player==='shale',war=showdown(s);
  const legacy=LEGACIES[f.legacy];
  return shell('The fate of Texas','','star',`
    ${legacy?'<div class="policy-summary"><strong>'+legacy[0]+'</strong><span>'+legacy[1]+'</span></div>':''}
    ${f.id==='eden'?'<button class="eden-link" data-do="eden">'+icon('wheat')+' Vault of Eden · '+EDEN_STAGES[f.eden]+' '+icon('next')+'</button>':''}
    <div class="split goals"><div>
      ${sub(coalition?'Control the trade nodes':'Provisional Republic of Texas')}
      <p>Unite at least three trade nodes through charters or conquest. Keep average motivation at 60 or higher for 30 consecutive days without paying ${war.payment}.</p>
      ${line('Trade nodes',a.nodes.length+' / 3')}${line('Average motivation',pct(a.motivation)+' / 60')}${line('Consecutive days',a.days+' / 30')}${meter(Math.floor(a.days*1000/30))}
      ${sub('Alternative victories')}
      <p>${war.target} You can also win by leading Texas at the end of day 365.</p>
      <small>Leadership rewards trade nodes, towns, survivors, morale, exploration, research and renown. Losing all settlements or all bands ends your campaign.</small>
    </div><div>
      ${sub('Major trade nodes')}
      ${tradeList(s,u)}
      <p>Choose a market to plan a survey or a trade convoy. A charter needs 25 reputation, research and a delegation in town.</p>
      ${sub(war.heading)}
      <p>${war.status}</p>
      ${d.tribute?command(s,{type:'Resist'},war.resist,'flag','danger'):line('Your leadership',leaders(s).find(x=>x.id===s.player)?.score||0)}
    </div></div>`,'big');
}
function eden(s){
  const f=s.factions.eden;
  return shell('Vault of Eden','G.E.C.K. restoration · '+(f.eden+1)+' of 5','wheat',`
    <h3 class="accent">${EDEN_STAGES[f.eden]}</h3>
    <p>Send field parties to Austin, Odessa and Fort Stockton in any order. Each report pushes back the red jungle. To finish the repair, hold the vault at Junction, build its water tower and complete the clinic research.</p>
    ${sub('Restoration requirements')}
    ${edenProgress(s).map(([name,ok])=>line(name,ok?'<span class="good">Complete</span>':'Pending')).join('')}
    ${sub('Vault production')}
    <p>${['−1 ration a day. Your unprepared bands lose 18% strength until the first report.','−0.5 rations a day. Your bands are now prepared.','Normal food production restored.','+1.2 rations per day. Only the interior is still overgrown.','Paradise produces an extra 4.2 rations and 2.4 water every day.'][f.eden]}</p>
    <div class="bottom-row">${btn('route','Plan journey','map')}${btn('ideas','Open ideas','light-bulb','primary')}</div>`,'small-panel');
}
function ending(s){
  const r=s.result,v=r.victory,f=s.factions[s.player];
  const title=v?(r.cause==='year'?'Texas endures':s.player==='shale'?'Shale rules Texas':'Provisional Republic of Texas'):'The last transmission';
  const why={
    year:'The final count is in. '+factionName(r.winner)+' led Texas at the end of the year.',
    dominion:showdown(s).victory,
    republic:factionName(r.winner)+' united three trade nodes for thirty days.',
    mutiny:'The government fell after an armed mutiny.',
    collapse:'Without both a settlement and a surviving band, the council could not hold.'
  }[r.cause];
  return shell(title,(v?'Victory':'Defeat')+' · Day '+r.day,'star',`
    ${art(!v?4:s.player==='shale'?5:s.player==='eden'?3:0,'panorama')}
    <div class="story-copy"><p>${esc(why)}</p>
    <div class="end-stats">${[['Regions',f.seen.length],['Customs',f.stats.customs],['Ideas',f.stats.ideas],['Crises',f.stats.crises],['Battles won',f.stats.victories]].map(([n,k])=>'<div><b>'+k+'</b><small>'+n+'</small></div>').join('')}</div>
    ${sub('Texas leadership')}
    ${r.ranking.slice(0,3).map(x=>line(factionName(x.id),x.score)).join('')}
    <div class="button-row">${btn('menu','New campaign','flag','primary')}${btn('export','Export record','download')}${btn('review','Review map','map')}</div></div>`,'story result','',true);
}
function savePanel(s,u){
  return shell('Campaign files',s&&u.practice?'Practice · Separate autosave':s&&u.inMoment?'Separate autosave':'','save',`
    ${s?`<div class="save-current">${crest(s.player)}<span><h3>${ORIGINS[s.player].name}</h3><small>Day ${s.day} · Seed ${s.seed} · ${s.factions[s.player].seen.length} surveyed</small></span></div>
    <div class="button-row">${btn('saveLocal','Quick save','save')}${btn('export','Export save','download','primary')}</div>`:''}
    ${!s?'<div class="button-row">'+btn('moments','Play a campaign moment','book-cover','primary')+'</div>':''}
    ${sub(memoryOnly()?'Session only':'Local campaigns')}
    ${memoryOnly()?'<small class="bad">Browser storage is blocked. Export or copy a save before closing this tab.</small>':''}
    ${['auto','manual',...(read('practice')?['practice']:[])].map(k=>{
      let data;try{data=JSON.parse(read(k))?.state}catch{}
      const label=data&&ORIGINS[data.player]?ORIGINS[data.player].name+' · Day '+data.day:'Empty';
      return '<div class="file-row"><span><b>'+(k==='auto'?'Main autosave':k==='practice'?'Practice':'Quick save')+'</b><small>'+esc(label)+'</small></span>'+btn('load:'+k,'Load','load','','',!data?'This slot is empty.':'')+'</div>';
    }).join('')}
    ${sub('Portable save')}
    <p>Export a <strong>.owb-save.json</strong> file to keep your campaign when moving the game. Some browsers restrict storage for local files.</p>
    <div class="button-row">${btn('import','Import file','load')}${btn('code','Save codes','book-cover')}</div>`,'small-panel');
}
function codePanel(s){
  return shell('Campaign code','Offline transfer','save',`
    <p>Copy this text to a safe place. To restore a campaign, paste its entire code in the box and select Load code.</p>
    <textarea id="save-code" aria-label="Base64 campaign code" placeholder="Paste a saved code here" maxlength="3000000" spellcheck="false" autocorrect="off">${s?encodeCampaign(s):''}</textarea>
    <div class="button-row">${btn('copyCode','Copy code','save')}${btn('restoreCode','Load code','load','primary')}</div>`,'small-panel');
}
function rocker(id,label,on){
  return line(label,`<button type="button" class="rocker" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" data-do="${id}">
    <span>${on?'On':'Off'}</span><i aria-hidden="true"></i>
  </button>`);
}
function settings(s,u){
  return shell('Settings','','settings',`
    ${!s?`<div class="seed-setting"><label>World seed <input id="seed" aria-label="World seed" inputmode="numeric" maxlength="10" value="${u.seed??2077}" spellcheck="false"></label>
    ${iconBtn('roll','dice','Randomize world seed')}</div>`:''}
    ${sub('Display theme')}
    ${tabs([['amber','New Vegas Amber'],['green','Pip-Boy Green'],['contrast','High contrast']],u.theme,'theme')}
    ${sub('3D map resolution')}
    ${tabs([['auto','Adaptive'],['full','Full'],['battery','Battery saver']],u.detail||'auto','detail')}
    <div class="setting">${rocker('audio','All sound',!u.muted)}
    ${rocker('crt','CRT scanlines',u.crt)}
    ${rocker('pauseOrder','Pause on band arrival',u.pauseOrder)}</div>
    <div class="button-row">${btn('radio','Radio','receiver','','Texas Radio · T')}${btn('help','Manual','book-cover')}${btn('save','Files','save')}</div>
    ${s?btn('menu','Return to title','home','full') : ''}
    ${btn('archive','Texas field archive','book-cover','full')}
    <div class="bottom-row"><small>Afterworld × OWB Texas · TX-77</small>${btn('credits','Credits','star','link')}</div>`,'small-panel');
}
const manual=[
  ['Explore','Dispatch a band','Tap the portrait to switch bands. Select a town or a small dot, then choose Explore. Open Orders for local work or a list of destinations. Unknown regions can only be the last leg of a route. Each stop reveals its settlement, supplies and ruins.','Move the camera','Drag or use WASD to pan. Scroll to zoom. Shift-drag to orbit, or use Z/X to rotate and Q/E to tilt. Double-click a town to zoom in. F follows the selected band, Home centers the capital and M shows Texas.','Control time','Press Play to run the clock. Click or scroll the speed control to set 1×, 2× or 4×. Space pauses or resumes. Enter advances one day. Keys 1, 2 or 4 start time at that speed. Bands move daily. Arrivals and urgent decisions pause the game.'],
  ['Bands','Keep people fed','A band at home draws water and rations from local stores. In the field it forages, draws from the local cache and uses its pack. Refill before a long trip. A drought cuts pump output to a quarter. Build cisterns and brahmin pens early.','Hear a leader','B opens Bands. Inspect a need to see how it affects motivation. R brings leaders to council. Their values and memories shape their proposals. Use L for laws. Coercion raises mutiny risk. Open Manage → Advisors (N) to recruit travelers, agree on terms and fill three posts.','Earn Customs','Working, exploring and guarding earn Pride. At 100, pick one of three weighted Customs. Repeat a specialty up to level III. Research new Ideas with I after encounters and disasters.'],
  ['Supply','Carry or cache','Scavenge ruins for equipment. Away from home the band carries its gear, while excess supplies wait in the field cache. Send a convoy from home to collect them. G opens equipment transfers.','Convoys and migration','C opens logistics. Dispatch caps to trade for gear. A convoy comes back, a migration stays. Settle empty surveyed land for 20 scrap. Mark it as your new capital to move your seat of government.','Fight with supplies','Rifles need ammunition. Armor needs fuel. Battles consume up to four ammo and two fuel, and bikes burn one fuel per leg. Manufacture gear at your workshop. Open J to review dispatches, decisions and battles.'],
  ['Routes','Read the forecast','Open Orders and choose a destination. The forecast shows how long the route takes, including the return for a convoy. Check pack space, bike fuel and the first day without supplies before confirming.','Work a site','Send a band to a rural site and open its field report. Restore equipment for a continuing benefit or strip it for a single haul. A depot can supply travelers. Bring a convoy to drop off goods or collect the cache.','Sign a charter','Open Campaign objectives and pick a market. Survey each unknown leg, then sell surplus or buy supplies to gain reputation. Research Chartered Brahmin Convoys and send a band to sign. Keep enough caps at your capital. Only one society can hold the charter.'],
  ['Camera','On a touchscreen','Open Map for all labels, borders, photo mode or zoom. Drag to pan. Pinch to zoom, twist to turn and slide two fingers up or down to tilt. Select a band and tap Follow to reach the ground. Drag with one finger to circle it.','Take a photograph','V enters photo mode. F finds your band. Choose noon, sunset or moonlight. Use the height arrows to move between the roof, street and automatic view. At close range, Page Up and Page Down adjust the height. H hides the controls. P takes a picture you can save as a JPG. Press V or Escape to return. In the model viewer, Art restores the illustrated pose.','Map resolution','Adaptive lowers resolution during movement on slower devices. Full keeps the same resolution in motion and smooths edges on displays up to two megapixels. Battery saver limits resolution and frame rate. All three use the same photograph settings.'],
  ['Victory','Unite three nodes','Hold or charter three of five trade nodes. Stay independent with average motivation of at least 60 for 30 straight days. A foreign charter requires research, 25 reputation, a visit and a fee.','Take the enemy seat','Between days 90 and 150, Shale and CALIX demand tribute. Take Fort Stockton after mobilization. As Shale, face Rusk’s coalition and take Dallas instead. End payments in Goals to resume the war.','Lead on day 365','If the war and the council remain undecided, the highest leadership score wins. Trade, survivors, victories, towns, knowledge and morale matter. All bands or all towns lost means defeat.']
];
function help(s,u){
  const item=manual[Number(u.tab)]||manual[0];
  return shell('Field manual','','book-cover',`
    ${tabs(manual.map((m,i)=>[String(i),m[0]]),String(manual.indexOf(item)))}
    ${!s&&item===manual[0]?'<div class="manual-section"><h3>Choose a nation</h3><p>Tap the artwork or green screen. Turn the dial, swipe or press ← and →. Browse finds a nation by name. View 3D shows both bands. Press Choose nation to return to the title. Change the world seed in Settings.</p></div>':''}
    ${[1,3,5].map(i=>'<div class="manual-section"><h3>'+item[i]+'</h3><p>'+item[i+1]+'</p></div>').join('')}
    ${s&&!s.result&&item===manual[0]?'<div class="manual-coach">'+btn(u.guide?'guide:off':'guide:on',u.guide?'End tutorial':'Start campaign tutorial','book-cover')+'</div>':''}
    <div class="bottom-row">${btn('archive','Texas field archive','book-cover','link')}${btn('close','Understood','check','primary')}</div>`,'manual');
}
function credits(){
  return shell('Credits','Afterworld × OWB Texas','star',`
    <p>Original strategy game based on the supplied Texas scenario. The scenario and OWB Wiki supply the faction histories. The paintings depict anonymous field personnel and imagined events.</p>
    ${sub('Technology')}<p>Three.js r170 · Polylabel · tinyqueue · TopoJSON · ZzFX by Frank Force.</p>
    ${sub('Sound')}
    <p>Opening music by Markus Lindner · Spaghetti Western Theme (Orchestral) · CC BY 4.0, edited. Radio recordings courtesy of Library of Congress, National Jukebox, Internet Archive and OpenGameArt. Press T to tune in. Full credits are included in this file.</p>
    ${sub('Cartography')}<p>US Census via US Atlas · Natural Earth · Mapzen Terrain Tiles, USGS and contributing sources.</p>
    ${sub('Artwork & typography')}<p>Original illustrations generated with OpenAI. Sixteen playable models based on supplied artwork. The thirteen recruitable advisors are original guests. Heads use CC0 MakeHuman meshes. Terrain uses CC0 Poly Haven scans by Rob Tuytel. Game-icons.net glyphs by Lorc, Delapouite, sbed and Skoll under CC BY 3.0. Anton, Barlow, IBM Plex Mono and Tomorrow under the SIL Open Font License.</p>
    <small>Full license texts are embedded in this HTML file.</small>`,'small-panel');
}
export function panel(s,u){
  const pages={advisors,advisorHelp,moments,eden,node:nodePanel,council,condition,stormVault,field,model,code:codePanel,nations:catalog,archive,briefing,band:inspect,equipment,workshop,ideas,laws,vote,convoy:journey,route:(s,u)=>journey(s,u,true),
    attack:battle,goals,log:journal,crisis,ending,settings,save:savePanel,load:savePanel,help,credits};
  return pages[u.modal]?.(s,u)||'';
}
