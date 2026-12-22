// Each extended start is a local expedition through Texas. The registry stores
// sourced identity and seat separately from its on-map staging area and units.
import {RECORDS} from './registry.mjs';

const profiles={
  watch:['Lawkeepers','Fortress Defenders',29,'Marshal',[20,3,1,2,25,12,6]],
  patrol:['Civic Defenders','Wasteland Pragmatists',27,'Marshal',[21,2,1,5,23,13,5]],
  independent:['Civic Builders','Frontier Mercantile',32,'Diplomat',[17,0,0,3,18,10,7]],
  carers:['Civic Builders','Relic Preservers',21,'Medic',[9,2,0,1,14,7,12]],
  trade:['Frontier Mercantile','Convoy Runners',34,'Caravaneer',[17,0,0,8,18,22,5]],
  riders:['Convoy Runners','Wasteland Pragmatists',26,'Caravaneer',[20,0,0,7,22,17,6]],
  scouts:['Stealth Scouts','Wasteland Scavengers',23,'Scout',[16,2,0,4,19,14,5]],
  scholars:['Relic Preservers','Civic Builders',21,'Scribe',[9,4,0,1,15,8,9]],
  salvagers:['Wasteland Scavengers','Relic Preservers',24,'Scribe',[13,2,0,3,18,10,7]],
  raiders:['Raider Brutality','Wasteland Pragmatists',35,'Warlord',[24,1,1,4,24,14,4]],
  raiders2:['Wasteland Scavengers','Raider Brutality',25,'Scout',[18,1,0,6,19,11,5]],
  oldGuard:['Fortress Defenders','Relic Preservers',24,'Paladin',[11,8,4,2,24,16,6]],
  vanguard:['Fortress Defenders','Raider Brutality',36,'Warlord',[26,2,2,4,28,13,4]],
  mutants:['Mutant Solidarity','Attis Remnants',36,'Warlord',[23,3,3,4,23,14,6]],
  mutantTech:['Attis Remnants','Wasteland Scavengers',26,'Scribe',[14,4,2,4,18,13,7]],
  hunt:['Wasteland Pragmatists','Stealth Scouts',26,'Scout',[17,1,0,6,19,16,4]],
  strike:['Stealth Scouts','Raider Brutality',24,'Scout',[19,2,0,8,24,22,3]]
};
export const LEGACIES={
  council:['Open council','+10 trust target for every band',{loyalty:7,standing:7}],
  clinic:['Field medicine','+1 daily health recovery',{medStims:8,health:4}],
  fields:['Food security','+1.5 daily rations in every town',{rations:20,standing:5}],
  pumps:['Clean water','+2 water per town, even in drought',{water:24,loyalty:4}],
  watch:['Garrison duty','+55 settlement defense',{ammo:20,pride:12}],
  escort:['Protected roads','−15 points of ambush risk',{scrapBikes:4,fuel:12}],
  traders:['Trade houses','+1.5 caps per settlement each day',{caps:28}],
  foundry:['Heavy industry','+1.2 scrap per settlement each day',{scrap:18}],
  lines:['Assembly lines','Workshop orders finish a day sooner',{scrapRifles:9,ammo:12}],
  science:['Field studies','Research finishes two days sooner',{scrap:8,caps:10}],
  raiding:['Shock tactics','+15% attack power',{ammo:28,loyalty:-6}],
  forage:['Fieldcraft','+35% field foraging',{rations:12,pride:16}],
  drill:['Armored drill','+25% effective armor strength',{powerArmor:3,fuel:10}],
  salvage:['Salvage crews','+30% salvage yield',{laserRifles:3,pride:12}]
};
export const EXTRAS={};
function origin(id,tag,short,home,route,accent,glyph,specialty,profile,first,second,tension,briefing,title,question,left,right){
  const r=RECORDS[tag], [a,b]=profile.split(' ');
  const civilian=['independent','carers','scholars','trade','patrol'].includes(a);
  const militant=['raiders','strike','vanguard','mutants'].includes(a);
  const doctrine=militant?[1,2,1,1]:a==='trade'?[0,1,0,2]:civilian?[0,1,0,0]:[1,0,0,1];
  const bands=[[first,...profiles[a]],[second,...profiles[b]]];
  for(const band of bands)band[5]=band[5].slice();
  EXTRAS[id]={...r,id,tag,short,home,route,color:'#'+accent,glyph,specialty,doctrine,bands,tension,briefing,
    opening:{title,question,left,right},group:r.kind?'alternate':route?'expedition':'texas',profiles:[a,b]};
}
origin('eden','EDN','Eden','junction',false,'c6d97a','wheat','G.E.C.K. restoration',
  'watch carers','Eden Vault Watch','Eden Field Medics',
  'Protect the Corpse and bring green fields back to the Vault of Eden.',
  'Scarlet’s followers brought a corrupted G.E.C.K. to the Vault of Eden after the battle against Reese. The red jungle keeps closing in. Seek knowledge in Austin, at the Forge of Giants and at Fort Stockton to purify it.',
  'The Rotting Corpse','Roots have split another seal. The vault has Brotherhood records, but the farms outside have barely enough food to keep the watch at its post.',
  ['Study the Brotherhood records','science'],['Clear the farms first','fields']);
