// Synthetic worst cases for typography and layout only. These states never
// enter a live campaign or the shipped game.
import {newGame} from '../src/sim/state.mjs';
import {GEAR_KEYS,CUSTOMS,NEEDS,inventory} from '../src/sim/constants.mjs';
import {proposals} from '../src/sim/pledges.mjs';
import {MOMENTS} from '../src/sim/moments.mjs';
import {store} from '../src/ui/storage.mjs';
import {vaultAt} from '../src/sim/vault.mjs';
import {FIELD} from '../src/sim/field.mjs';
import {fieldDesign} from '../src/sim/ideas.mjs';
import {REGIONS,REGION_IDS,FACTIONS,NODES} from '../src/sim/canon_texas.mjs';
import {EVENTS,crisisFor} from '../src/sim/crises.mjs';
import {bandsOf,capital,createBand,leaders} from '../src/sim/world.mjs';
import {hud} from '../src/ui/hud.mjs';
import {panel} from '../src/ui/panels.mjs';
import {sprite} from '../src/ui/icons.mjs';
import {reports} from '../src/ui/reports.mjs';

const main=document.getElementById('main'),modal=document.getElementById('overlay');
document.body.insertAdjacentHTML('afterbegin',sprite());
document.body.classList.add('playing','crt');
const fixtures=[];
const add=(name,f)=>fixtures.push([name,f]);
function draw(s,dialog='',params={}){
  const u={region:s?.factions[s.player].capital,band:s?bandsOf(s)[0].id:'',modal:dialog,tab:'',page:0,theme:'amber',...params};
  main.innerHTML=s?hud(s,u):'';
  modal.classList.toggle('visible',!!dialog);
  modal.dataset.modal=dialog;
  modal.innerHTML=dialog?panel(s,u):'';
}
for(const {id} of MOMENTS)for(const resume of [false,true])add('Moment '+id+(resume?' resume':''),()=>{
  store('moment',resume?JSON.stringify({state:{player:'tex_bos',day:365}}):'');
  draw(null,'moments',{tab:id});
});
add('Moment files',()=>draw(null,'load'));
for(const situation of ['near','away','low','remote','town'])for(const tab of ['','refuge','emptied','open','stripped','map']){
  add('Vault '+situation+' '+(tab||'sealed'),()=>{
    const s=newGame(2077,'shale'),[b]=bandsOf(s);
    const region=REGION_IDS.find(id=>vaultAt(s,id));
    s.factions.shale.seen.push(region);
    if(situation!=='away'&&situation!=='remote')b.regionId=region;
    if(situation==='low')b.gear.fuel=0;
    if(situation==='town')capital(s).regionId=region;
    if(['open','stripped'].includes(tab))s.regions[region].vault=tab==='open'?'refuge':'emptied';
    draw(s,tab==='map'?'':'stormVault',{region,tab});
  });
}
for(const tab of NEEDS)for(const origin of ['tex_bos','eden','choir']){
  add('Motivation '+tab+' '+origin,()=>{
    const s=newGame(2077,origin),[a,b]=bandsOf(s);
    const crew=origin==='choir'?a:b;
    crew.resentment=874;crew.hunger=2;crew.health=542;
    s.weather.type=tab==='hydration'?'Drought':'Rad-storm';
    const site=REGIONS[crew.regionId].links[0];
    s.factions[origin].seen.push(site);s.regions[site].raid=3;
    draw(s,'condition',{tab,band:crew.id});
  });
}
for(const detail of ['auto','full','battery'])add('Graphics '+detail,()=>{
  draw(newGame(2077,'eden'),'settings',{detail});
});
for(let chapter=0;chapter<6;chapter++)add('Manual '+chapter,()=>{
  draw(newGame(2077,'tex_bos'),'help',{tab:String(chapter)});
});
add('Credits',()=>draw(null,'credits'));
for(const id of Object.keys(EVENTS))for(const lean of [true,false]){
  add('Crisis '+id+(lean?' · empty stores':''),()=>{
    const s=newGame(2077,id.startsWith('opening_')?id.slice(8):'tex_bos');
    if(lean)capital(s).stock=inventory();
    s.day=292;s.crisis=crisisFor(s,id);draw(s,'crisis');
  });
}
for(const f of reports(null))add('Archive '+f.title,()=>draw(null,'archive',{file:f.title}));
for(const region of REGION_IDS)add('Field orders '+region,()=>{
  const s=newGame(2077,'eden'),b=bandsOf(s)[0];
  s.factions.eden.seen=REGION_IDS;
  b.regionId=region;
  draw(s,'',{region});
});
for(const type of Object.keys(FIELD))for(const tab of ['Restore','Strip','restored','stripped','town','collect','ship']){
  add(type+' · '+tab,()=>{
    const s=newGame(2077,'eden'),f=s.factions.eden,b=bandsOf(s)[0];
    const region=REGION_IDS.find(id=>REGIONS[id].site===type);
    f.seen=REGION_IDS;
    s.day=290;
    const a=s.regions[region];
    for(const k in a.cache)a.cache[k]=1419;
    if(tab==='collect'||tab==='ship')return draw(s,'convoy',{region,dest:region,tab,cargo:'scrap'});
    if(tab!== 'town')b.regionId=region;
    else capital(s).regionId=region;
    if(!['Restore','Strip'].includes(tab))a.field={status:tab==='town'?'restored':tab,day:150,sponsor:'eden'};
    b.isDominated=true;
    draw(s,'field',{region,tab});
  });
}
for(const theme of ['amber','green','contrast'])for(const tab of ['ship','collect','migrate','route']){
  add('Long trip '+theme+' '+tab,()=>{
    const s=newGame(),b=bandsOf(s)[0],region='fort_hancock';
    document.body.dataset.theme=theme;
    b.pack={rations:0,water:1};b.gear.fuel=2;
    b.pledge={key:'law-2-1',day:210,due:225,count:3};s.day=223;
    s.factions.tex_bos.seen=REGION_IDS;
    const a=s.regions[region];
    for(const k in a.cache)a.cache[k]=13407;
    a.field={day:104,status:'restored',sponsor:'tex_bos'};
    draw(s,tab==='route'?'route':'convoy',{region,tab,dest:region,abandon:true,cargo:'water'});
  });
}
for(const id of FACTIONS)for(const slot of [0,1]){
  add('Hear '+id+' '+slot,()=>{
    const s=newGame(2077,id),b=bandsOf(s)[slot];
    b.lastPledge={day:7,key:'law-2-1',kept:false};s.day=266;
    draw(s,'council',{band:b.id});
  });
  add('Keep '+id+' '+slot,()=>{
    const s=newGame(2077,id),b=bandsOf(s)[slot];
    b.pledge={key:proposals(s,b)[0].key,day:216,due:235,count:0};s.day=230;
    draw(s,'council',{band:b.id});
  });
}
// A third Eden band, a late-stage G.E.C.K. and a fresh dispatch once
// overlapped at exactly 1366 × 768. Exercise the whole screen together.
add('Eden dispatch at year end',()=>{
  const s=newGame(6191,'eden'),f=s.factions.eden;
  createBand(s,'eden-new',s.player,f.capital,['Frontier Couriers','Frontier Mercantile','Convoy Runners',24,'Caravaneer',[14,1,0,3,12,6,4]]);
  f.eden=4;s.day=365;s.dominion.active=true;
  s.log.unshift({day:365,text:'A new trade caravan from Dallas reached Junction with fuel and medicine.',kind:'trade'});
  draw(s,'',{tools:true,intel:f.capital});
});
for(const id of FACTIONS)add('Full roster '+id,()=>{
  const s=newGame(2077,id),f=s.factions[id];
  for(const [i,r] of Object.values(s.regions).filter(x=>x.wanderer).entries()){
    createBand(s,id+'-new-'+i,id,f.capital,[r.wanderer,'Frontier Mercantile','Convoy Runners',24,'Caravaneer',[14,1,0,3,12,6,4]]);
  }
  if(!['tex_bos','alamo','austin','shale','lon_star'].includes(id))f.legacy='pumps';
  s.day=300;s.dominion.active=true;s.dominion.tribute=true;s.dominion.next=326;
  for(const key of ['water','rations','scrap','caps'])capital(s).stock[key]=12345;
  s.log[0].day=s.day;
  draw(s,'',{intel:f.capital,tools:true});
});
for(const slot of [0,1,2,3])for(const choice of [0,1,2]){
  add('Ballot '+slot+' '+choice,()=>{
    const s=newGame(2077,'tex_bos');
    createBand(s,'third',s.player,'dallas',['Frontier Couriers','Frontier Mercantile','Convoy Runners',24,'Caravaneer',[14,1,0,3,12,6,4]]);
    draw(s,'vote',{tab:slot+':'+choice});
  });
}
for(const theme of ['amber','green','contrast'])for(const dialog of ['band','ideas','laws','goals','convoy','ending','attack','equipment','workshop','log','route']){
  add(theme+' '+dialog,()=>{
    const s=newGame(2077,'eden'),f=s.factions.eden,b=bandsOf(s)[0];
    s.day=365;f.seen=REGION_IDS;f.eden=4;f.legacy='science';
    Object.assign(s.dominion,{active:true,tribute:true,next:391});
    f.ideas.push(fieldDesign('depots'),fieldDesign('reclamation'));
    for(const idea of f.ideas)Object.assign(idea,{unlocked:true,source:'Fort Sam Houston Medical Depot',day:150});
    b.pledge={key:'law-2-1',day:350,due:365,count:5};
    b.customs=Object.keys(CUSTOMS).map(id=>({id,level:3}));b.traumas=['Broken Promise','Ambushed','Exiled','Survived Famine','Rad-Scarred','Broke the Siege','G.E.C.K. Restored'];
    for(const k of GEAR_KEYS)b.gear[k]=0;
    s.log=Array.from({length:8},(_,i)=>({day:365-i,regionId:'austin',text:'The council at Austin accepted water. Reputation +15.',kind:'trade'}));
    if(dialog==='ending')s.result={cause:'year',day:365,winner:'eden',victory:true,ranking:leaders(s)};
    document.body.dataset.theme=theme;
    draw(s,dialog,{region:'austin',dest:'houston',tab:dialog==='convoy'?'migrate':'',abandon:true});
  });
}
for(const theme of ['amber','green','contrast']){
  for(const tab of ['council','battles']){
    add(theme+' journal '+tab,()=>{
      const s=newGame(),choices=Object.values(EVENTS).flatMap(e=>e.choices.map((c,i)=>({id:e.id,index:i,chars:c.detail.length+c.label.length})));
      s.history=choices.sort((a,b)=>a.chars-b.chars).map(c=>({id:c.id,day:340,choice:c.index}));
      s.battles=Array.from({length:12},(_,i)=>({day:365-i,regionId:'dallas',attacker:'tex_bos',defender:'territories',attack:1042,defense:1235,won:i%2===1}));
      document.body.dataset.theme=theme;draw(s,'log',{tab});
    });
  }
}
for(const origin of FACTIONS)add('Objectives '+origin,()=>{
  const s=newGame(2077,origin);
  s.day=365;s.dominion.active=true;s.dominion.tribute=true;s.dominion.next=392;
  s.factions[origin].legacy='council';
  draw(s,'goals');
});
for(const node of Object.keys(NODES))for(const phase of ['survey','trade','study','visit','short','signed','local','rival','busy','hostile']){
  add('Trade '+node+' '+phase,()=>{
    const s=newGame(2077,'rose'),f=s.factions.rose,b=bandsOf(s)[0],t=s.towns.find(t=>t.regionId===node);
    if(phase!=='survey')f.seen=[...REGION_IDS];
    if(phase==='rival')s.factions.lon_star.charters[node]=t.owner;
    if(phase==='hostile')f.wars.push(t.owner);
    if(phase==='busy')b.order={type:'Move',targetRegionId:node,daysLeft:2,legDays:3,route:[node]};
    if(['visit','short','signed','study','local'].includes(phase)){
      f.relations[t.owner]=31;
      const tech=f.ideas.find(i=>i.id==='convoys');tech.unlocked=true;tech.researched=phase!=='study';
      if(phase==='short')capital(s).stock.caps=2;
      if(phase==='local')b.regionId=node;
      if(phase==='signed')f.charters[node]=t.owner;
    }
    draw(s,'node',{node});
  });
}
window.layout={names:fixtures.map(([n])=>n),load:i=>fixtures[i][1]()};
