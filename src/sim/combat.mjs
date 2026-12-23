import {bonus as officeBonus} from './legends.mjs';
import {clamp,div,level,knows,law,GEAR,idle} from './constants.mjs';
import {HOSTILES,sites,isMutant,factionName} from './canon_texas.mjs';
import {townAt,bandsOf,log,remember,declareWar,resettle,severCharters,capital} from './world.mjs';
import {roll} from './rng.mjs';
import {trigger} from './ideas.mjs';
import {pride} from './bands.mjs';
export function shortages(b){
  const g=b.gear;
  const missing=[];
  if(g.scrapRifles+g.laserRifles>0&&!g.ammo)missing.push('ammo');
  if(g.powerArmor+g.scrapBikes>0&&!g.fuel)missing.push('fuel');
  return missing;
}
export function power(s,b,defense=false,enemy=null){
  const g=b.gear,f=s.factions[b.factionId];
  const lasers=Math.min(b.pop,g.laserRifles),scrap=Math.min(b.pop-lasers,g.scrapRifles);
  const weapons=lasers*GEAR.laserRifles.power+scrap*GEAR.scrapRifles.power;
  const suits=Math.min(g.powerArmor,b.pop);
  const armor=div(suits*GEAR.powerArmor.power*(100+(f.legacy==='drill'?25:0)+20*level(b,'drill')+(b.prominentLeader.trait==='Paladin'?12:0)),100);
  const base=b.pop*(isMutant(f.id)?4:2)+(b.factionId==='feast'?b.pop*6:0)+weapons+armor+Math.min(g.scrapBikes,b.pop)*2;
  const will=b.isDominated?Math.max(620,b.motivation):b.motivation;
  const training=defense?officeBonus(s,'duelist',f.id):
    weapons&&g.ammo?officeBonus(s,'mohawk',f.id):0;
  const bonus=defense?(knows(f,'doctrine')?15:0):((f.legacy==='raiding'?15:0)+level(b,'raider')*10+(law(f,'warlord')?12:0)+(b.prominentLeader.trait==='Warlord'?12:0));
  let strength=div(base*(500+div(b.health,2))*(400+div(will*6,10))*(100+bonus+training-(f.id==='eden'&&!f.eden?18:0)+(isMutant(enemy)&&g.ammo&&knows(f,'heavy')?35:0)),100000000)
    +(defense?level(b,'sentinel')*35:0);
  // Each exhausted supply needed by this loadout applies its own 45% penalty.
  for(const item of shortages(b))strength=div(strength*55,100);
  return strength;
}
function spend(s,b){
  if(b.gear.scrapRifles+b.gear.laserRifles)b.gear.ammo=Math.max(0,b.gear.ammo-4);
  if(b.gear.powerArmor||b.gear.scrapBikes)b.gear.fuel=Math.max(0,b.gear.fuel-(knows(s.factions[b.factionId],'armor')?1:2));
  b.inCombat=6;b.rest=4;
}
function casualty(s,b,lost){
  const protectedPct=b.gear.fuel?Math.min(60,div(b.gear.powerArmor*100,b.pop)):0;
  b.pop=Math.max(0,b.pop-div(b.pop*(lost?22:5)*(100-protectedPct),10000)-(lost?2:0));
  b.health=clamp(b.health-(lost?295:95));b.motivation=clamp(b.motivation-(lost?120:-60));
  if(lost){
    remember(b,'Defeated');
    for(const key of ['scrapRifles','laserRifles','powerArmor','scrapBikes'])b.gear[key]-=div(b.gear[key],6);
  }
  if(b.pop<10||!b.health)b.pop=0;
  spend(s,b);
}
export function defenses(s,region,actor){
  const t=townAt(s,region),r=s.regions[region];
  const militia=(HOSTILES.includes(region)&&!r.cleared)?135:0;
  if(!t||t.owner===actor)return {value:militia,defenders:[]};
  const defenders=bandsOf(s,t.owner).filter(b=>b.regionId===region&&!b.order.route);
  const walls=(t.buildings.includes('walls')?95:0)+(s.factions[t.owner]?.legacy==='watch'?55:0);
  return {value:militia+t.guard+walls+defenders.reduce((sum,b)=>sum+power(s,b,true,actor),0),defenders};
}
export function resolveBattle(s,b,origin){
  const loc=b.regionId,t=townAt(s,loc),r=s.regions[loc],f=s.factions[b.factionId];
  const enemy=t?.owner||loc,other=s.factions[enemy];
  if(t?.owner===f.id||!t&&r.cleared)return;
  if(t)declareWar(s,f.id,enemy);
  const {value,defenders}=defenses(s,loc,f.id);
  const attack=power(s,b,false,enemy);
  let won=attack*(81+roll(s,'battle',40))>=value*(81+roll(s,'battle',40));
  if(isMutant(enemy))trigger(s,f.id,'mutants',sites(loc));
  if(other&&isMutant(f.id))trigger(s,enemy,'mutants',sites(loc));
  r.raid=7;casualty(s,b,!won);
  if(!b.pop)won=false;
  for(const d of defenders){
    casualty(s,d,won);
    if(!won){pride(s,d,52,'battle');remember(d,'Held the Line')}
  }
  if(won){
    f.stats.victories++;f.renown+=18;
    if(other)other.stats.defeats++;
    r.cleared=true;r.threat=3;pride(s,b,75,'battle');remember(b,'Broke the Siege');
    if(t){
      severCharters(s,loc);t.owner=f.id;t.guard=28;t.damage=9;t.queue=null;
      resettle(s,enemy);
      for(const d of defenders){
        if(!other?.capital)d.pop=0;
        else {d.regionId=other.capital;d.order=idle()}
      }
    }
  }else{
    f.stats.defeats++;if(other){other.stats.victories++;other.renown+=9}
    b.regionId=origin!==loc?origin:f.capital;
    pride(s,b,23,'battle');
    if(t)t.guard=Math.max(18,t.guard-24);
  }
  const involved=f.id===s.player||enemy===s.player;
  if(involved){
    const victory=(f.id===s.player)===won;
    const text=factionName(f.id)+(won?' took ':' withdrew from ')+sites(loc)+' · '+attack+' vs '+value+' ('+factionName(enemy)+').';
    s.battles.unshift({day:s.day,regionId:loc,won:victory,attack,defense:value,attacker:f.id,defender:enemy});
    s.battles.length=Math.min(s.battles.length,12);
    log(s,s.player,text,victory?'battle':'danger',loc);
  }
}
