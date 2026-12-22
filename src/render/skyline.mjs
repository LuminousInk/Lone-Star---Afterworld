// City blocks, steel frames, cracked curtain walls and interrupted freeway
// ramps. A different arrangement and set of landmarks identifies each city.
import {iron,brick,slate,tin,tar,cream,rust,amber,ivory,mint,steel} from './workyard.mjs';
const cement=0x857765,teal=0x285256,blueGrey=0x44585c,oldStone=0xae8661;
const plans={
  dallas:[
    [-138,-103,77,73,364,teal,1],[-66,-135,62,62,229,oldStone,2],
    [133,-117,78,68,260,blueGrey,3],[-151,19,55,67,145,cement,2],
    [-56,-55,69,70,137,teal,0],[132,-35,57,45,126,cement,2]],
  houston:[
    [-144,-81,71,82,311,teal,3],[142,-73,65,93,359,blueGrey,2],
    [-56,-137,76,62,288,cement,0],[53,-129,69,74,385,teal,1],
    [-142,15,73,56,152,oldStone,2],[145,17,69,53,129,teal,0]],
  austin:[
    [-134,-97,52,68,164,oldStone,2],[117,-98,66,74,238,blueGrey,0],
    [-54,-136,67,53,133,teal,0],[28,-143,64,58,172,oldStone,2]],
  san_antonio:[
    [-111,-103,60,62,205,oldStone,0],[-25,-103,72,59,116,brick,2],
    [94,-118,69,53,126,cement,2],[138,-23,42,68,143,teal,0]],
  corpus:[[-100,-58,64,62,207,cement,2],[0,-76,58,60,171,teal,0]],
  el_paso:[[93,-55,65,62,206,brick,2],[-19,-104,74,55,179,oldStone,0]],
  lubbock:[[-86,-54,76,66,172,oldStone,2],[22,-95,66,60,181,blueGrey,0]],
  worth:[[-81,-78,67,61,194,oldStone,2],[96,-111,58,50,158,slate,2]],
  waco:[[-113,-65,63,54,215,brick,2],[115,-57,45,64,118,slate,2]]
};
function tower(k,x,z,w,d,h,c,kind,far){
  const y=k.h(x,z),ruined=kind===2,outline=kind===1;
  const notch=ruined?h*.23:kind===3?h*.14:0,base=h-notch;
  const frame=c===teal?0x5b8179:c===blueGrey?0x879892:cement;
  k.box(c,x,y+base*.5-9,z,w,base+18,d);
  if(kind===3){
    const rise=notch/3;
    for(let i=0;i<3;i++)k.box(c,x,y+base+(i+.5)*rise,z,w-i*9,rise,d-i*9);
  }
  if(far){
    if(outline)for(const s of [-1,1])k.lamp(x+s*w*.49,y+h,z+d*.5,8,mint);
    if(ruined)k.box(c,x+w*.2,y+base,z,w*.57,notch,d);
    return;
  }
  const levels=Math.max(2,Math.floor(base/24)),dh=base/levels;
  // Broken glass bands, exposed concrete floor plates and lit apartments.
  const colors=[amber,0xf29944,ivory,0xe9a275,0x9fae86];
  for(let j=0;j<levels;j++){
    const level=y+(j+.46)*dh,cap=j===levels-1;
    const window=c===oldStone?0x483e33:c===teal?0x15383d:0x202e31;
    k.box(window,x,level,z,w+1,dh*.62,d+1);
    k.box(cap?steel:frame,x,level+dh*.44,z,w+(cap?7:3),cap?6:2.8,d+(cap?7:3));
    for(let b=-2;b<=2;b++){
      const on=k.rand(),a=x+w*b*.19,light=on<.138;
      if(light||on>.56)k.box(light?colors[j%5]:on>.78?tar:frame,a,level,z+d*.5+1.12,
        w*.143,dh*.48,1.22,undefined,light);
      if(k.rand()<.14)k.box(colors[(j+2)%5],x+w*.5+.95,level,z+d*b*.189,1.8,dh*.47,d*.136,undefined,true);
    }
    if(k.rand()>.63)k.box(iron,x-w*.28,level,z-d*.51,w*.34,dh*.43,3);
  }
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      const a=x+w*.49*i,b=z+d*.49*j;
      k.box(steel,a,y+base*.5,b,4.3,base+5,4.3);
      if(outline)k.box(0x40deb0,a+i*2,y+base*.5,b+2*j,2.65,base,2.65,undefined,true);
    }
    for(let j=-2;j<=2;j++){
      k.box(frame,x+w*j*.19+w*.087,y+base*.49,z+d*.5*i+2*i,1.75,base,2);
      k.box(frame,x+w*.5*i+2*i,y+base*.49,z+d*j*.19+d*.087,2,base,1.75);
    }
    if(outline){
      k.box(0x50d9ac,x,y+base,z+i*d*.51,w+3,3,3,undefined,true);
      k.box(0x50d9ac,x+i*w*.51,y+base,z,3,3,d,undefined,true);
    }
  }
  if(!ruined){
    k.box(iron,x-5,y+h+6,z,w*.61,15,d*.61);
    k.box(steel,x-5,y+h+14,z,w*.63,3,d*.66);
    for(const a of [-8,8])k.col(tar,x+a-5,y+h+17,z,6,7);
    if(kind){
      k.col(tin,x+8,y+h+29,z+6,1.6,52);
      k.lamp(x+8,y+h+55,z+6,4.5,0xfe4a20);
    }
    return;
  }
  const top=y+base;
  for(let layer=0;layer<3;layer++){
    const width=w*(.92-layer*.29);
    k.box(frame,x-w*.47+width*.5,top+layer*notch*.329,z,width,4,d*.93,[0,0,-.07*layer]);
  }
  for(let i=0;i<11;i++){
    const u=k.rand(),a=x+w*(u-.5),b=z+d*(k.rand()-.5);
    const size=notch*(1.19-u)*(.66+k.rand()*.54);
    k.box(i%2?rust:iron,a,top+size*.49,b,i%4?2.8:7,size+8,3,[.17*k.rand(),0,k.rand()*.36-.18]);
  }
  k.bar(steel,[x-w*.45,top+notch*.9,z+d*.43],[x+w*.48,top,z+d*.43],4.6);
}
function flyover(k,far){
  // A broken overpass behind the central block. Ends are jagged and the
  // guardrails sag at the break, with one lane already in the dirt.
  const z=-189;
  for(const [start,end,h,fall] of [[-214,-72,72,8],[-72,-33,64,12],[29,165,71,4],[165,215,67,33]]){
    const span=end-start,x=(start+end)/2,y=h-fall*.5,angle=-Math.atan2(fall,span);
    k.box(cement,x,y-6,z,span+2,13,67,[0,0,angle]);
    k.box(tar,x,y+1,z,span+1,3,62,[0,0,angle]);
    if(!far){
      for(const j of [-1,1])k.box(tin,x,y+5,z+30*j,span+1,6,3,[0,0,angle]);
      for(let i=10;i<span;i+=18)k.box(cream,start+i,h-fall*i/span+3,z,11,1.5,2,[0,0,angle]);
    }
    if(span>100)for(const j of [-1,1]){
      const ax=x+j*span*.37,low=k.h(ax,z);
      k.box(slate,ax,(low+y)/2-7,z,16,Math.max(8,y-low),37);
      k.box(cement,ax,y-16,z,24,12,65);
    }
  }
  if(!far)for(let i=0;i<7;i++)k.bar(rust,[-33,47,z-24+8*i],[-12+k.rand()*21,50-43*k.rand(),z-23+7*i],2.4);
}
export function skyline(k,far){
  const plan=plans[k.id];
  if(!plan)return false;
  for(const b of plan)tower(k,...b,far);
  if((k.id==='dallas'||k.id==='houston')&&k.land(5,-180))flyover(k,far);
  return true;
}
