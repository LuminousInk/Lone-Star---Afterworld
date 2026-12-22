import {EXTRAS,LEGACIES} from './origins.mjs';
import {ORIGINS} from './canon_texas.mjs';
import {U,div,clamp,law,makeSlot} from './constants.mjs';
import {bandsOf,capital,log,remember,declareWar} from './world.mjs';
import {roll} from './rng.mjs';
import {pride} from './bands.mjs';
import {trigger} from './ideas.mjs';

const option=(label,detail,effects,bandTrustDeltas={},spawnBandOrWar=null)=>({label,detail,effects,bandTrustDeltas,spawnBandOrWar});
const event=(id,title,canonContext,triggerCondition,...choices)=>({id,title,canonContext,triggerCondition,choices});
export const EVENTS={
  signal:event('signal','A voice in the West',
    'Törni wants access to the Houston Space Center to contact the Western Brotherhood. The Houston Rockets answer to their own governing body. Who should hold the transmitter?',
    'Salvage the Houston Space Center',
    option('Share the uplink','Spend 12 scrap. Gain 30 reputation in Houston and 10 trust.',{scrap:-12,houston:30,loyalty:10}),
    option('Give Törni priority','Gain 4 laser rifles and 20 Alamo reputation. Lose 8 trust.',{laserRifles:4,alamo:20,loyalty:-8})),
  depot:event('depot','The Fort Hood manifests',
    'The recovered manifests list conventional arms alongside experimental equipment. A second expedition can bring back one load before the tunnels close.',
    'Scavenge the military reservation',
    option('Haul out the ammunition','Add 28 ammo and 6 scrap rifles to the capital.',{ammo:28,scrapRifles:6}),
    option('Preserve the prototypes','Add 3 suits to the capital. Each band earns 16 Pride.',{powerArmor:3,pride:16},{'Relic Preservers':12})),
  broadcast:event('broadcast','A signal from KXII',
    'The Tubeheads want to put a television in every camp they visit. Mr. Entertainment has offered your bands a place on his weekly program, if the council will pay for the mast.',
    'Meet the Tubeheads',
    option('Raise the signal mast','Spend 10 scrap. Gain 18 standing and 10 trust.',{scrap:-10,standing:18,loyalty:10}),
    option('Trade for spare parts','Gain 12 scrap and 6 caps.',{scrap:12,caps:6})),
  battlewagon:event('battlewagon','Tracks in the dust',
    'A Battlewagon has passed through. The Ironmongers build these machines in captured Texan Arms Association factories. The tracks lead toward a convoy route.',
    'Encounter an Ironmongers patrol',
    option('Warn the caravans','Spend 5 fuel. Gain 25 Lone Star reputation and 20 Pride.',{fuel:-5,lon_star:25,pride:20}),
    option('Strip the discarded tracks','Gain 21 scrap. Convoy runners lose 14 trust.',{scrap:21},{'Convoy Runners':-14})),
  gas:event('gas','The Carthage gas fields',
    'The Carthaginians have turned the town’s gas reserves into a power grid and a protection racket. Accepting a fuel shipment means paying the gang.',
    'Reach Carthage',
    option('Pay for the shipment','Spend 15 caps for 30 fuel. Lawkeepers lose 10 trust.',{caps:-15,fuel:30},{'Lawkeepers':-10}),
    option('Refuse the deal','Gain 10 trust and 12 standing.',{loyalty:10,standing:12})),
  orthodoxy:event('orthodoxy','The price of purity',
    'Kathrine Törni demands that the Brotherhood seal its stores against outsiders. Rusk’s scribes say one open workshop could equip half the road to Abilene.',
    'Brotherhood leadership dispute',
    option('Seal the armory','Gain 3 suits. Scribes lose 12 trust. Törni gains influence.',{powerArmor:3,alamo:20,follow:'inspection'},{'Brotherhood Orthodoxy':18,'Relic Preservers':-12}),
    option('Back Rusk’s compact','Spend 12 scrap. Civic bands gain 18 trust. The purists will return.',{scrap:-12,tex_bos:20,follow:'petition'},{'Civic Builders':18,'Brotherhood Orthodoxy':-14})),
  inspection:event('inspection','The sealed stores',
    'The Alamo Chapter asks for the serials from every recovered suit. Complying will delay the next patrol. Refusal will strain the chapter’s loyalty.',
    'The armory was sealed',
    option('Share the records','Gain 20 reputation with the Alamo and 6 trust.',{alamo:20,loyalty:6}),
    option('Keep local control','Receive 16 ammo. Orthodox bands lose 15 trust.',{ammo:16},{'Brotherhood Orthodoxy':-15})),
  petition:event('petition','A vote on the compact',
    'Scribes and sentries have put their names to Rusk’s plan. They want an elected mayor at the head of the council. Törni has asked for a veto.',
    'Rusk’s compact was endorsed',
    option('Call an election','Adopt Elected Mayors. Gain 12 caps and 15 standing.',{council:1,caps:12,standing:15}),
    option('Honor the veto','Traditionalists gain 15 trust. Civic bands lose 10.',{alamo:20},{'Brotherhood Orthodoxy':15,'Civic Builders':-10})),
  crusher:event('crusher','Crusher’s ultimatum',
    'In Austin, Lieutenant Crusher has put the Nightkin on alert. He wants Mayor Keats to open the city to Shale. The next order may split the Unity.',
    'Discontent among super mutants',
    option('Stand with Mayor Keats','Spend 10 ammo. Civic bands gain 18 trust. Shale becomes hostile.',{ammo:-10,austin:25,follow:'assembly'},{'Civic Builders':18,'Attis Remnants':-15},'shale'),
    option('Give Crusher a hearing','Receive 10 fuel. Attis veterans gain trust. Keats loses standing.',{fuel:10,shale:25,standing:-10},{'Attis Remnants':22,'Civic Builders':-14})),
  assembly:event('assembly','The Austin assembly',
    'Keats asks whether the vote that checked Crusher also protects ghouls and mutants on your side of the river.',
    'Keats kept the council',
    option('Write it into law','Adopt Full Citizens. Add 8 trust and 20 Austin reputation.',{status:0,loyalty:8,austin:20}),
    option('Leave it to the bands','Keep current laws. Gain 20 scrap. Lose 10 trust.',{scrap:20,loyalty:-10})),
  ambush:event('ambush','Blood on I-20',
    'A broken transmission from Lone Star places the Hand Gang at Sweetwater. Cho Bang can pay their toll, but the next caravan will face the same guns.',
    'A trade road is under threat',
    option('Send an armed escort','Spend 8 ammo. Clear Sweetwater and gain 20 Pride per band.',{ammo:-8,clear:'sweetwater',pride:20,lon_star:25},{'Lawkeepers':10,'Civic Defenders':10}),
    option('Buy safe passage','Spend 16 caps. Gain 16 water. The Hand Gang may ask again.',{caps:-16,water:16,follow:'toll'},{'Frontier Mercantile':15,'Lawkeepers':-10})),
  toll:event('toll','A second toll',
    'The Hand Gang took the caps and put another barricade on I-20. Lone Star’s lawmen want the road back.',
    'The convoy paid for passage',
    option('Break the barricade','Spend 10 ammo. Clear Sweetwater. Gain 15 Pride.',{ammo:-10,clear:'sweetwater',pride:15}),
    option('Turn back','Lose 12 standing. Save the supplies.',{standing:-12})),
  union:event('union','The Texas Economic Union Charter',
    'Edward J. Rusk and Cho Bang want a common charter for the Dallas and Lone Star markets. The caravans need an escort. Both delegations are asking the bands to pay for it.',
    'Make contact between Dallas and Lone Star',
    option('Underwrite the charter','Spend 18 caps. Gain 25 reputation with Dallas and Lone Star. Merchants will ask to supervise the roads.',
      {caps:-18,tex_bos:25,lon_star:25,follow:'board'},{'Frontier Mercantile':15,'Brotherhood Orthodoxy':-8}),
    option('Keep the tolls local','Collect 16 caps. Lose 15 reputation with both markets. Traders may call a boycott.',
      {caps:16,tex_bos:-15,lon_star:-15,follow:'boycott'},{'Lawkeepers':10,'Frontier Mercantile':-12})),
  board:event('board','Who guards the Union?',
    'The first freight is rolling on I-20. Cho Bang wants the caravan crews to elect their own watch. The Brotherhood has already drawn up patrol orders.',
    'The council underwrote the charter',
    option('Let the crews elect a watch','Gain 14 trust and 12 Lone Star reputation. Spend 4 ammo.',{loyalty:14,lon_star:12,ammo:-4}),
    option('Call in the patrols','Gain 5 laser rifles and 12 Dallas reputation. Riders lose 10 trust.',{laserRifles:5,tex_bos:12},{'Convoy Runners':-10})),
  boycott:event('boycott','The empty stalls',
    'The trade guilds have stopped unloading. The council can refund the tolls or ask its own bands to move the freight.',
    'The council retained the tolls',
    option('Refund the guilds','Spend 16 caps. Restore 15 reputation with both markets.',{caps:-16,tex_bos:15,lon_star:15}),
    option('Use local crews','Spend 6 fuel. Earn 16 Pride and lose 5 trust.',{fuel:-6,pride:16,loyalty:-5})),
  vault:event('vault','A sealed FEV cache',
    'Behind the blast door at DFW Vault-Tec Regional HQ, the band has found a sealed cache marked FEV. The council has one chance to decide its fate.',
    'Vault scavenged',
    option('Destroy the cache','Gain 12 trust and 18 standing. Nothing goes to the vats.',{loyalty:12,standing:18},{'Relic Preservers':-14}),
    option('Claim it for the arsenal','Gain 32 ammo and 4 suits. Lose 18 trust. Expect fallout.',{ammo:32,powerArmor:4,loyalty:-18,follow:'quarantine'},{'Raider Brutality':28})),
  quarantine:event('quarantine','A locked infirmary',
    'The band that opened the vault wants its wounded moved away from the recovered stores. The medics need supplies.',
    'The cache was retained',
    option('Release the Med-Stims','Spend 5 Med-Stims. Each band heals 18 health.',{medStims:-5,health:18}),
    option('Keep the quarantine','Bands lose 10 health and remember the exposure.',{health:-10,memory:'Rad-Scarred'})),
  calix:event('calix','CALIX requests access',
    'At Fort Stockton, the Shop-Tec terminal CALIX offers Shale a list of routes into Austin. The Vats Overseers would rather have its help with dwindling reserves.',
    'Shale’s opening council',
    option('Open the eastern road','Gain 24 fuel. Austin becomes hostile.',{fuel:24,pride:14},{'Raider Brutality':14},'austin'),
    option('Restore the reserves','Gain 45 water and 20 rations. The veterans lose 10 trust.',{water:45,rations:20},{'Attis Supremacy':-10})),
  dissent:event('dissent','An empty council seat',
    'A band refuses its orders. Its survivors point to the council seat and ask what a promise of equal standing is worth without a vote.',
    'A band is losing trust',
    option('Seat the dissenters','Transfer the council seat to the least loyal. End their coercion.',{seat:true,loyalty:12}),
    option('Enforce martial discipline','Dominate the least loyal band. Receive 12 ammo and risk mutiny.',{dominate:true,ammo:12})),
  drought:event('drought','The last full cistern',
    'The pump is drawing grit. A convoy is waiting at the gates with enough water to keep the camps working, at a price.',
    'Drought',
    option('Buy the water','Spend 18 caps. Gain 60 water.',{caps:-18,water:60}),
    option('Share the reserve','Gain 12 trust and 15 Pride. Lose 8 water.',{water:-8,loyalty:12,pride:15})),
  storm:event('storm','Under a copper sky',
    'A rad-storm has cut the road. A salvage crew is still outside the walls. The watch can lead them home or close the gates.',
    'Rad-storm',
    option('Send out the watch','Spend 4 Med-Stims. Gain 22 scrap and 18 Pride.',{medStims:-4,scrap:22,pride:18}),
    option('Seal the gates','Gain 8 water. Lose 8 trust.',{water:8,loyalty:-8})),
  dominion:event('dominion','The price of submission',
    'Shale’s Army is moving east. From the Shop-Tec terminal at Fort Stockton, CALIX broadcasts a demand to every trade node. Submit to Shale and pay tribute, or prepare for war.',
    'Dominion mobilization',
    option('Refuse Shale','Declare war. Gain 18 Pride. Take Fort Stockton to break the Dominion.',{resist:true,pride:18},{},'shale'),
    option('Accept the tribute','Owe 20 caps every 30 days. Gain a reprieve. Lose 12 trust.',{submit:true,loyalty:-12})),
  coalition:event('coalition','Rusk’s last offer',
    'The Texan Brotherhood has rallied a coalition around Dallas. Edward J. Rusk demands that Shale yield the roads. CALIX is waiting for an answer.',
    'The Brotherhood mobilizes',
    option('March on Dallas','Declare war. Gain 18 Pride. Capture Dallas to scatter the coalition.',{resist:true,pride:18},{},'tex_bos'),
    option('Pay the indemnity','Send 20 caps every 30 days. Lose 12 trust.',{submit:true,loyalty:-12}))
};
// Extended origins follow the same two-branch crisis contract. Each
// choice changes an immediate stock or mood and leaves a lasting policy.
for(const [id,o] of Object.entries(EXTRAS)){
  const p=o.opening;
  const branch=([label,key])=>{
    const [,detail,effects]=LEGACIES[key];
    const immediate=Object.entries(effects).map(([k,v])=>(v>0?'+':'')+v+' '+(({medStims:'Med-Stims',scrapRifles:'scrap rifles',scrapBikes:'bikes',laserRifles:'laser rifles',powerArmor:'armor suits',loyalty:'trust'})[k]||k)).join(', ');
    return option(label,detail+'. '+immediate+'.',{...effects,legacy:key});
  };
  const key='opening_'+id;
  EVENTS[key]=event(key,p.title,p.question,o.name+' opening council',branch(p.left),branch(p.right));
}
export function crisisReason(s,choice){
  if(!choice)return 'Select a listed response.';
  const t=capital(s);if(!t)return 'The capital is lost.';
  for(const [k,v] of Object.entries(choice.effects)){
    if(v<0&&Object.hasOwn(t.stock,k)&&t.stock[k]<(k==='scrap'||k==='water'||k==='rations'||k==='caps'?U(-v):-v))return 'Needs '+(-v)+' '+k+' in the capital.';
  }
  return '';
}
export function crisisFor(s,id){
  const e=structuredClone(EVENTS[id]);
  if(e.choices.every(c=>crisisReason(s,c))){
    e.choices.push(option('Endure the shortage','The stores cannot cover either plan. Lose 10 health and 15 trust.',{health:-10,loyalty:-15}));
  }
  return e;
}
function launch(s,id){
  const e=EVENTS[id];if(!e||s.crisis||s.history.some(x=>x.id===id))return false;
  s.crisis=crisisFor(s,id);
  s.factions[s.player].stats.crises++;
  log(s,s.player,e.title+'.','crisis');return true;
}
export function resolveCrisis(s,index){
  const e=s.crisis,c=e.choices[index],x=c.effects,f=s.factions[s.player],t=capital(s);
  const bands=bandsOf(s).sort((a,b)=>a.needs.trust-b.needs.trust);
  for(const [k,v] of Object.entries(x)){
    if(Object.hasOwn(t.stock,k))t.stock[k]+=(['caps','rations','water','scrap'].includes(k)?U(v):v);
    if(ORIGINS[k]||k==='houston')f.relations[k]=(f.relations[k]||0)+v;
  }
  if(x.legacy)f.legacy=x.legacy;
  if(x.council!=null)f.laws[1]=makeSlot(1,x.council);
  if(x.status!=null)f.laws[2]=makeSlot(2,x.status);
  if(x.clear){s.regions[x.clear].cleared=true;s.regions[x.clear].threat=0}
  if(x.follow)s.effects.push({due:s.day+14+roll(s,'events',7),type:x.follow});
  if(x.submit){s.dominion.tribute=true;s.dominion.next=s.day+30}
  if(x.resist){s.dominion.tribute=false;s.dominion.next=s.day+12}
  if(x.seat){f.council=bands[0].id;bands[0].isDominated=false;bands[0].resentment=0}
  if(x.dominate)bands[0].isDominated=true;
  if(c.spawnBandOrWar&&c.spawnBandOrWar!==s.player)declareWar(s,s.player,c.spawnBandOrWar);
  for(const b of bands){
    const change=U((x.loyalty||0)+b.coreNorms.reduce((n,k)=>n+(c.bandTrustDeltas[k]||0),0));
    b.loyalty=clamp(b.loyalty+change,-450,450);b.needs.trust=clamp(b.needs.trust+change);
    b.health=clamp(b.health+U(x.health||0));b.privilege=clamp(b.privilege+U(x.standing||0),-300,400);
    if(x.pride)pride(s,b,x.pride,'guard');
    if(x.memory)remember(b,x.memory);
  }
  log(s,s.player,e.title+' · '+c.label+'.','crisis');
  s.history.push({id:e.id,day:s.day,choice:index,label:c.label});s.crisis=null;
}
export function climate(s){
  const w=s.weather;
  if(w.left>0&&--w.left===0){
    for(const f of Object.values(s.factions))if(f.alive)trigger(s,f.id,'weather',w.type);
    log(s,s.player,w.type+' passed. Normal conditions restored.','weather');
    w.type='Clear';w.next=s.day+27+roll(s,'events',22);
  }
  if(s.day===w.next){
    w.type=roll(s,'events',2)?'Drought':'Rad-storm';w.left=7+roll(s,'events',6);
    log(s,s.player,w.type+' forecast for '+w.left+' days.','weather');
  }
}
export function events(s){
  const d=s.dominion,player=s.player,f=s.factions[player];
  if(!d.active&&s.day>=d.day){
    d.active=true;d.next=s.day+12;
    if(s.factions[d.id].alive){
      const t=capital(s,d.id);
      const works=Math.min(100,div(t.stock.scrap,10));
      t.stock.scrap-=U(works);
      t.stock.ammo+=50;t.stock.fuel+=32;t.guard+=55+4*works;
      log(s,player,ORIGINS[d.id].name+' fortified its capital with '+works+' scrap.','danger');
      return launch(s,player==='shale'?'coalition':'dominion');
    }
  }
  if(d.active&&d.tribute&&s.day>=d.next){
    const t=capital(s);d.next=s.day+30;
    if(t.stock.caps>=U(20)){t.stock.caps-=U(20);log(s,player,'Tribute paid · 20 caps.','trade')}
    else {d.tribute=false;d.next=s.day+6;declareWar(s,player,d.id);log(s,player,'Tribute default. The Dominion is marching.','danger')}
  }
  if(s.day>=6&&launch(s,({tex_bos:'orthodoxy',lon_star:'ambush',alamo:'orthodoxy',austin:'crusher',shale:'calix'})[player]||'opening_'+player))return;
  while(s.effects.some(x=>x.due<=s.day)){
    const item=s.effects.splice(s.effects.findIndex(e=>e.due<=s.day),1)[0];
    if(launch(s,item.type))return;
  }
  if(bandsOf(s).some(b=>b.needs.trust<300||b.motivation<420)&&launch(s,'dissent'))return;
  if(s.weather.type!=='Clear'&&launch(s,s.weather.type==='Drought'?'drought':'storm'))return;
  if(f.seen.includes('austin')&&!['shale','crusher','austin'].includes(player)&&launch(s,'crusher'))return;
  if(f.seen.includes('dallas')&&f.seen.includes('abilene')&&
    s.factions.tex_bos.alive&&s.factions.lon_star.alive&&launch(s,'union'))return;
  if(player!=='hand'&&(f.seen.includes('sweetwater')||s.day>=47&&f.seen.includes('abilene')))launch(s,'ambush');
}