origin('houston','HRO','Rockets','houston',false,'8dd2f7','rocket','Coastal workshops',
  'independent scholars','Houston Settlers','Space Center Crew',
  'Keep the Gulf supplied and decide who gets the Houston Space Center.',
  'The Houston Governing Body holds a city where sport once helped fund spaceflight. The old relationship between entertainment and NASA has left a wealth of machinery on the coast. Follow the road to Clear Lake.',
  'The last launch contract','The city can put its best technicians on the Space Center salvage crew or keep them at the docks to refit equipment for the coast.',
  ['Recover launch equipment','salvage'],['Reopen the dock workshops','lines']);
origin('ironmongers','IMO','Ironmongers','odessa',false,'f98658','truck','Battlewagons',
  'mutants mutantTech','Battlewagon Crew','Forge of Giants',
  'Turn factory salvage into armor and decide whether to follow Shale.',
  'Juggernaut’s super mutants have repurposed factories taken from the Texan Arms Association. Heavy guns need fuel, metal and trained crews. The remnants of Attis are watching what comes out of the Forge of Giants.',
  'What the forge builds','Juggernaut has one line of working machinery. A Battlewagon crew wants armor plates. The foremen want new furnaces to keep the forge running.',
  ['Plate the Battlewagons','drill'],['Expand the furnaces','foundry']);
origin('taa','TAA','Arms Association','laredo',false,'dccaa1','rifle','Arms manufacturing',
  'trade watch','T.A.A. Gun Runners','Estate Militia',
  'Trade guns on the Rio Grande and decide the price of independence.',
  'Todd Howitzer’s factories sell to buyers on both sides of the river. The Texan Arms Association remains tied to the Republic of the Rio Grande. The Estate can buy room to maneuver with caps or arm its own militia.',
  'The Howitzer contract','A large order from across the Rio would keep the Estate solvent. Sending it out leaves fewer weapons for the militia at home.',
  ['Export the rifles','traders'],['Supply the militia','lines']);
origin('assassin','ASS','Assassin City','paris',false,'ec86ad','aero-bike','Roller derby raids',
  'strike raiders2','Assassin City Rollergirls','Paris Skate Patrol',
  'Take back the Rollergirls’ stadium from the Brotherhood.',
  'Tuffy leads a roller derby gang driven from its stadium by the Texan Brotherhood. Paris is a staging ground for a fast force on atomic skates. Every journey south takes the Rollergirls closer to their former home.',
  'An empty grandstand','The Rollergirls want to make a statement on the road to Dallas. A race could recruit riders. A raid would put the chapter on the defensive.',
  ['Race for recruits','escort'],['Strike the chapter','raiding']);
