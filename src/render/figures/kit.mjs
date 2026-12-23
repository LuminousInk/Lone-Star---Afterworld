import {looks,validLook} from '../../sim/appearances.mjs';
import {FACTIONS,ORIGINS} from '../../sim/canon_texas.mjs';

const variants={watch:3,patrol:3,independent:2,carers:5,trade:2,riders:3,scouts:7,scholars:1,
  salvagers:1,raiders:3,raiders2:7,oldGuard:4,vanguard:0,mutants:8,mutantTech:6,hunt:2,strike:7};
export function portraitIndex(b){
  const i=FACTIONS.indexOf(b.factionId),slot=Number(b.id.endsWith('-2'));
  if(b.id.includes('-new-'))return b.name.includes('Attis')?8:2;
  return i<5?i*2+slot:variants[ORIGINS[b.factionId].profiles?.[slot]]??3;
}
export const leadFinish=['Armored outrider','Field technician','Caravan rider','Frontier marshal','Chapter sentry',
  'Field medic','Civic guard','Night scout','War veteran','Vats technician'];
export const iron=0x3b4240,steel=0x7b8380,edge=0xb7ac90,brass=0xc0904e,copperTone=0xaa572c,
  coal=0x1e2423,boot=0x382d26,wax=0x734328,tan=0xb47a44,seam=0xd0a56f,ivory=0xe6d6b2,
  oxide=0xa33121,amber=0xffb130,ruby=0xff4118,trim=0xeee0be;
// Dye the extended starts' field clothing with the muted colors of their
// banner. A second band wearing the same pattern gets the reverse trim.
function tint(rgb,dye,fraction,shade){
  const channel=s=>Math.min(255,Math.round(((rgb>>s)&255)*(1-fraction)+((dye>>s)&255)*fraction*shade));
  return (channel(16)<<16)+(channel(8)<<8)+channel(0);
}
// A role can share a body pattern with another without inheriting its hat.
// Slots refer to the two founding bands, never to subsequent recruits.
const covers={
  houston:['cap','pressure'],ironmongers:['hardhat','welding'],taa:[null,'guard'],
  assassin:['derby','cage'],carbon:['hardhat','cap'],cypher:['welding','wrap'],
  lubbock:['guard','cap'],pecos:[null,'wrap'],carthage:['guard','hardhat'],
  lodge:['beret',null],pursuant:['wrap',null],tubeheads:['receiver','broadcast'],
  choir:['wrap',null],coalition:['cap','guard'],executives:[null,'pressure'],
  lastpatrol:['guard','beret'],patrolmen:['beret','cap'],maws:['wrap','cap'],
  bayou:['hardhat','cap'],cherokee:['receiver',null],choctaw:[null,'cap'],
  desperados:[null,'wrap'],rose:[null,'receiver'],lanius:[null,'wrap'],
  baggers:['receiver','guard'],hand:[null,'wrap'],crusher:['guard',null],
  painted:['wrap',null],soviet:['beret','guard'],territories:['guard','cap']
};
export function portraitLook(b){
  if(validLook(b.look))return b.look;
  return b.gear&&b.id!=='feast-1'?equipmentStyle(b).armor:undefined;
}
export function equipmentStyle(b){
  const id=portraitIndex(b),g=b.gear,faction=b.factionId;
  const bird=b.id==='feast-1';
  const name=bird?'Mutated flock':faction==='eden'?(id===3?'Vault watch':'Vault medic'):leadFinish[id];
  const mutant=[6,8].includes(id)||id===7&&['austin','shale','crusher'].includes(faction);
  const night=id===7;
  const armed=g.scrapRifles+g.laserRifles>0;
  const laser=g.laserRifles>0&&(g.laserRifles>=g.scrapRifles*.37||[0,1,4,9].includes(id));
  const gear=g.powerArmor>0&&(id===0||id===4||g.powerArmor>=Math.ceil(b.pop*.17));
  const hood=[5,7,9].includes(id),cowboy=id===2||id===3;
  const female=[1,3,5,9].includes(id)||faction==='assassin';
  const color=ORIGINS[faction].color;
  const paintwork=[0xd49231,0x79805e,0x835738,0xa97947,0x928b78,0xc9bea1,0x965c34,0x56463d,0x703923,0x687352][id];
  const linen=[0x60584a,0x676640,0x775137,0x7e664e,0x434743,0xbcb19c,0x736047,0x443b34,0x664835,0x555642][id];
  const scarf=[0xba3823,0x935035,0xb73824,0x3f4648,0x76251a,0x41627b,0x41332a,0x483a32,0x4b3524,0x4e4a37][id];
  const skinTone=mutant?(night?0x7f8b92:0x878348):[0xb57952,0xc58760,0x925030,0xae6947,0xa86946][(FACTIONS.indexOf(faction)+1)%5];
  const kit={id,name,bird,night,armed,laser,heavy:gear,hood,mutant,cowboy,female,color,paintwork,linen,scarf,skinTone,faction,
    powered:!!g.fuel,loaded:!!g.ammo,medic:id===5||g.medStims>=9,boots:g.scrapBikes>=3,tech:[1,5,9].includes(id)};
  if(faction==='eden'){
    kit.linen=id===5?0xcfc6a5:0x546247;kit.scarf=id===5?0x375748:0x923827;kit.paintwork=0x667248;
  }else if(faction==='lanius'){kit.linen=0x713428;kit.scarf=0x883524}
  else if(faction==='enclave'){kit.linen=0x3d4543;kit.paintwork=0x514c4a;kit.scarf=0x262b2d}
  else if(faction==='hand'){kit.linen=0x82452d;kit.scarf=0x292422}
  else if(faction==='houston'){kit.linen=0xb59977;kit.scarf=0x90452f}
  else if(faction==='assassin'){kit.linen=0x67334b;kit.scarf=0x332b37}
  const reverse=b.id.endsWith('-2');
  if(ORIGINS[faction].group!=='core'&&faction!=='eden'){
    const dye=parseInt(color.slice(1),16);
    kit.linen=tint(kit.linen,dye,reverse?.34:.49,reverse?.47:.32);
    kit.paintwork=tint(kit.paintwork,dye,reverse?.48:.29,.63);
    kit.scarf=tint(kit.scarf,dye,reverse?.37:.75,reverse?.39:.72);
  }
  if(gear){
    const undercover=['enclave','executives','cypher','assassin'].includes(faction);
    const furnace=['ironmongers','shale','lanius','hand','painted'].includes(faction);
    kit.armor=faction==='tex_bos'?'t51':undercover?'recon':furnace?'foundry':'patrol';
    const enamel={t51:0x789974,recon:0x414b47,foundry:0x90572e,patrol:0x858173};
    kit.paintwork=faction==='tex_bos'||faction==='alamo'?enamel[kit.armor]:
      tint(enamel[kit.armor],parseInt(color.slice(1),16),reverse?.27:.168,.65);
  }
  kit.cover=b.id.includes('-new-')?null:covers[faction]?.[+reverse]??null;
  kit.ribbons=bird?[]:b.customs.map(c=>({id:c.id,level:c.level}));
  kit.key=[faction,id,kit.cover,+reverse,+gear,+armed,+laser,+kit.powered,+kit.loaded,+kit.medic,+kit.boots,...kit.ribbons.map(c=>c.id+c.level)].join('/');
  if(validLook(b.look)){
    kit.look=b.look;kit.name=looks[b.look];kit.bird=false;
    kit.ink=b.ink===true;
    kit.key+='@'+b.look+(kit.ink?'#ink':'');
  }
  return kit;
}
