import {LEGACIES,EDEN_STAGES} from '../sim/origins.mjs';
import {commandDock,drawerTitle} from './command-dock.mjs';
import {progress} from './council.mjs';
import {vaultAt} from '../sim/vault.mjs';
import {fieldDetails} from './field.mjs';
import {reports} from './reports.mjs';
import {icon,crest} from './icons.mjs';
import {ORIGINS,REGIONS,NODES,HOSTILES,isMutant,factionName,sites} from '../sim/canon_texas.mjs';
import {div,fmt,RES,STOCK} from '../sim/constants.mjs';
import {bandsOf,capital,explored,free,townAt,unity,pathTo} from '../sim/world.mjs';
import {forecast,ambushRisk} from '../sim/economy.mjs';
import {mood} from '../sim/bands.mjs';
import {power,defenses} from '../sim/combat.mjs';
import {explain} from '../sim/commands.mjs';
import {planJourney} from '../sim/journey.mjs';
import {warning} from './journey.mjs';
import {iconBtn,btn,esc,hint,chosen,command,pct,portrait,pad,signed,title,bname,resIcon,resLabel,status,meter} from './common.mjs';

function resources(s,t){
  const {gain,use}=forecast(s,t);
  return RES.map(k=>{
    const delta=gain[k]-use[k];
    const tip=sites(t.regionId)+' · '+title(k)+' '+fmt(t.stock[k])+'\nDaily production +'+fmt(gain[k])+'  /  Demand −'+fmt(use[k])+'\nNet '+signed(fmt(delta))+' per day before shipments, packs and orders.';
    return `<button class="resource" data-do="workshop" ${hint(tip)}>
      ${icon(resIcon[k])}<span><small>${title(k)}</small><b>${div(t.stock[k],10)} <em class="${delta<0?'bad':'good'}">${signed(fmt(delta))}</em></b></span>
    </button>`;
  }).join('');
}
function bandRail(s,u){
  const bands=bandsOf(s);
  return `<section class="plate roster ${bands.length>3?'compact':''}">
    <header>${icon('flag')}Survivor bands <small>${pad(bands.length)}</small>${iconBtn('council','three-friends','Meet the selected band · R')}</header>
    ${bands.map(b=>`<div class="roster-row ${b.id===u.band?'selected':''}">
      <button data-band="${b.id}" ${hint('Select '+b.name+' · '+status(b)+'\nHealth '+pct(b.health)+' · Motivation '+pct(b.motivation)+' · Pride '+pct(b.pride))}>
      ${portrait(b)}
      <span class="roster-copy">
        <strong>${esc(bname(b))}</strong>
        <span class="roster-meta">${icon('three-friends')}${b.pop}<i></i><span class="${b.motivation<500?'bad':''}">${mood(b)}</span></span>
        <span class="roster-status">${esc(status(b))}</span>
      </span>
      </button>
      <button class="inspect ${b.pledge?'sworn-mark':''}" data-inspect="${b.id}" ${hint(b.offers.length?'Choose a Custom':progress(b)||'Inspect band')} aria-label="Inspect ${esc(b.name)}">${b.offers.length?icon('star'):icon(b.pledge?'time':'next')}</button>
    </div>`).join('')}
  </section>`;
}
function mandate(s,u){
  const f=s.factions[s.player],d=s.dominion,a=unity(s);
  const steps=Object.keys(NODES).map(k=>'<i class="'+(a.nodes.includes(k)?'won':'')+'"></i>').join('');
  const goal=s.player==='shale'?'Texas dominion':'Provisional Republic';
  return `<button class="plate mandate" data-do="goals">
    <span class="kicker">${icon('star')} Campaign objective ${icon('next')}</span>
    <strong>${goal}</strong>
    <span class="progress-line"><span class="nodes">${steps}</span> ${a.nodes.length}/3 trade nodes</span>
    ${d.active?'<span class="bad">'+(d.tribute?'Tribute due · Day '+d.next:'Dominion mobilized')+'</span>':'<span class="muted">Hold for 30 days · '+a.days+'/30</span>'}
  </button>
  ${f.id==='eden'?'<button class="plate origin-perk" data-do="eden">'+icon('wheat')+'<span><b>'+EDEN_STAGES[f.eden]+'</b><small>G.E.C.K. · Stage '+(f.eden+1)+' / 5</small></span>'+icon('next')+'</button>':f.legacy?'<button class="plate origin-perk" data-do="goals">'+icon('star')+'<span><b>'+LEGACIES[f.legacy][0]+'</b><small>'+LEGACIES[f.legacy][1]+'</small></span></button>':''}`;
}
function sector(s,u,b){
  const id=u.region,r=REGIONS[id],f=s.factions[s.player],known=explored(f,id),area=s.regions[id];
  const t=known?townAt(s,id):null,own=t?.owner===s.player,here=b.regionId===id;
  const hostile=known&&((HOSTILES.includes(id)&&!area.cleared)||t&&f.wars.includes(t.owner));
  const cmd=(type,label,ic,cls='',extra={},tip='')=>command(s,{type,bandId:b.id,targetRegionId:id,...extra},label,ic,cls,tip);
  const path=pathTo(b.regionId,id,f);
  const trip=!here&&free(b)&&planJourney(s,b,path,{type:'Move'}),eta=trip?.days;
  const alert=warning(trip);
  const vault=known&&vaultAt(s,id);
  const category=!known?'Unsurveyed':own?id===f.capital?'Capital':'Settlement':t?'Trade settlement':r.ruin||area.wreck?'Pre-war ruin':hostile?'Hostile camp':'Surveyed';
  const title2=known?[r.node?'Trade node':null,r.river?r.river+' River':null].filter(Boolean).join(' · '):'Dust shroud';
  let details='',actions='';
  if(!known)details='<p>Send a band to reveal the terrain, salvage and local groups.</p>';
  else{
    if(t)details+='<div class="owner-line">'+crest(t.owner)+esc(factionName(t.owner))+'</div>';
    if(own&&id===ORIGINS[s.player].home&&ORIGINS[s.player].group!=='core'&&!ORIGINS[s.player].route&&ORIGINS[s.player].capital!==r.name)details+='<p class="seat-label">'+esc(ORIGINS[s.player].capital)+'</p>';
    const find=[r.ruin||(!t?r.minor:''),!vault&&area.wreck?'Collapsed depot':'',area.wanderer].filter(Boolean);
    if(find.length)details+='<p class="find">'+esc([...new Set(find)].join(' · '))+'</p>';
    if(reports(s).some(x=>x.site===id))details+=btn('archive','Field report','book-cover','link');
    if(vault)details+=btn('stormVault',({sealed:'Sealed storm vault',refuge:'Storm refuge',emptied:'Empty storm vault'})[vault],'barracks-tent','link');
    if(r.site&&(!here||!free(b)))details+=fieldDetails(s,id);
    else details+='<div class="info-line"><span>Salvage runs</span><b>'+area.salvage+'</b></div>';
    if(!own)details+='<div class="info-line"><span>Road ambush risk</span><b>'+ambushRisk(s,b,id)+'%</b></div>';
    if(t&&!own)details+='<div class="info-line"><span>Reputation</span><b>'+(f.relations[t.owner]||0)+'</b></div>';
    if(own&&t.queue)details+='<div class="info-line"><span>Workshop</span><b>'+t.queue.daysLeft+'d left</b></div>';
    if(!t&&STOCK.some(k=>area.cache[k]))details+='<div class="info-line" '+hint(STOCK.filter(k=>area.cache[k]>0).map(k=>resLabel(k)+' '+(RES.includes(k)?fmt(area.cache[k]):area.cache[k])).join(' · '))+'><span>Field cache</span><b>Available</b></div>';
  }
  if(!free(b)){
    actions='<div class="order-text">'+esc(status(b))+'<br>Next report in '+b.order.daysLeft+'d</div>'+meter(1000-Math.floor(b.order.daysLeft*1000/b.order.legDays));
  }else if(!here){
    if(alert)actions+='<button class="road-alert" data-do="route">'+icon('warn')+'<span>'+esc(alert)+' Review packs</span></button>';
    actions+=cmd('Move',(known?'Move band':'Explore')+(eta?' · '+eta+'d':''),'footsteps','primary',{},path?
      'Route via '+path.map(sites).join(' → ')+'\\n'+trip.fuel+' fuel · '+fmt(trip.pack.rations)+' rations and '+fmt(trip.pack.water)+' water projected.'+(alert?'\\n'+alert:''):'');
  }
  else{
    if(known&&r.site)actions+=btn('field',area.field?'Inspect site':'Field work & salvage','gear-hammer','primary');
    else if(known)actions+=cmd('Scavenge','Scavenge · 3d','gear-hammer','primary',{},'Recover gear and supplies. Loose goods stay in a field cache until collected.');
    actions+=btn('route','Choose destination','map');
    if(area.wanderer)actions+=cmd('Enlist','Recruit · 35 caps','three-friends');
    if(t&&!own&&isMutant(t.owner)&&!f.talks?.includes(t.owner))actions+=cmd('Parley','Parley · 3 water','water-drop','',{},'Give 3 water from your pack. Gain 15 reputation and hear the council.');
    if(t&&!own&&r.node)actions+=cmd('Charter',f.charters[id]?'Charter signed':'Sign charter','book-cover','','','Earn 25 reputation by trading, then return to sign.');
  }
  if(known&&(hostile||t&&!own)&&free(b))actions+=btn('attack','Assault · '+defenses(s,id,s.player).value+' defense','rifle','danger','Review forces before attacking',explain(s,{type:'Attack',bandId:b.id,targetRegionId:id}));
  if(known&&own)actions+=btn('workshop','Workshop','factory');
  if(known&&!here&&free(b))actions+=btn('convoy','Convoy or migration','truck');
  return `<section class="plate sector">
    <div class="region-info">
      <div class="kicker">${icon(known?'pin':'binoculars')} ${category} ${iconBtn('locate','target','Focus region')}</div>
      <h2>${esc(r.name)}</h2>
      ${title2?'<div class="biome">'+esc(title2)+'</div>':''}
      <div class="details">${details}</div>
    </div>
    <div class="orders">
      <div class="order-unit">${icon('flag')}${esc(bname(b))}<span ${hint('Effective combat strength with current equipment and mood')}>${icon('rifle')}${power(s,b)}</span></div>
      ${b.pledge?'<button class="promise-line" data-do="council">'+icon('time')+'<span>'+esc(progress(b))+'</span>'+icon('next')+'</button>':''}
      ${actions}
    </div>
  </section>`;
}
export function hud(s,u){
  const f=s.factions[s.player],o=ORIGINS[f.id],t=capital(s),b=chosen(s,u);
  if(!t||!b)return '';
  const ideas=f.ideas.filter(i=>i.unlocked&&!i.researched).length,customs=bandsOf(s).filter(x=>x.offers.length).length;
  const actions=[['band','Bands','three-friends',customs,'B'],['equipment','Equipment','rifle',0,'G'],
    ['convoy','Convoys','truck',0,'C'],['ideas','Ideas','light-bulb',ideas,'I'],['laws','Laws','scales',0,'L'],['log','Log','book-cover',0,'J']];
  return `<header class="hud-top">
    <button class="identity" aria-label="Center ${esc(o.name)}" data-do="home" ${hint('Center capital · Home')}>${crest(s.player)}<span><b>${esc(o.name.length>22?o.short:o.name)}</b><small>${esc(o.leader.replace('Adjutant General ','Gen. '))}</small></span></button>
    <div class="resources">${resources(s,t)}</div>
    <button class="weather" data-do="log" ${hint('Conditions across Texas. '+(s.weather.type==='Clear'?'Normal production.':s.weather.type==='Drought'?'Aquifers at one quarter yield.':'Shelter the bands or risk radiation damage.'))}>
      ${icon(s.weather.type==='Clear'?'sun':s.weather.type==='Drought'?'water-drop':'radioactive')}<span>${s.weather.type}<small>${s.weather.left?s.weather.left+' days left':'Texas'}</small></span>
    </button>
    <div class="top-tools">${iconBtn('audio',u.muted?'mute':'sound',u.muted?'Enable sound':'Mute sound')}${iconBtn('save','save','Save and load')}${iconBtn('settings','settings','Game menu')}</div>
  </header>
  <aside id="bands-drawer" class="hud-left ${u.tray==='bands'?'drawn':''}">${drawerTitle('Campaign')}${bandRail(s,u)}${mandate(s,u)}</aside>
  <aside id="orders-drawer" class="hud-right ${u.tray==='orders'?'drawn':''}">${drawerTitle('Orders')}${sector(s,u,b)}</aside>
  ${commandDock(s,u,b)}
  <div class="map-tools">
    <button class="square north" data-do="north" aria-label="Reset north" ${hint('Reset north · Shift-drag to orbit · V for diorama view')}>
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" stroke-opacity=".55"/>
        <g id="north-needle" style="transform-origin:16px 16px"><path d="M16 2 22 21 16 17 10 21Z" fill="currentColor"/><path d="M16 19 21 22 16 30 11 22Z" fill="currentColor" opacity=".45"/></g>
      </svg>
    </button>
    ${iconBtn('home','target','Center capital · Home')}${iconBtn('photo','camera','Diorama view · V')}${iconBtn('overview','expand','Texas overview · M')}${iconBtn('political','layers','Toggle political overlay','aria-pressed="'+u.political+'"')}${iconBtn('zoomIn','plus','Zoom in')}${iconBtn('zoomOut','minus','Zoom out')}
  </div>
  <button class="journal-ticker" data-do="log">${icon('radio-tower')}<span>Day ${s.log[0]?.day||1}</span><b>${esc(s.log[0]?.text)}</b>${icon('next')}</button>
  <footer class="hud-bottom">
    <nav>${actions.map(([id,name,glyph,n,key])=>`<button data-do="${id}" aria-label="${name}" ${hint(name+' · '+key)}>${icon(glyph)}${name}${n?'<i>'+n+'</i>':''}</button>`).join('')}</nav>
    <div class="time-row">
      <div class="today"><b>Day ${pad(s.day,3)}</b><small>${u.speed?'Running ×'+u.speed:'Paused'}</small></div>
      ${[0,1,2,4].map((v,i)=>`<button aria-label="${v?'Play at '+v+' times speed':'Pause'}" data-speed="${v}" class="${u.speed===v?'on':''}" ${hint(v?'Play ×'+v:'Pause · Space')}>${i===3?icon('fast')+icon('play'):icon(['pause','play','fast'][i])}</button>`).join('')}
      ${btn('day','Next day','skip','primary','Advance one day · Enter')}
    </div>
  </footer>`;
}