origin('carbon','CBN','Carbon','eastland',false,'f7c784','barracks-tent','Reconstruction',
  'independent watch','Carbon Builders','Carbon Town Watch',
  'Rebuild Carbon before a new generation of raiders tears it down.',
  'Mayor Jasmine has seen the town of Carbon rebuilt often enough to know that an upswing will draw raiders. The people along the Eastland road need permanent roofs, steady wages and a watch they trust.',
  'What survives the next raid','The new families want farm plots. The people who rebuilt Carbon after its last destruction want a perimeter they can defend.',
  ['Give families a harvest','fields'],['Fortify the streets','watch']);
origin('cypher','CWB','Cypher Warband','pampa',false,'df9763','gear-hammer','Anti-tech patrols',
  'raiders hunt','Cypher Warband','Armadillo Scouts',
  'Stop the Brotherhood from recovering the old world’s machinery.',
  'Helki the Ripper’s clan distrusts advanced technology and the people who hoard it. The patrols from Armadillo can live off the land. Every military cache they encounter tests how far the clan will go to deny it to the Brotherhood.',
  'An intact machine','A pre-war machine lies exposed in the dust. Some Cyphers want to break it where the Brotherhood will see. Others want to bury the trail.',
  ['Make a show of destroying it','raiding'],['Hide the trail and move on','forage']);
origin('los','LOS','Los','amarillo',false,'d3aeef','campfire','Ghoul sanctuary',
  'carers scholars','Church of the Lost','Los Pilgrims',
  'Give ghoul refugees a home in the ruins of Amarillo.',
  'High Priestess Sappho leads a community descended from the Church of the Lost. Ghouls who crossed the wastes from Necropolis seek shelter in Los. The church now teaches that each person can find a path to wisdom.',
  'Room for the pilgrims','A new group arrives at the edge of the Amarillo ruins. The church can devote its space to recovery beds or give the newcomers a place in the council.',
  ['Open a refuge','clinic'],['Let the pilgrims speak','council']);
origin('lubbock','LUB','Lubbock','lubbock',false,'9fc983','footsteps','Highway defense',
  'patrol independent','Lubbock Expedition','Lubbock Settlers',
  'Keep a mixed ghoul and human community together along the highway.',
  'Mayor Irving Watts relies on an expedition from Lone Star to keep the roads open. The ghouls and humans of Lubbock need the trade, but they also need a government that hears both groups.',
  'A joint watch','The Lone Star expedition can train more highway guards. The town has a competing proposal for a joint ghoul and human council.',
  ['Guard the trade route','escort'],['Seat both communities','council']);
origin('pecos','PEC','Pecos','pecos',false,'deb06b','bottle-cap','Border commerce',
  'trade independent','Pecos Caravans','Colony Settlers',
  'Keep the colony independent through trade and mutual aid.',
  'Sheila Bowen’s community includes settlers from the Republic of the Rio Grande. The colony of Pecos has survived by trading with neighbors and helping them through hard seasons. The road to Fort Stockton carries a growing risk.',
  'Water for the next caravan','The caravan masters want to reinvest profits in the next crossing. Nearby farms ask for help with their pumps before another dry season.',
  ['Finance the crossing','traders'],['Repair the pumps','pumps']);
origin('carthage','CAR','Carthage','carthage',false,'f1a45e','jerrycan','Natural gas grid',
  'raiders salvagers','Carthaginian Guard','Gas Field Crews',
  'Decide who benefits from the gas fields that power Carthage.',
  'The Chef controls the gas reserves under Carthage. The gang runs a power grid and a protection racket. The fields can support workshops across the settlements or keep the armed patrols supplied.',
  'The gas allotment','The Chef can direct gas to the workshops or give the patrols fuel to enforce the protection racket. Both depend on the same pipeline.',
  ['Power the workshops','foundry'],['Fuel the patrols','raiding']);
