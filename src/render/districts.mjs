import {landmark,windmill,buildings} from './miniatures.mjs';
import {REGIONS,ORIGINS} from '../sim/canon_texas.mjs';
import {localDetails} from './settlements.mjs';
import {distantGarden,ironGarden} from './garden-lock.mjs';
import {capitalDome} from './rotunda.mjs';
import {stockade} from './stockade.mjs';
import {market} from './exchange.mjs';
import {lookout} from './reunion.mjs';
import {chapel} from './mission.mjs';
import {stadium,houstonAcrossTown} from './arena.mjs';
import {skyline} from './skyline.mjs';
import {rust,iron,brick,slate,tin,cream,wood,ocher,amber,glass,patina,steel,olive,shack,drum,fence,derrick,salt} from './workyard.mjs';
import {utility,fortify,cart,stall,lantern} from './streets.mjs';

function headhouse(k,x,z,w,h,roof=patina,c=brick){
  const y=k.h(x,z);
  k.box(c,x,y+h/2-4,z,w,h+8,63);
  k.box(iron,x,y+h-3,z,w+5,5,68);
  k.box(roof,x,y+h+4,z,w+6,8,72);
  for(let i=-1;i<=1;i++){
    const a=i*(w*.286);
    k.box(iron,x+a,y+h*.56,z+32,w*.23,h*.48,4);
    k.box(glass,x+a,y+h*.57,z+34,w*.187,h*.40,3);
    if(i%2)k.box(amber,x+a,y+h*.65,z+36,w*.17,8,2,undefined,true);
    k.box(steel,x+a,y+h*.56,z+36,2,h*.48,2);
    k.box(tin,x+a,y+h*.55,z+36,w*.21,2,2);
    k.box(tin,x+a,y+h*.32,z+35,w*.213,4,9);
  }
  k.box(iron,x-13,y+h+12,z,32,16,24);
  for(let i=0;i<4;i++)k.box(slate,x-23+i*6,y+h+21,z,3,3,20);
  k.box(iron,x,y+h*.29,z+36,w,4,17,[.25,0,0]);
  k.col(rust,x+w*.32,y+h+13,z-16,6,42);
  k.col(iron,x+w*.32,y+h+36,z-16,8,5);
  k.exhaust(x+w*.32,y+h+38,z-16,1.13);
}
function derrickPlant(k,x,z){
  const y=k.h(x,z);
  for(let i=0;i<3;i++){
    const h=141+i*26,w=x+i*27;
    k.col(steel,w,y+38,z,14,76);
    k.col(iron,w,y+h*.5,z,10,h);
    for(let j=0;j<4;j++)k.col(j%2?steel:rust,w,y+h-7-13*j,z,11.5,12);
    k.lamp(w,y+h+4,z,5.6,0xf15221);
    k.exhaust(w,y+h+2,z,1.45);
  }
  k.box(iron,x+27,y+38,z+33,101,79,40);
  for(let i=0;i<11;i++)k.box(i%2?slate:steel,x-16+8*i,y+45,z+54,4,66,6);
  k.col(ocher,x+46,y+61,z+73,14,94,[0,0,Math.PI/2]);
}
function still(k,x,z){
  const y=k.h(x,z);
  for(const a of [-1,1])for(const b of [-1,1]){
    k.bar(slate,[x+34*a,y-4,z+34*b],[x+19*a,y+118,z+19*b],5);
    k.bar(iron,[x+24*a,y+24,z+24*b],[x-21*a,y+93,z+21*b],3);
  }
  k.col(iron,x,y+115,z,49,9);
  k.col(cream,x,y+148,z,41,62);
  k.col(rust,x,y+149,z,42,21);
  for(const t of [121,134,162,176])k.col(iron,x,y+t,z,42,2);
  k.point(patina,x,y+195,z,50,39);
  k.col(steel,x,y+213,z,4,9);
  for(let i=0;i<17;i++)k.box(iron,x,y+8+i*11,z+47,13,2,2.5);
  for(const a of [-1,1])k.col(tin,x+6*a,y+97,z+47,1.6,195);
}
function farm(k,x,z){
  const y=k.h(x,z);
  k.box(wood,x,y+3,z,81,9,79);
  for(let i=0;i<5;i++){
    const dz=z+15*i-30;
    k.box(0x50361f,x,y+7,dz,76,5,11);
    for(let j=0;j<7;j++)k.rock(i%2?0x7f9034:0xb6b535,x-30+10*j,y+11,dz,5.8,3+k.rand()*7,4.5);
  }
}
function western(k,flavor){
  // Road camps where food, water and washing lines cluster around the well.
  if(flavor===0)still(k,82,-67);
  else if(flavor===1)derrickPlant(k,64,-78);
  else if(flavor===2)derrick(k,76,-70,k.h(76,-70),222,38);
  else if(flavor===3)k.extra.push(windmill());
  else shack(k,84,-58,87,61,41,tin);
  if(flavor===3)for(const i of [-1,1])k.bar(iron,[83+32*i,0,48],[83,316,48],8);
  if(flavor===3)k.col(iron,83,315,57,9,44,[Math.PI/2,0,0]);
  shack(k,-71,-67,97,81,66,patina);
  headhouse(k,-78,36,87,67);
  if(flavor!==3)stall(k,77,62,rust);
  for(const j of [-1,1])drum(k,-17,k.h(-17,-13),-12+j*16,olive);
  lantern(k,-31,-75);
}
function capital(k,id){
  if(id==='dallas'){
    lookout(k);headhouse(k,-75,52,109,86);
    shack(k,101,65,77,70,61,rust);
    stall(k,82,132,patina);
    cart(k,-99,121,ocher,false);
  }else if(id==='stockton'){
    stockade(k);
    derrickPlant(k,-91,-143);derrick(k,98,-137,-9,205,32);
  }else if(id==='austin'){
    capitalDome(k);
    for(const i of [-1,1])stall(k,124*i,82,i>0?patina:ocher);
  }else if(id==='san_antonio'){
    chapel(k);
  }else if(id==='abilene'){
    market(k);
  }else if(id==='junction'){
    ironGarden(k);
    for(const a of [-1,1])farm(k,145*a,98);
  }else if(id==='houston'){
    stadium(k);stall(k,-132,77,patina);cart(k,137,68,tin);
  }
}
export function district(k,t,far){
  const {id}=k,owner=t.owner,gear=t.buildings;
  const major=!!REGIONS[id].node||id==='junction'||id==='stockton';
  const dye=ORIGINS[owner].color,flavor=salt(id)%5;
  if(!major&&!far&&['sweetwater','odessa','carthage','denton'].includes(id)){
    // The four caravan forts retain their removable water tank and enclosed
    // interior, with an outer workyard that follows changes of ownership.
    k.extra.push(buildings(id,owner,gear));
    if(id==='odessa')derrickPlant(k,141,-124);
    if(id==='carthage')shack(k,-152,-131,97,61,48,rust);
    if(id==='sweetwater')cart(k,-148,105,brick);
    if(id==='denton')derrick(k,-119,-105,-3,245,27);
    k.exhaust(-96,177,43,.86);k.fire(101,5,143,.6);return;
  }
  const city=skyline(k,far);
  if(far){
    if(id==='junction'){distantGarden(k);return}
    if(id==='houston'){houstonAcrossTown(k);return}
    if(major)landmark(k.k,id);
    else{
      for(let j=-1;j<=1;j++)k.box(j?brick:steel,66*j,35,16*j,61,90+28*j,77);
      k.box(dye,0,86,18,94,16,95);
    }
    if(!city)k.box(wood,-75,84,-63,8,190,8);
    k.box(dye,-46,166,-63,59,39,9);
    return;
  }
  if(major){
    if(!['junction','san_antonio','austin','stockton','houston','dallas','abilene'].includes(id)){landmark(k.k,id);localDetails(k.k,id)}
    capital(k,id);
  }else if(city){
    shack(k,77,51,82,63,59,rust);headhouse(k,-76,55,84,72,patina);
    stall(k,27,-1,brick);
  }else western(k,flavor);
  const r=major?205:167;
  fortify(k,r,gear.includes('walls'),owner,dye);
  if(gear.includes('farm'))farm(k,r+21,-61);
  if(gear.includes('cistern'))still(k,-r-7,-33);
  if(gear.includes('workshop'))derrickPlant(k,-r+4,83);
  if(k.land(-r,50))utility(k,-r,55,-r+38,-134,139);
  lantern(k,r-124,r*.84,103);
  if(major)utility(k,r-9,57,r-42,-111,117);
  for(const j of [-1,1]){
    const x=j*(r-96),z=r*.83;
    if(k.land(x,z+35))fence(k,[x,z+22],[x+j*92,z-20],5);
  }
  const z=r*.87+33;
  if(k.land(-64,z)&&k.land(61,z)){
    // Leave room for two workers passing with packs. The vault itself
    // and the raised access platform have no walkable route through them.
    k.traffic.push([-51,z,58,z+6,1],[36,z+28,117,z+15,2]);
    if(id==='junction')k.traffic.push([-31,z-17,17,112,3]);
    else if(k.land(-100,-50))k.traffic.push([-11,-84,-20,33,3]);
  }
}
