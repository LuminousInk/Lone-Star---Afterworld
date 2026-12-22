import {wreckage,landmark} from './miniatures.mjs';
import {skyline} from './skyline.mjs';
import {rust,iron,brick,slate,tin,tar,cream,wood,ivory,glass,patina,steel,olive,shack,drum,fence,derrick} from './workyard.mjs';
import {sign,cart,utility,lantern,stall} from './streets.mjs';
const {PI,sin,cos}=Math;
function gantry(k){
  for(const i of [-1,1]){
    k.box(cream,121+i*17,86,-47,15,148,18);
    k.point(ivory,121+i*17,167,-47,9,18);
    k.col(iron,121+i*17,22,-47,12,19);
    for(const j of [-1,1])k.box(iron,-17+i*31,155,-64+j*30,7,299,7);
    for(let j=0;j<8;j++){
      const x=-17+31*i,h=36*j;
      k.bar(rust,[x,h,-94],[x,h+36,-33],4.4);
      k.bar(rust,[x,h,-33],[x,h+36,-94],4.4);
      k.box(steel,-17,h+9,-65,71,4,72);
      k.bar(rust,[-47,h,-33],[14,h+36,-33],4);
    }
  }
  for(const j of [113,209,275]){
    k.box(iron,51,j,-58,90,14,13);
    k.box(rust,48,j+12,-54,91,4,5);
    for(let i=1;i<7;i++)k.box(tin,12+i*11,j+11,-55,2,11,2);
  }
  k.lamp(-18,314,-92,8,0xf56628);
  k.box(iron,40,22,-51,251,46,131);
  for(const x of [-72,-31,86,145])for(const z of [-101,4])k.box(slate,x,-32,z,14,80,15);
  k.box(steel,40,42,-51,253,11,133);
  k.box(slate,-88,49,12,87,99,90);
  sign(k,'JSC',-88,67,58,81,36,0x213d59);
  for(let j=0;j<4;j++)k.box(tar,-88,19+j*8,59,71,5,3);
}
function armor(k){
  for(const s of [-1,1]){
    k.box(tar,0,21,s*32,130,39,20);
    for(let j=-3;j<4;j++){
      k.col(steel,17.5*j,20,s*43,9.2,3,[PI/2,0,0]);
      k.col(olive,17.5*j,20,s*45,5.4,4,[PI/2,0,0]);
    }
    k.box(iron,0,39,s*32,145,7,25);
  }
  k.box(olive,0,44,0,134,26,62);
  k.col(iron,-11,61,0,39,12);k.col(0x687349,-9,78,0,36,30);
  k.col(iron,-15,94,6,15,4);
  k.col(olive,72,85,0,6,155,[0,0,1.51]);k.col(iron,143,89,0,8,19,[0,0,1.51]);
  k.col(tar,-31,117,-10,1.3,71);
  k.box(cream,-10,79,35,21,9,2);
  k.box(cream,-10,79,35,9,21,2);
}
function hospital(k){
  k.box(tin,0,65,-43,205,150,89);
  k.box(slate,0,144,-43,215,13,98);
  for(const i of [-1,1]){
    k.box(cream,i*83,52,23,52,111,121);
    for(let j=0;j<3;j++){
      k.box(glass,i*83,20+j*31,84,41,17,3);
      k.box(wood,i*83,20+j*31,89,44,4,4,[0,0,-.29]);
      k.box(glass,0,53+j*25,3,180,13,4);
    }
  }
  k.box(iron,0,12,35,81,29,76);
  k.box(cream,-9,141,3,77,76,11);
  k.box(0xb21a16,-9,143,11,54,20,4);
  k.box(0xb21a16,-9,143,11,20,54,4);
  cart(k,7,103,ivory);
}
function ruinShell(k,x,z,w,stories){
  const y=k.h(x,z),h=stories*27;
  k.box(iron,x-w*.3,y+h*.48,z,w*.36,h+13,53);
  for(let i=0;i<stories;i++){
    const a=k.rand()*.31-.155;
    k.box(i%2?slate:steel,x,y+27*i,z,w,7,58,[a,0,a]);
    for(let j=0;j<3;j++){
      const u=x-26+j*23;
      k.box(tar,u,y+19+27*i,z-23,4,37,4);
      if(k.rand()>.6)k.box(wood,u,y+27*i,z+21,28,8,3,[0,0,a*3]);
    }
  }
  for(let j=0;j<9;j++){
    const u=x+w*(k.rand()-.5);
    k.bar(rust,[u,y+h-33,z+15],[u+k.rand()*15,y+h+k.rand()*21,z+24],2.7);
  }
  k.box(steel,x+28,y+h*.38,z+35,24,h*.89,44,[.44,0,-.24]);
}
export function remains(k,far){
  const {id}=k;
  if(far){
    k.box(iron,-23,42,25,47,116,53,[0,.19,.12]);
    k.box(slate,27,51,-32,47,127,65,[0,.14,-.22]);
    return;
  }
  const city=skyline(k,false);
  if(!city&&!['space','sam','galveston'].includes(id))ruinShell(k,-62,-94,91,5);
  if(id==='sam')hospital(k);
  else if(id==='hood'){
    armor(k);shack(k,59,-117,133,87,51,olive);derrick(k,112,-52,0,195,32);
    sign(k,'FORT HOOD',57,50,-68,99,20,olive,cream,-.09);
  }else if(id==='galveston'){
    for(let i=0;i<2;i++){
      k.col(steel,51-i*133,95,-60,12,200);
      k.col(rust,51-i*133,174,-60,13,28);
    }
    k.bar(iron,[-92,198,-60],[68,199,-60],14);
    for(let i=-4;i<=4;i++)k.box(iron,i*28,12,11,26,14,121);
    for(let i=-2;i<=2;i++)for(const dir of [-1,1]){
      k.col(wood,i*52,-44,11+dir*54,9,137);
      k.col(tin,i*52,13,11+dir*54,11,9);
    }
    for(let i=-5;i<=5;i++)k.bar(i%2?iron:steel,[-151+(i+5)*24.2,209+(i+5)*6.35,-61],[-129+(i+5)*24.2,228+(i+5)*6.35,-61],3);
    k.box(iron,65,201,-64,69,8,57);
    for(const i of [-1,1])k.bar(slate,[51,190,-60],[51+21*i,267,-59],5);
    k.box(slate,65,222,-64,55,36,52);
    for(const j of [0,18])k.bar(rust,[-151,209+j,-61],[117,281+j,-61],7);
    k.bar(iron,[-131,212,-61],[-131,73,-61],3);
    k.loop(rust,-131,70,-61,11);
  }else {
    wreckage(k.k,id);
    if(id==='space')gantry(k);
    if(id==='waco')utility(k,-141,51,139,51,109);
    if(id==='dyess')derrick(k,86,-62,0,206,32);
    if(id==='amarillo')k.point(iron,65,101,18,83,204);
  }
  if(!['sam','galveston','space','waco','hood','dyess','worth'].includes(id))cart(k,-9,77,brick);
  for(let i=0;i<30;i++){
    const a=k.rand()*6.28,x=118*sin(a),z=113*cos(a),y=k.h(x,z);
    if(!k.land(x,z)||id==='galveston')continue;
    k.rock(i%2?slate:brick,x,y,z,6+k.rand()*13,6+14*k.rand(),10,[k.rand(),k.rand(),0]);
  }
}
export function camp(k,far){
  k.box(wood,-22,19,0,56,44,50);
  if(far)return;
  shack(k,-48,-23,71,55,52,slate);
  stall(k,28,39,patina);
  cart(k,-60,63,olive,false);
  if(k.id==='houston'){
    skyline(k,false);landmark(k.k,k.id);
    sign(k,'ROCKETS',0,145,13,161,33,0x78311b);
  }else{
    derrick(k,58,-52,0,136,28);
    utility(k,87,27,-59,-81,92);
  }
  lantern(k,-45,38,79);
  fence(k,[66,61],[86,-55],4);
  k.fire(-1,12,83,.94);drum(k,0,0,84,iron,6);
  k.traffic.push([-108,7,-54,18,2]);
}
