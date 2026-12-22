// Canon identities are from section 3 of the supplied scenario. Geographic names
// below the faction level are real places. Region links are overland game routes.
import {TRAILS} from './trails.mjs';
import {RECORDS} from './registry.mjs';
import {EXTRAS,START_TAGS} from './origins.mjs';
export const ORIGINS = {
  tex_bos: {
    name:'Texan Brotherhood', short:'Brotherhood', leader:'Edward J. Rusk', home:'dallas',
    color:'#ffb642', glyph:'winged-sword', specialty:'Power armor',
    briefing:'Elder Rhombus brought the Brotherhood east to fight Attis. Rusk wants to build a republic with Lone Star. Kathrine Törni would keep the chapter’s technology under lock and key. Your first patrol can look for the vault in Fort Worth or head south to Waco.',
    tension:'Unite Texas without losing the Brotherhood to its purists.',
    bands:[
      ['Paladin Patrol "Iron Spur"','Brotherhood Orthodoxy','Lawkeepers',31,'Paladin', [10,12,8,3,28,14,5]],
      ['Dallas Tech-Scribes','Relic Preservers','Civic Builders',26,'Scribe', [12,2,0,1,12,5,8]]
    ]
  },
  lon_star: {
    name:'Lone Star', short:'Lone Star', leader:'Cho Bang', home:'abilene',
    color:'#63ccbc',glyph:'justice-star',specialty:'Trade wealth',
    briefing:'Survivors from Vault 39 and Dyess helped rebuild Abilene. Cho Bang now trades with Dallas. Between Lone Star and the western markets, the Hand Gang waits on I-20. Salvage Dyess before committing the Guild to the road.',
    tension:'Keep the Texas Economic Union supplied through the Hand Gang blockade.',
    bands:[
      ['I-20 Caravan Guild','Frontier Mercantile','Convoy Runners',39,'Caravaneer',[17,0,0,9,20,24,4]],
      ['Lone Star Lawmen','Civic Defenders','Wasteland Pragmatists',29,'Marshal',[24,3,1,6,26,14,6]]
    ]
  },
  alamo: {
    name:'Alamo Chapter',short:'Alamo',leader:'Kathrine Törni',home:'san_antonio',
    color:'#a6bafa',glyph:'military-fort',specialty:'Elite knights',
    briefing:'Törni took the traditionalists to the Alamo. They have power armor and too few hands to repair it. Fort Sam Houston is close. Decide what the chapter will share when Edward J. Rusk calls for a common charter.',
    tension:'Guard pre-war technology with the smallest force in Texas.',
    bands:[
      ['Alamo Knights','Brotherhood Orthodoxy','Fortress Defenders',22,'Paladin',[3,16,13,2,34,18,7]],
      ['Fort Sam Salvage Scribes','Relic Preservers','Wasteland Scavengers',17,'Medic',[12,3,1,2,14,8,12]]
    ]
  },
  austin: {
    name:'Unity of Austin', short:'Unity',leader:'Mayor Keats',home:'austin',
    color:'#bacf72',glyph:'three-friends',specialty:'Mutant scouts',
    briefing:'Mayor Keats rebuilt Austin for humans and mutants alike. Lieutenant Crusher lost the election and still wants the city. Send the Nightkin to Fort Hood or trade south with the Alamo.',
    tension:'Keep a shared democracy alive as Lieutenant Crusher courts Shale.',
    bands:[
      ['Austin Civic Mutants','Mutant Solidarity','Civic Builders',43,'Diplomat',[20,3,1,3,20,12,9]],
      ['Nightkin Peacekeepers','Attis Remnants','Stealth Scouts',28,'Scout',[18,5,2,6,24,12,6],'Lieutenant Crusher']
    ]
  },
  shale: {
    name:"Shale's Army",short:"Shale",leader:'Shale',home:'stockton',
    color:'#f0775b',glyph:'skull-crossed-bones',specialty:'Assault strength',
    briefing:'Shale, once a commander under Attis, is gathering the scattered army at Fort Stockton. CALIX, the Shop-Tec terminal, has marked the road east. Reach the Colorado or the markets of Lone Star before Rusk can bring the trade nodes together.',
    tension:'Break Rusk’s coalition or bring the trade nodes under your command.',
    bands:[
      ['Attis Warband Veterans','Attis Supremacy','Raider Brutality',52,'Warlord',[29,5,4,6,32,16,5]],
      ['Stockton Vats Overseers','Mutant Solidarity','Attis Remnants',34,'Medic',[15,7,2,3,20,9,12],'CALIX']
    ]
  }
};
export const CORE=Object.keys(ORIGINS);
for(const id of CORE){
  const tag=START_TAGS[id];
  ORIGINS[id]={...RECORDS[tag],...ORIGINS[id],tag,id,group:'core'};
}
Object.assign(ORIGINS,EXTRAS);
export const FACTIONS=Object.keys(ORIGINS);
export const liveFactions=player=>CORE.includes(player)?CORE:[...CORE,player];
export const OUTPOSTS=['eden','ironmongers','taa','assassin','carbon','cypher','los','lubbock','pecos','carthage','lodge','pursuant','tubeheads'];
// Staging areas for irregular regional visitors. The major trade nodes and
// the eight named ruins never move. Camps and ruined supply caches do.
export const VISITORS={bayou:['victoria','corpus','brownsville'],baggers:['dalhart','guadalupe','alpine'],
  choctaw:['lufkin','texarkana','beaumont']};
