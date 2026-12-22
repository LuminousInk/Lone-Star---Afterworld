// Quantities in the store and all fractional status values use tenths. Gear
// and people are discrete, so that a transaction can never leave half a rifle.
export const SCALE=10;
export const U=n=>Math.round(n*SCALE);
export const fmt=n=>String(n/SCALE);
export const clamp=(v,lo=0,hi=1000)=>Math.max(lo,Math.min(hi,v));
export const div=(n,d)=>Math.floor(n/d);
export const percentage=(n,pc)=>div(n*pc,100);
export const NEEDS=['nutrition','hydration','shelter','trust','standing','security','medicine'];
export const RES=['rations','water','scrap','caps'];
export const GEAR={
  scrapRifles:{name:'Scrap Rifles',icon:'rifle',price:4,amount:5,scrap:8,days:3,power:4,detail:'Basic firepower. Needs ammunition.'},
  laserRifles:{name:'Laser Rifles',icon:'laser-gun',price:12,amount:3,scrap:16,days:5,power:9,idea:'tooling',detail:'High damage per armed survivor.'},
  powerArmor:{name:'Power Armor Suits',icon:'chest-armor',price:22,amount:2,scrap:20,days:6,power:17,idea:'armor',detail:'Major combat bonus and protection. Needs fuel.'},
  scrapBikes:{name:'Scrap Bikes',icon:'aero-bike',price:8,amount:3,scrap:9,days:4,power:2,detail:'Burn 1 fuel per leg to cut a day off the road.'},
  ammo:{name:'Ammo Crates',icon:'bullets',price:3,amount:12,scrap:7,days:2,power:0,detail:'Feeds rifles. A battle consumes up to 4 crates.'},
  fuel:{name:'Fuel',icon:'jerrycan',price:3,amount:10,scrap:6,days:2,power:0,detail:'Powers bikes and armor. A fight burns up to 2.'},
  medStims:{name:'Med-Stims',icon:'hospital-cross',price:6,amount:5,scrap:8,days:3,power:0,detail:'Used automatically to treat wounded bands.'}
};
export const GEAR_KEYS=Object.keys(GEAR);
export const gear=(values=[])=>Object.fromEntries(GEAR_KEYS.map((k,i)=>[k,values[i]||0]));
export const STOCK=[...RES,...GEAR_KEYS];
export const inventory=(stores=[0,0,0,0],equipment=[])=>({...Object.fromEntries(RES.map((k,i)=>[k,U(stores[i])])),...gear(equipment)});
export const BUILDINGS={
  farm:{name:'Brahmin pens',scrap:18,days:5,detail:'+3 rations a day'},
  cistern:{name:'Water tower',scrap:19,days:5,detail:'+4 water a day, even during drought'},
  walls:{name:'Fortified walls',scrap:24,days:6,detail:'+95 defense and better shelter'},
  workshop:{name:'Machine shop',scrap:26,days:7,detail:'+1.8 scrap per day and faster production'}
};
export const CUSTOMS={
  drill:{name:'Power-Armor Drill',action:'battle',norms:['Brotherhood Orthodoxy','Attis Supremacy'],memory:'Broke the Siege',effect:'+20% armor strength'},
  guard:{name:'Caravan Guard',action:'trade',norms:['Convoy Runners','Frontier Mercantile'],memory:'Ambushed',effect:'−9 points of ambush risk'},
  scav:{name:'Rad-Hardened Scavengers',action:'salvage',norms:['Wasteland Scavengers','Relic Preservers'],memory:'Rad-Scarred',effect:'+25% salvage yield'},
  medic:{name:'Wasteland Medics',action:'recover',norms:['Civic Builders','Mutant Solidarity'],memory:'Survived Famine',effect:'+1 daily field healing'},
  sentinel:{name:'Crossing Watch',action:'guard',norms:['Fortress Defenders','Lawkeepers','Civic Defenders'],memory:'Held the Line',effect:'+35 defense in settlements'},
  scout:{name:'Trail Finders',action:'explore',norms:['Stealth Scouts','Wasteland Pragmatists'],memory:'Exiled',effect:'+20% field foraging'},
  raider:{name:'Shock Patrols',action:'battle',norms:['Raider Brutality','Attis Remnants'],memory:'Defeated',effect:'+10% offensive power'}
};
export const level=(b,id)=>b.customs.find(c=>c.id===id)?.level||0;
export const LAW_DEFS=[
  ['ration','Rationing Policy',[
    ['equal','Equal Shares','All mouths draw equal portions.'],
    ['merit','Merit-First','Workers receive better standing. Guards eat last.'],
    ['seize','Martial Seizure','Rations stretch 20% further. Dissent spreads.']]],
  ['council','Leadership & Council',[
    ['elders','Elder Council','Elders protect traditional authority.'],
    ['mayors','Elected Mayors','Civic bands gain standing. +1 cap daily in the capital.'],
    ['warlord','Warlord Command','+12% attack. Increases mutiny risk.']]],
  ['status','Mutant & Ghoul Status',[
    ['citizens','Full Citizens','Mutant bands serve as equals. Easier diplomacy.'],
    ['segregate','Segregated Labor','+1 scrap a day in the capital. Hurts mutant trust.'],
    ['purge','Purge','Mutant bands lose standing. Blocks integration.']]],
  ['salvage','Salvage Rights',[
    ['tribe','Tribe-Owned','+2 scrap from each scavenge.'],
    ['keepers','Band Keepers','Salvagers earn 12 extra Pride.'],
    ['market','Free Market','+8 caps per trade. Cheaper market purchases.']]]
];
// Each entry indexes the norm's preference in the four slots above.
export const PREFERENCES={
  'Brotherhood Orthodoxy':[1,0,2,0],'Lawkeepers':[0,0,1,0],
  'Relic Preservers':[1,0,1,1],'Civic Builders':[0,1,0,0],
  'Frontier Mercantile':[1,1,0,2],'Convoy Runners':[0,1,0,2],
  'Civic Defenders':[0,1,0,0],'Wasteland Pragmatists':[1,1,1,1],
  'Fortress Defenders':[1,0,1,0],'Wasteland Scavengers':[0,1,0,1],
  'Mutant Solidarity':[0,1,0,0],'Attis Remnants':[1,2,0,1],
  'Stealth Scouts':[0,1,0,1],'Attis Supremacy':[2,2,1,0],'Raider Brutality':[2,2,2,1]
};
export function makeSlot(index,choice){
  const [slotId,,laws]=LAW_DEFS[index],activeLawId=laws[choice][0];
  const bandTrustModifiers=Object.fromEntries(Object.entries(PREFERENCES).map(([n,p])=>
    [n,p[index]===choice?55:(choice===2&&index!==3?-65:(choice===0?-14:choice===1?-24:-34))]));
  return {slotId,activeLawId,bandTrustModifiers};
}
export const law=(f,id)=>f.laws.some(l=>l.activeLawId===id);
export const knows=(f,id)=>!!f.ideas.find(i=>i.id===id)?.researched;
export const idle=()=>({type:'Idle',targetRegionId:null,daysLeft:0});