origin('lodge','TLL','Last Lodge','wichita',false,'ceb2e9','ribbon-medal','Lodge rites',
  'watch carers','Lodgehouse Watch','Lodge Keepers',
  'Preserve the rites of Lodgehouse Falls while opening the town to outsiders.',
  'Grandmatron Sofia Cortez leads descendants of a Masonic lodge that survived the Great War. The community has preserved its ceremonies long after much of their meaning was lost. Other societies press against its northern border.',
  'Who enters the lodge','The next ceremony has drawn outsiders to Lodgehouse Falls. The keepers want to guard the doors. The watch sees a chance to bring neighboring families inside.',
  ['Protect the inner hall','watch'],['Invite the families','council']);
origin('pursuant','PER','Pursuant','mcallen',false,'c2c28b','binoculars','Big-game hunters',
  'hunt raiders2','McAllen Hunters','Lodge Trackers',
  'Choose what the hunting lodge will pursue along the Rio Grande.',
  'Max Tackett’s lodge hunts the largest creatures in the wasteland. Traders near McAllen have reason to fear the lodge as well. A long expedition can keep the bands supplied or make the river road dangerous for everyone.',
  'A trail at the river','A caravan track crosses the path of a mirelurk queen. There is time to follow only one trail.',
  ['Hunt the mirelurk','forage'],['Ambush the caravan','raiding']);
origin('tubeheads','TUB','Tubeheads','denton',false,'71e1cc','radio-tower','Broadcast network',
  'scholars trade','KXII Station Crew','Tubehead Missionaries',
  'Keep KXII on the air and spread television across the wasteland.',
  'Mr. Entertainment trades market access for the protection of the Texan Brotherhood. The KXII crew needs parts and the missionaries need a road to the next settlement. Their weekly show is one reason towns gather after dark.',
  'The evening broadcast','There is one working transmitter. The merchants want to sell airtime while the missionaries want to broadcast a lesson in repairing receivers.',
  ['Sell the airtime','traders'],['Teach receiver repair','science']);

// The wiki's Texas scenario and Region field include forces based beyond Texas.
origin('choir','CHC','Chained Choir','childress',true,'d596dd','heart-beats','Psyker voices',
  'raiders carers','The Possessed','Choir Voices',
  'Decide whether the Choir will control its followers or let them go.',
  'V, the First Chorister, leads Oklahoma psykers whose song can command the Possessed. The Putrescent Mother still calls to them from the memory of the Watonga Facility. The crossing into Texas puts the Choir beyond the safety of the Chapel.',
  'A voice after midnight','The Mother asks for another chorus. The Possessed are close enough to hear it, and the other singers are waiting for V to set the first note.',
  ['Let the Mother conduct','raiding'],['Give the Possessed a voice','council']);
origin('coalition','CMC','Chickasaw-Muscogee','denton',true,'dbbb83','bottle-cap','River commerce',
  'trade patrol','Big Spend Traders','River Patrol',
  'Choose who controls the profits from the Big Spend.',
  'Lushanya Harjo leads a coalition along the Canadian, Cimarron and Red Rivers. Casino money from the Big Spend finances the expedition. Its partners in the Great Plains Federation are watching how that money is spent.',
  'The house take','The casino has a profitable season. The traders want a public exchange. The underground wants the cash left with its own armed collectors.',
  ['Open a licensed exchange','traders'],['Pay the collectors','raiding']);
origin('executives','EXE','Executives','midland',true,'a8d5e4','robot-helmet','Vault hierarchy',
  'oldGuard scholars','Vault Security','Executive Research',
  'Keep the vault’s research alive through a hostile takeover.',
  'The descendants of a destroyed secret vault built a corporate hierarchy in eastern New Mexico. Security officers dominate the surviving scientists. McKinley’s tenure faces the annual struggle over who occupies the executive office.',
  'Hostile takeover','The security chiefs offer to retain the current board. The scientists will back McKinley if they can run the laboratories without interference.',
  ['Give security control','watch'],['Protect the laboratories','science']);
origin('lastpatrol','TLP','Last Patrol','wichita',true,'99c7a0','military-fort','Ghoul infantry',
  'watch patrol','National Guard Patrol','Ghoul Infantry',
  'Decide whether the National Guard will hold elections or extend martial law.',
  'Adjutant General Christopher Harrison commands Oklahoma’s ghoulified National Guard remnant. A campaign against the Chained Choir has brought the Patrol to the Red River. Its soldiers have kept order for generations.',
  'The ballot and the uniform','Veterans want the officers to retain emergency powers. The people freed from the Choir want to vote on who will govern them.',
  ['Keep martial law','watch'],['Schedule the election','council']);
