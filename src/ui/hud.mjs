import {guideTip} from './guide.mjs';
import {showdown,campaignText} from './endgame.mjs';
import {LEGACIES,EDEN_STAGES} from '../sim/origins.mjs';
import {supplyStrip} from './supply-strip.mjs';
import {commandDock,drawerTitle} from './command-dock.mjs';
import {counter,grille,illustration} from './mechanism.mjs';
import {progress} from './council.mjs';
import {vaultAt} from '../sim/vault.mjs';
import {fieldDetails} from './field.mjs';
import {reports} from './reports.mjs';
import {icon,crest} from './icons.mjs';
import {ORIGINS,REGIONS,HOSTILES,isMutant,factionName,sites} from '../sim/canon_texas.mjs';
import {fmt,RES,STOCK} from '../sim/constants.mjs';
import {bandsOf,capital,explored,free,townAt,unity,pathTo} from '../sim/world.mjs';
import {ambushRisk} from '../sim/economy.mjs';
import {mood} from '../sim/bands.mjs';
import {contactReady,legendIds} from '../sim/legends.mjs';
import {power,defenses} from '../sim/combat.mjs';
import {explain} from '../sim/commands.mjs';
import {planJourney} from '../sim/journey.mjs';
import {warning} from './journey.mjs';
import {iconBtn,btn,esc,hint,chosen,command,pct,portrait,bname,resLabel,status,meter} from './common.mjs';