export const isMarketSite=(region,owner)=>!!NODES[region]||OUTPOSTS.some(id=>ORIGINS[id].home===region)||
  !!(owner&&VISITORS[owner]?.includes(region));
export const NODES={dallas:'Dallas–Fort Worth',abilene:'Lone Star (Abilene)',austin:'Austin',san_antonio:'San Antonio (The Alamo)',houston:'Houston'};
export const RUINS={
  space:'Houston Space Center (JSC)',hood:'Fort Hood Military Reservation',
  amarillo:'Los (Amarillo Ruins)',worth:'DFW Vault-Tec Regional HQ',
  sam:'Fort Sam Houston Medical Depot',waco:'Waco Railhead',
  galveston:'Galveston Petro-Docks',dyess:'Dyess Strategic Airfield'
};
export const MILITARY=['hood','sam','dyess'];
export const MINORS={sweetwater:'Hand Gang',odessa:'Ironmongers',denton:'Tubeheads',carthage:'Carthage',texarkana:'Texarkana / Patrolmen',beaumont:'Gator Maws',houston:'Houston Rockets'};
export const HOSTILES=['sweetwater','odessa','beaumont'];
export const RIVER_IDEAS=['Colorado','Trinity','Brazos','Rio Grande'];
// [id, map label, longitude, latitude, river, links not already defined]
const points = [
  ['dalhart','Dalhart',-102.52,36.06,'','amarillo pampa'],
  ['pampa','Pampa',-100.96,35.54,'','amarillo childress'],
  ['amarillo','Amarillo',-101.83,35.21,'','lubbock childress'],
  ['childress','Childress',-100.20,34.42,'Red','wichita lubbock abilene'],
  ['wichita','Wichita Falls',-98.49,33.91,'Red','denton worth abilene'],
  ['lubbock','Lubbock',-101.86,33.57,'','odessa midland sweetwater'],
  ['el_paso','El Paso',-106.46,31.76,'Rio Grande','guadalupe alpine'],
  ['guadalupe','Guadalupe Mountains',-104.85,31.87,'','pecos odessa'],
  ['alpine','Alpine',-103.66,30.36,'','pecos stockton bigbend'],
  ['bigbend','Big Bend',-103.26,29.34,'Rio Grande','stockton delrio'],
  ['pecos','Pecos',-103.49,31.42,'','stockton odessa'],
  ['stockton','Fort Stockton',-102.88,30.89,'','odessa midland junction delrio'],
  ['odessa','Odessa',-102.37,31.85,'','midland'],
  ['midland','Midland',-102.07,32.00,'','sweetwater junction'],
  ['sweetwater','Sweetwater',-100.40,32.47,'','dyess abilene junction'],
  ['dyess','Dyess',-99.88,32.40,'','abilene brownwood'],
  ['abilene','Abilene',-99.73,32.45,'','brownwood worth eastland'],
  ['eastland','Eastland',-98.82,32.40,'','worth brownwood waco'],
  ['brownwood','Brownwood',-98.99,31.71,'','hood junction'],
  ['denton','Denton',-97.13,33.21,'','worth dallas paris'],
  ['worth','Fort Worth',-97.33,32.75,'Trinity','dallas waco'],
  ['dallas','Dallas',-96.80,32.78,'Trinity','paris carthage waco'],
  ['paris','Paris',-95.55,33.66,'Red','texarkana carthage'],
  ['texarkana','Texarkana',-94.08,33.39,'','carthage'],
  ['carthage','Carthage',-94.34,32.16,'','lufkin'],
  ['waco','Waco',-97.15,31.55,'Brazos','hood lufkin houston austin'],
  ['hood','Killeen',-97.76,31.13,'','austin'],
  ['lufkin','Lufkin',-94.73,31.34,'','houston beaumont'],
  ['junction','Junction',-99.77,30.49,'','austin delrio san_antonio'],
  ['austin','Austin',-97.74,30.27,'Colorado','san_antonio sam houston'],
  ['delrio','Del Rio',-100.89,29.37,'Rio Grande','san_antonio laredo'],
  ['san_antonio','San Antonio',-98.49,29.42,'','sam laredo corpus victoria'],
  ['sam','Fort Sam Houston',-98.44,29.47,'','victoria houston'],
  ['houston','Houston',-95.37,29.76,'','space beaumont victoria'],
  ['beaumont','Beaumont',-94.12,30.08,'','space'],
  ['space','Clear Lake',-95.09,29.56,'','galveston'],
  ['galveston','Galveston',-94.86,29.29,'','victoria'],
  ['victoria','Victoria',-97,28.80,'Guadalupe','corpus'],
  ['laredo','Laredo',-99.50,27.51,'Rio Grande','corpus mcallen'],
  ['corpus','Corpus Christi',-97.41,27.79,'','mcallen brownsville'],
  ['mcallen','McAllen',-98.23,26.20,'Rio Grande','brownsville'],
  ['brownsville','Brownsville',-97.50,25.94,'Rio Grande','']
];
export const SEATS=points.map(r=>r[0]);
export const BACKCOUNTRY=TRAILS.map(r=>r[0]);
const network=[...points,...TRAILS];
export const REGIONS=Object.fromEntries(network.map(([id,name,lon,lat,river,,site])=>[id,{id,name,lon,lat,river,site:site||null,
  node:NODES[id]||null,ruin:RUINS[id]||null,minor:MINORS[id]||null, links:[]}]));
for(const [id,,,,,others] of network) for(const to of others.split(' ').filter(Boolean)){
  REGIONS[id].links.push(to); REGIONS[to].links.push(id);
}
export const REGION_IDS=Object.keys(REGIONS);
export const HIGHWAYS={
  'I-20':'pecos odessa midland sweetwater dyess abilene eastland worth dallas carthage',
  'I-35':'laredo san_antonio sam austin waco worth denton',
  'I-10':'el_paso alpine stockton junction san_antonio sam houston beaumont'
};
export const sites=id=>REGIONS[id].name;
export const factionName=id=>ORIGINS[id]?.name??MINORS[id]??'Independent';
export const isMutant=id=>id==='austin'||id==='shale'||id==='odessa'||id==='ironmongers'||id==='crusher';