origin('patrolmen','TPM','Patrolmen','beaumont',true,'82c5ed','justice-star','Interstate patrols',
  'patrol riders','I-10 Patrolmen','Lafayette Militia',
  'Keep Interstate 10 open to the communities that depend on it.',
  'Patrol Chief Callahan’s militia guards Lafayette and the settlements along Interstate 10. The Gator Maws threaten the eastern road. A patrol entering Texas can provide escorts all the way to Houston.',
  'Who guards the highway','The oncoming convoy asks for a through escort. The towns along the highway want those same patrolmen to stay and train the local militia.',
  ['Ride with the convoy','escort'],['Train town defenders','watch']);
origin('maws','GAM','Gator Maws','beaumont',true,'acbd68','meat','River raiders',
  'raiders hunt','Gator Maws','Alexandria Hunters',
  'Raid the Gulf trade or put old feuds aside to keep the bayou fed.',
  'Sobek the Powerful rules Alexandria’s bayou and lives off the river traffic. The Patrolmen and Bayou Motors remember every raid. The arrival of Brotherhood patrols gives the Gator Maws a new reason to look west.',
  'Toll on the river','The flotilla has found a pass into the marsh. Sobek can use it to hit shipping or keep it for the hunters who feed Alexandria.',
  ['Raid the shipping lane','raiding'],['Reserve it for hunters','forage']);
origin('bayou','BAM','Bayou Motors','galveston',true,'6cd5da','wrench','Gulf shipwrights',
  'trade salvagers','Cannery Shipwrights','Gulf Traders',
  'Supply Gulf shipping with boats and spare parts from the Cannery.',
  'The pioneers of Bayou Motors turned the Cannery into a source of boats and shipping equipment. A crew has reached Galveston. Scrap from the docks can pay for the next shipment or keep an old hull afloat.',
  'A berth at Galveston','The Cannery has buyers for a shipment of parts. The mechanics see a chance to salvage a whole dry dock if they keep the tools.',
  ['Fill the Gulf order','traders'],['Keep the tools','salvage']);
origin('cherokee','CHR','Cherokee Nation','paris',true,'b1dfbe','atom','Project Uktena',
  'scholars carers','Unusual Research','Tulsa Field Medics',
  'Set limits for the Office for Unusual Research on the road south.',
  'Standhope Shadow Mountain’s nation holds Tulsa and Tahlequah. Its alliance with the Choctaw Nation and the Chickasaw-Muscogee Coalition supports a shared trade route. Project Uktena tests how far researchers can go.',
  'Project Uktena','The Office for Unusual Research wants permission to press ahead without review. The field medics ask for authority to halt work that harms the volunteers.',
  ['Accelerate the project','science'],['Give medics oversight','clinic']);
origin('choctaw','CHO','Choctaw Nation','texarkana',true,'e3a773','book-cover','Storytellers',
  'scholars independent','Choctaw Storytellers','Poteau Settlers',
  'Recover lost knowledge for the library and the storytellers of Poteau.',
  'Nashoba Solomon’s people hold Poteau and Idabel. The Accord of First People’s Junction links them to two neighboring nations. Their storytellers have opened a library for knowledge recovered from the ruins.',
  'The first shelves','The storytellers have room for one consignment. The library can take engineering manuals from a salvage crew or records of the families scattered by the war.',
  ['Catalog the manuals','science'],['Restore family records','council']);
origin('desperados','DSP','Desperados','texarkana',true,'d9947a','skull-crossed-bones','Cartel tolls',
  'raiders trade','Shreveport Desperados','Cartel Couriers',
  'Choose the price of passage on the road out of Shreveport.',
  'The Wild One leads a ghoul cartel that broke from Sinaloa after a coup. The Desperados demand protection fees in Shreveport. The Texas roads bring fresh customers and new enemies.',
  'Protection money','A caravan offers a regular payment in exchange for escorts. A collector wants to take the cargo and let the next caravan hear about it.',
  ['Honor the agreement','escort'],['Take the cargo','raiding']);
