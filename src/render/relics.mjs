import {depot} from './ward.mjs';
import {airstrip} from './airstrip.mjs';
import {motorPool} from './motorpool.mjs';
import {terminal} from './petro-docks.mjs';
import {rocketPark} from './launch.mjs';
import {wreckage} from './miniatures.mjs';
import {regionalOffice} from './headquarters.mjs';
import {stadium,houstonAcrossTown} from './arena.mjs';
import {skyline} from './skyline.mjs';
import {rust,iron,brick,slate,tar,wood,patina,steel,olive,shack,drum,fence,derrick} from './workyard.mjs';
import {cart,utility,lantern,stall} from './streets.mjs';
const {PI,sin,cos}=Math;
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
  if(id==='space'){rocketPark(k,far);return}
  if(id==='galveston'){terminal(k,far);return}
  if(far){
    if(id==='houston'){houstonAcrossTown(k);return}
    k.box(iron,-23,42,25,47,116,53,[0,.19,.12]);
    k.box(slate,27,51,-32,47,127,65,[0,.14,-.22]);
    return;
  }
  const city=skyline(k,false);
  if(id==='houston'){stadium(k);k.fire(-69,21,106,1);return}
  if(!city&&!['sam','hood','dyess'].includes(id))ruinShell(k,-62,-94,91,5);
  if(id==='dyess'){airstrip(k);return}
  if(id==='sam'){depot(k);return}
  if(id==='hood'){
    motorPool(k);
  }else {
    if(id==='worth')regionalOffice(k);else wreckage(k.k,id);
    if(id==='waco')utility(k,-141,51,139,51,109);
    if(id==='amarillo')k.point(iron,65,101,18,83,204);
  }
  if(!['waco','hood','worth'].includes(id))cart(k,-9,77,brick);
  for(let i=0;i<30;i++){
    const a=k.rand()*6.28,x=118*sin(a),z=113*cos(a),y=k.h(x,z);
    if(!k.land(x,z)||id==='hood'&&(z<97||x<41)||id==='worth'&&z>0&&Math.abs(x+7)<50)continue;
    k.rock(i%2?slate:brick,x,y,z,6+k.rand()*13,6+14*k.rand(),10,[k.rand(),k.rand(),0]);
  }
}
export function camp(k,far){
  if(k.id==='houston'){
    skyline(k,far);
    if(far){houstonAcrossTown(k);return}
    stadium(k);shack(k,-138,-23,53,46,46,slate);
    stall(k,127,70,patina);cart(k,-130,71,olive,false);
    lantern(k,-93,115,75);
    fence(k,[149,41],[149,-57],6);
    k.fire(22,12,157,.94);drum(k,22,0,158,iron,6);
    k.traffic.push([-125,148,94,156,2]);
    return;
  }
  k.box(wood,-22,19,0,56,44,50);
  if(far)return;
  shack(k,-48,-23,71,55,52,slate);
  stall(k,28,39,patina);
  cart(k,-60,63,olive,false);
  derrick(k,58,-52,0,136,28);
  utility(k,87,27,-59,-81,92);
  lantern(k,-45,38,79);
  fence(k,[66,61],[86,-55],4);
  k.fire(-1,12,83,.94);drum(k,0,0,84,iron,6);
  k.traffic.push([-108,7,-54,18,2]);
}