function bandRail(s,u){
  const bands=bandsOf(s);
  return `<section aria-label="Survivor bands" class="plate roster ${bands.length>3?'compact':''}">
    ${bands.map(b=>`<div class="roster-row ${b.id===u.band?'selected':''}">
      <button data-band="${b.id}" ${hint('Select '+b.name+' · '+status(b)+'\n'+b.pop+' people · '+mood(b)+'\nHealth '+pct(b.health)+' · Motivation '+pct(b.motivation)+' · Pride '+pct(b.pride))}>
      ${portrait(b)}
      <span class="roster-copy">
        <strong>${esc(bname(b))}</strong>
        <span class="roster-status ${b.motivation<500?'bad':''}">${b.offers.length?'Choose a Custom':b.motivation<500?mood(b)+' · '+sites(b.regionId):esc(status(b))}</span>
      </span>
      </button>
      <button class="inspect ${b.pledge?'sworn-mark':''}" data-inspect="${b.id}" ${hint(b.offers.length?'Choose a Custom':progress(b)||'Inspect band')} aria-label="Inspect ${esc(b.name)}">${b.offers.length?icon('star'):icon(b.pledge?'time':'next')}</button>
    </div>`).join('')}
  </section>`;
}
function mandate(s){
  const f=s.factions[s.player],a=unity(s);
  const {mandate:goal,alert:urgent}=showdown(s);
  const summary=a.nodes.length>=3?'Hold for 30 days · '+a.days+'/30':a.nodes.length+'/3 trade nodes';
  const perk=(key,glyph,name,info)=>`<button class="plate origin-perk" data-do="${key}" ${hint(info)}>
    ${icon(glyph)}<span><b>${esc(name)}</b><small>${esc(info)}</small></span>${icon('next')}
  </button>`;
  return `<button class="plate mandate" data-do="goals" ${hint('Campaign objective · '+goal+'\n'+summary+' · '+a.days+' days held')}>
    ${icon('star')}
    <span><strong>${goal}</strong><small class="${urgent?'bad':''}">${urgent||summary}</small></span>
    ${icon('next')}
  </button>
  ${f.id==='eden'?perk('eden','wheat',EDEN_STAGES[f.eden],'G.E.C.K. · Stage '+(f.eden+1)+' of 5'):
    f.legacy?perk('goals','flag',...LEGACIES[f.legacy]):''}`;
}
function sector(s,u,b){
  const id=u.region,r=REGIONS[id],f=s.factions[s.player],known=explored(f,id),area=s.regions[id];
  const t=known?townAt(s,id):null,own=t?.owner===s.player,here=b.regionId===id;
  const hostile=known&&((HOSTILES.includes(id)&&!area.cleared)||t&&f.wars.includes(t.owner));
  const cmd=(type,label,ic,cls='',extra={},tip='')=>command(s,{type,bandId:b.id,targetRegionId:id,...extra},label,ic,cls,tip);
  const path=pathTo(b.regionId,id,f);
  const trip=!here&&free(b)&&planJourney(s,b,path,{type:'Move'}),eta=trip?.days;
  const alert=warning(trip);
  const travel=trip?(trip.fuel?trip.fuel+' fuel'+(trip.foot?' + walking':''):'On foot'):'';
  const duration=eta?' · '+eta+(eta===1?' day':' days'):'';
  const vault=known&&vaultAt(s,id);
  const category=!known?'Unsurveyed':own?id===f.capital?'Capital':'Settlement':t?'Trade settlement':r.ruin||area.wreck?'Pre-war ruin':hostile?'Hostile camp':'Surveyed';
  const title2=known?[r.node?'Trade node':null,r.river?r.river+' River':null].filter(Boolean).join(' · '):'';
  let details='',actions='',findings='';
  if(known){
    if(t&&!own)findings+='<div class="owner-line">'+crest(t.owner)+esc(factionName(t.owner))+'</div>';
    if(own&&id===ORIGINS[s.player].home&&ORIGINS[s.player].group!=='core'&&!ORIGINS[s.player].route&&ORIGINS[s.player].capital!==r.name)details+='<p class="seat-label">'+esc(ORIGINS[s.player].capital)+'</p>';
    const find=[r.ruin||(!t?r.minor:''),!vault&&area.wreck?'Collapsed depot':'',area.wanderer].filter(Boolean);
    if(find.length)findings+='<p class="find">'+esc([...new Set(find)].join(' · '))+'</p>';
    if(reports(s).some(x=>x.site===id))details+=btn('archive','Field report','book-cover','link');
    if(vault)findings+=btn('stormVault',({sealed:'Sealed storm vault',refuge:'Storm refuge',emptied:'Empty storm vault'})[vault],'barracks-tent','link');
    if(r.site&&(!here||!free(b)))findings+=fieldDetails(s,id);
    else details+='<div class="info-line"><span>Salvage runs</span><b>'+area.salvage+'</b></div>';
    if(!own)findings+='<div class="info-line"><span>Road ambush risk</span><b>'+ambushRisk(s,b,id)+'%</b></div>';
    if(t&&!own)details+='<div class="info-line"><span>Reputation</span><b>'+(f.relations[t.owner]||0)+'</b></div>';
    if(own&&t.queue)findings+='<div class="info-line"><span>Workshop</span><b>'+t.queue.daysLeft+'d left</b></div>';
    if(!t&&STOCK.some(k=>area.cache[k]))findings+='<div class="info-line" '+hint(STOCK.filter(k=>area.cache[k]>0).map(k=>resLabel(k)+' '+(RES.includes(k)?fmt(area.cache[k]):area.cache[k])).join(' · '))+'><span>Field cache</span><b>Available</b></div>';
  }
  if(!free(b)){
    actions='<div class="order-text">'+esc(status(b))+'<br>Next report in '+b.order.daysLeft+'d</div>'+meter(1000-Math.floor(b.order.daysLeft*1000/b.order.legDays));
  }else if(!here){
    if(alert)actions+='<button class="road-alert" data-do="route">'+icon('warn')+'<span>'+esc(alert)+' Review packs</span></button>';
    if(u.guide?.page==='survey'&&!known&&trip){
      actions+='<div class="guide-cost">'+icon('wheat')+' Left on arrival (est.) · '+fmt(trip.pack.rations)+' rations and '+fmt(trip.pack.water)+' water.</div>';
    }
    actions+=cmd('Move',(known?'Move band':'Explore')+duration,'footsteps','primary',{},path?
      'Route via '+path.map(sites).join(' → ')+'\\n'+trip.fuel+' fuel · '+fmt(trip.pack.rations)+' rations and '+fmt(trip.pack.water)+' water left on arrival (est.).'+(alert?'\\n'+alert:''):'');
  }
  else{
    if(known&&r.site)actions+=btn('field',area.field?'Inspect site':'Field work & salvage','gear-hammer','primary');
    const home=own&&s.day===1&&!r.site;
    if(home)actions+=btn('route','Choose destination','map','primary');
    if(known&&!r.site)actions+=cmd('Scavenge','Scavenge · 3 days','gear-hammer',home?'':'primary',{},'Recover gear and supplies. Loose goods stay in a field cache until collected.');
    if(!home)actions+=btn('route','Choose destination','map');
    if(area.wanderer)actions+=cmd('Enlist','Recruit · 35 caps','three-friends');
    if(t&&!own&&isMutant(t.owner)&&!f.talks?.includes(t.owner))actions+=cmd('Parley','Parley · 3 water','water-drop','',{},'Give 3 water from your pack. Gain 15 reputation and hear the council.');
    if(t&&!own&&r.node)actions+=cmd('Charter',f.charters[id]?'Charter signed':'Sign charter','book-cover','','','Earn 25 reputation by trading, then return to sign.');
  }
  if(known&&(hostile||t&&!own)&&free(b))actions+=btn('attack','Assault · '+defenses(s,id,s.player).value+' defense','rifle','danger','Review forces before attacking',explain(s,{type:'Attack',bandId:b.id,targetRegionId:id}));
  if(known&&own)actions+=btn('workshop','Workshop','factory');
  if(known&&!here&&free(b))actions+=btn('convoy','Convoy or migration','truck');
  const info=[category,title2].filter(Boolean).join(' · ');
  const expanded=u.intel===id;
  return `<section class="plate sector ${trip&&!known?'survey':''}" aria-label="Orders for ${esc(bname(b))}">
    <div class="region-info">
      <div class="region-title">
        <h2>${esc(r.name)}</h2>${iconBtn('locate','target','Center on '+r.name)}
      </div>
      ${details?`<button class="region-summary" data-do="intel" aria-controls="region-details" aria-expanded="${expanded}">
        <span>${esc(info)}</span>${icon('next')}
      </button>`:`<span class="region-summary">${known?esc(info):'Uncharted'+(travel?' · '+travel:'')}</span>`}
      ${findings?'<div class="findings">'+findings+'</div>':''}
      ${details?`<div id="region-details" class="details" ${expanded?'':'hidden'}>${details}</div>`:''}
    </div>
    <div class="orders">
      <button class="order-unit" data-do="council" ${hint('Meet '+b.name+' · R\nStrength with current equipment and mood · '+power(s,b))}>
        ${icon('three-friends')}${esc(bname(b))}<span>${icon('rifle')}${power(s,b)}</span>
      </button>
      ${b.pledge?'<button class="promise-line" data-do="council">'+icon('time')+'<span>'+esc(progress(b))+'</span>'+icon('next')+'</button>':''}
      ${actions}
    </div>
  </section>`;
}
export function fieldGuide(s,u){
  if(!u.guide||u.modal||u.tray||u.tools)return '';
  const lesson=guideTip(s,u.guide);
  if(!lesson)return '';
  const {title,body,caption,icon:mark,number,count}=lesson;
  return `<aside class="field-coach" data-topic="${u.guide.page}" aria-label="Campaign tutorial">
    <div class="coach-panel" aria-live="polite">
      <div class="coach-header"><span>Tutorial ${number>count?'complete':number+' / '+count}</span>
        ${iconBtn('guide:off','close','End tutorial')}</div>
      <h2 tabindex="-1">${esc(title)}</h2>
      <p>${esc(body)}</p>
      ${btn(u.guide.page==='travel'&&u.guide.focused?'day':'guide:try',esc(caption),mark,'coach-action')}
    </div>
  </aside>`;
}
export function hud(s,u){
  const f=s.factions[s.player],o=ORIGINS[f.id],t=capital(s),b=chosen(s,u);
  if(!t||!b)return '';
  const pace=u.pace||u.speed||1,next=pace===4?1:pace*2;
  const weapon=b.gear.laserRifles?'laserRifles':b.gear.scrapRifles?'scrapRifles':b.gear.powerArmor?'powerArmor':'ammo';
  const playing=u.speed>0,ready=playing||bandsOf(s).some(b=>!free(b));
  const ideas=f.ideas.filter(i=>i.unlocked&&!i.researched).length,customs=bandsOf(s).filter(x=>x.offers.length).length;
  const leads=legendIds.filter(id=>!s.advisors?.roster[id]&&contactReady(s,id)).length;
  const actions=[['band','Bands','three-friends',customs,'B'],['equipment','Equipment','rifle',0,'G'],
    ['convoy','Convoys','truck',0,'C'],['workshop','Workshop','factory'],['ideas','Ideas','light-bulb',ideas,'I'],
    ['laws','Laws','scales',0,'L'],['advisors','Advisors','radio-tower',leads,'N'],['goals','Goals','star'],
    ['log','Log','book-cover',0,'J'],['help','Field manual','help',0,'H']];
  return `<header class="hud-top">
    <button class="identity" aria-label="Center ${esc(o.name)}" data-do="home" ${hint(o.name+' · '+o.leader+'\nCenter capital · Home')}>${crest(s.player)}<span><b>${esc(o.name.length>22?o.short:o.name)}</b></span></button>
    ${supplyStrip(s,u,t)}
    <div class="top-tools">
    <div class="map-tools">
    <button class="view-options" data-do="tools" aria-label="Map controls" aria-expanded="${!!u.tools}" aria-controls="camera-options" ${hint('Map, labels and camera')}>
      ${icon(u.tools?'close':'map')}<span>Map</span>
    </button>
    ${iconBtn('photo','camera','Diorama view · V')}
    <div id="camera-options" class="flyout" ${u.tools?'':'hidden'}>
    <button class="map-mode map-fold" data-do="tools" aria-label="Close map controls">${icon('close')}Close</button>
    <button class="map-mode" data-do="overview">${icon('expand')}Texas overview</button>
    <button class="map-mode" data-do="home">${icon('home')}Center capital</button>
    <button class="map-mode" data-do="photo">${icon('camera')}Photo mode</button>
    <button class="map-mode" data-do="labels" aria-pressed="${!!u.labels}">${icon('pin')}All labels ${icon('check')}</button>
    <button class="map-mode" data-do="political" aria-pressed="${!!u.political}">${icon('layers')}Political borders ${icon('check')}</button>
    <div class="map-zoom">
    <button class="square north" data-do="north" aria-label="Reset north" ${hint('Reset north · Shift-drag to orbit · V for diorama view')}>
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" stroke-opacity=".55"/>
        <g id="north-needle" style="transform-origin:16px 16px"><path d="M16 2 22 21 16 17 10 21Z" fill="currentColor"/><path d="M16 19 21 22 16 30 11 22Z" fill="currentColor" opacity=".45"/></g>
      </svg>
    </button>
    ${iconBtn('zoomOut','minus','Zoom out')}${iconBtn('zoomIn','plus','Zoom in')}
    </div></div></div>
    ${iconBtn('radio','receiver','Texas Radio · T')}${iconBtn('save','save','Save and load')}${iconBtn('settings','settings','Game menu')}
    </div>
  </header>
  <aside id="bands-drawer" class="hud-left ${u.tray==='bands'?'drawn':''}">${drawerTitle('Bands')}${bandRail(s,u)}${mandate(s)}</aside>
  <aside id="orders-drawer" class="hud-right ${u.tray==='orders'?'drawn':''}">${drawerTitle('Orders')}${sector(s,u,b)}</aside>
  <footer class="hud-bottom">
    ${commandDock(s,u,b)}
    <button class="nav-toggle" aria-label="Manage campaign" aria-controls="campaign-menu" aria-expanded="${u.tray==='nav'}" data-do="tray:nav">
      ${icon(u.tray==='nav'?'close':'more')}Manage${ideas+customs?'<i>'+(ideas+customs)+'</i>':''}
    </button>
    <nav id="campaign-menu" aria-label="Campaign" class="flyout ${u.tray==='nav'?'menu-open':''}">${actions.map(([id,name,glyph,n,key])=>`<button data-do="${id}" aria-label="${name}" ${hint(name+(key?' · '+key:'')+(id==='advisors'&&leads?' · '+leads+' available to recruit':''))}>${icon(glyph)}${name}${key?'<kbd>'+key+'</kbd>':''}${n?'<i>'+n+'</i>':''}</button>`).join('')}
      ${s.day>1&&s.log[0]?`<button class="latest-note" data-do="log">${icon('radio-tower')}<span>${esc(campaignText(s,s.log[0].text))}</span></button>`:''}
    </nav>
    ${grille()}
    <button class="holster" data-do="armory" aria-label="Open equipment" aria-keyshortcuts="G" ${hint('Equipment · G\n'+bname(b))}>
      ${illustration(weapon)}<span class="weapon-count">×${b.gear[weapon]}</span>
    </button>
    <div class="time-row">
      <div class="today${playing?' running':''}"><b>Day ${counter(s.day,3)}</b><small>${u.speed?'Running':'Paused'}</small></div>
      <button class="transport${ready?' active':''}" aria-label="${playing?'Pause':'Play'}" aria-keyshortcuts="Space" data-speed="${u.speed?0:pace}" ${hint((u.speed?'Pause':'Play')+' · Space')}><i class="plunger" aria-hidden="true"></i>${icon(playing?'pause':'play')}<span>${playing?'Pause':'Play'}</span></button>
      <button class="pace" data-do="pace" aria-label="Change speed to ${next}×" ${hint('Clock · '+pace+'×\nClick for '+next+'× · Scroll or press 1, 2, 4')}><span>${pace}×</span></button>
      ${btn('day','Next day','skip','advance','Advance one day · Enter')}
    </div>
  </footer>${fieldGuide(s,u)}`;
}