origin('rose','EDA','Blue Rose','dalhart',true,'75afff','satellite','Bunker science',
  'oldGuard scholars','Roswell Special Forces','Bunker Research',
  'Survive the advance of Lanius with a small, highly trained force.',
  'Director Cole’s Blue Rose Society holds Roswell, its bunkers and White Sands. The Society has advanced equipment and very few factories. A Texas detachment must make every recovered machine count.',
  'The Roswell reserve','Lanius is closing on the bunkers. Cole has enough specialists to retrieve a data archive or refit the special forces before the next engagement.',
  ['Recover bunker data','science'],['Refit the detachment','drill']);
origin('lanius','LAC','Lanius’s Cohort','el_paso',true,'ef735a','winged-sword','Eastern conquest',
  'vanguard strike','Legion Vanguard','Cohort Scouts',
  'Drive east from the Rio Grande and reach the Gulf for Caesar.',
  'From Castra Sol Rubrum, Lanius commands an eastern force of Caesar’s Legion. The march toward the Gulf puts long supply lines between the vanguard and its original camp. Texas offers roads, recruits and organized resistance.',
  'Orders for the east','The scouts have found a road east. The vanguard can press on at once or secure provisions before leaving the river.',
  ['Force the march','raiding'],['Secure provisions','forage']);
origin('baggers','BAG','Baggers','dalhart',true,'e7d99a','satellite','Long-range observation',
  'scholars scouts','Boulder Observers','NCR Field Team',
  'Carry the Boulder Dome research mission across the Panhandle.',
  'Goddard’s NCR scientists observe the Boulder Dome in Colorado and send long-range reports home. This expedition extends that fieldwork into Texas. The equipment needs quiet observation sites and a reliable supply of parts.',
  'A gap in the signal','The observers have one working radio. They can transmit a scientific report or use the set to bring a salvage crew safely back to camp.',
  ['Send the observations','science'],['Guide the salvage crew','salvage']);

// Later, breakaway, releasable and special-rule starts are explicit variants.
origin('hand','HWB','Hand Warband','sweetwater',true,'d57b61','skull-crossed-bones','Civil war',
  'raiders strike','Hand Gang','I-20 Ambushers',
  'Break Lone Star’s hold on the I-20 corridor.',
  'Warlord Hand has split from Lone Star in civil war. His gang is staging west of Abilene. The guns and people that once defended the trade routes can now be turned against the Texas Economic Union.',
  'The stolen convoy','The gang has taken a Lone Star convoy. Its drivers will stay with Hand if the road remains open. The fighters would rather strip the trucks.',
  ['Recruit the drivers','escort'],['Strip the trucks','salvage']);
origin('crusher','CRH','Crusher’s Army','brownwood',true,'92ba6b','rally-the-troops','Austin breakaway',
  'mutants strike','San Saba Mutineers','Nightkin Scouts',
  'Challenge Mayor Keats and decide whether to stand with Shale.',
  'Lieutenant Crusher lost the election in Austin and took his followers to San Saba. The breakaway now faces the Unity from the north. The veterans of Attis still argue about whether Shale deserves their loyalty.',
  'The San Saba mutiny','An emissary offers Shale’s support for an assault on Austin. The Nightkin want to defend the breakaway without accepting a new commander.',
  ['Accept the war plan','raiding'],['Hold San Saba','watch']);
origin('painted','PAR','Painted Rock','childress',true,'ce845e','campfire','Trials of valor',
  'hunt vanguard','Painted Rock Hunters','Rock Warriors',
  'Prove the band’s worth among the jagged rocks of the Red River country.',
  'Dyed-Blood’s warriors hold country on both sides of the northern Texas border. Their trials test the young in rocky terrain. The band must choose what kind of victory earns a place among the warriors.',
  'A trial among the rocks','A group of young hunters has survived the climb. They can complete the trial with a challenge to a rival or lead everyone home without using the reserve.',
  ['Issue a challenge','raiding'],['Guide the return','forage']);
origin('soviet','SHE','Shreveport Soviet','texarkana',true,'f09177','rally-the-troops','Separatist uprising',
  'patrol independent','Liberation Army','Texarkana Volunteers',
  'Protect the Shreveport declaration against the Texan Commonwealth.',
  'The riots in Texarkana have reached Shreveport. The Shreveport Liberation Army has declared independence and faces a war of annexation. Its volunteers have a declaration, very little industry and no time to wait.',
  'The Declaration of Freedom','The first volunteers have brought hand tools and a handful of rifles. They can fortify the road or build a workshop to supply later recruits.',
  ['Block the approach','watch'],['Start a production line','lines']);
origin('territories','TLT','Texan Louisiana','beaumont',true,'8dcab4','scales','Protectorate',
  'watch independent','Territorial Garrison','Louisiana Settlers',
  'Turn a military occupation into a government that Louisiana can live with.',
  'Anne-Marie Laurier administers a protectorate of the Texas Economic Union formed from four Louisiana successor states. Resistance to the new rulers is widespread. A Texas supply base connects Shreveport to the rest of the Union.',
  'The protectorate budget','The garrison wants checkpoints along the road. Local leaders will take responsibility for supplies if they receive a place in the administration.',
  ['Fund the checkpoints','watch'],['Appoint local officials','council']);
origin('enclave','TCL','Texan Enclave','pecos',true,'9bb5fc','robot-helmet','Pecos alternate',
  'oldGuard vanguard','Enclave Patrol','Pecos Garrison',
  'Take command in Pecos under Sam Houston V’s vision of Texas.',
  'In this alternate campaign the Texan Enclave replaces the Pecos Colony. Colonel Houston wants every government in the wasteland to answer to Texas. The patrol has excellent equipment and a long march ahead.',
  'A mandate from Pecos','Sam Houston V wants a display of force. The patrol can parade its best armor or turn the workshops over to the garrison for mass production.',
  ['Train the armored patrol','drill'],['Equip the garrison','lines']);
origin('feast','TRK','Final Feast','childress',true,'f5a36a','wheat','Thanksgiving alternate',
  'hunt carers','Turkeyclaws','Harvest Carriers',
  'Help Cranberry convince Texas to leave turkeys off the menu.',
  'In this special-rule campaign a mutated G.E.C.K. near Turkey, Texas, created the first Turkeyclaw. Cranberry wants a vegetarian Thanksgiving. The survivors on the road have to be fed before anyone will listen.',
  'The Thanksgiving table','A settlement offers Cranberry a hearing if everyone gets a meal. The carriers can plant new plots or search the countryside for edible plants.',
  ['Plant the harvest','fields'],['Forage for the feast','forage']);

// Original gameplay quantities and operational roles. The secondary bands are
// field units, not claims of named organizations outside this campaign.
EXTRAS.eden.bands[0][3]=22;EXTRAS.eden.bands[0][5]=[11,1,0,1,14,8,6];
EXTRAS.ironmongers.bands[0][5]=[19,4,6,10,33,30,5];
EXTRAS.taa.bands[1][5]=[28,6,2,4,42,16,6];
EXTRAS.rose.bands[0][3]=19;EXTRAS.rose.bands[0][5]=[4,12,6,3,29,18,8];
EXTRAS.enclave.bands[0][5]=[4,16,9,3,30,14,5];
EXTRAS.feast.bands[0][5]=[0,0,0,0,0,0,5];
export const START_TAGS={tex_bos:'TBH',lon_star:'LNS',alamo:'ACH',austin:'UOA',shale:'SHA'};
export const OPENING_ART={science:3,clinic:4,foundry:3,salvage:3,escort:2,traders:2,drill:1,raiding:5,watch:1};
export const EDEN_STAGES=['The Rotting Corpse','The Weakening Grip','First Signs of Progress','A New Beginning?','Paradise'];
