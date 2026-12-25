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
  if(far)k.box(c,x,y+base*.5-9,z,w,base+18,d);
  else{
    k.box(0x544b3d,x,y+base*.478-9,z,w*.53,base*.956+18,d*.53);
    k.box(c,x,y+base*.379-9,z-d*.105,w*.84,base*.758+18,d*.62);
    k.box(iron,x-w*.164,y+base*.49,z+d*.183,w*.19,base*.98,d*.29);
    k.box(cement,x,y+4,z,w+5,19,d+4);
  }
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
  // Slabs have real voids. Rows of broken curtain wall expose the core,
  // edge beams and hanging mullions rather than a black texture behind them.
  const colors=[amber,0xe49849,ivory,0xd89258,0x8e9072];
  const window=c===oldStone?0x483e33:c===teal?0x15383d:0x202e31;
  const waist=ruined?.664:.373+.25*((Math.abs(x*23-z*17))%11)/10;
  let seed=((x*7163+z*13497+h*21)>>>0);
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<levels;j++){
    const level=y+(j+.49)*dh,cap=j===levels-1,q=(j+1)/levels;
    const breakage=Math.max(0,1-Math.abs(q-waist)*4.17);
    const scar=ruined?Math.max(breakage,q*.957):breakage*.84+Math.max(0,q-.832)*.987;
    const cut=scar>.54&&j>0;
    const width=cut?w*(1-.26*scar):w+2;
    const shift=cut?(width-w)*.5:0;
    k.box(cap?steel:cement,x+shift,level+dh*.432,z,width,cap?4.1:2.74,d+2.84);
    if(cut){
      if(j%2){
        const rear=[x+w*.241,level+.47*dh,z+d*.477];
        k.bar(iron,rear,[x+w*.451,level-dh*.491,z+d*.713],1.247);
        k.span(tar,rear,[x+w*.544,level-.42*dh,z+d*.394],.714,dh*.736);
      }
      k.box(cement,x+w*.374,level+dh*.312,z-d*.134,w*.237,2.3,d*.686,[-.027,0,-.25*scar]);
      for(let n=0;n<4;n++){
        const x0=x+shift+width*.49,z0=z+d*(.16+.09*n);
        k.bar(n%2?rust:iron,[x0,level+dh*.429,z0],[x0+4+rand()*11,level+dh*.428-8.9*rand(),z0+2*rand()],.82);
      }
    }
    for(const side of [-1,1]){
      const vz=z+side*(d*.5-1.51),vx=x+side*(w*.5-1.51);
      // Doors, rooms and intact spandrels stay behind the outer jambs.
      if(!cut||side<0){
        k.box(frame,x,level-dh*.346,vz,w,dh*.223,3.9);
        k.box(frame,vx,level-dh*.346,z,3.8,dh*.199,d);
      }
      for(let b=-2;b<=2;b++){
        const u=x+.193*w*b,v=z+.193*d*b;
        const torn=scar*(.56+.72*(b+2)/4);
        const holes=rand();
        if(holes>.131+torn*.68){
          const lit=rand()<.079&&!cut;
          if(!cut||b<=0||side===-1){
            k.box(lit?colors[j%5]:rand()<.83?window:c,u,level+.51,vz,w*.176,dh*.672,2.4,undefined,lit);
            if(lit){
              k.box(iron,u+w*.027,level,vz+1.68*side,.798,dh*.68,1.74);
              k.box(iron,u,level+.112*dh,vz+1.96*side,w*.18,1.32,1.36);
              if(j%2)k.box(cement,u,level+.23*dh,vz+2.01*side,w*.177,dh*.19,1.28,[0,0,j%3?.066:-.194]);
            }else if((b+2*j+side)%5===0)
              k.box(frame,u,level-dh*.16,vz+1.81*side,w*.18,1.53,1.436,[.061*side,0,.181*b]);
          }
        }else if(holes<.137){
          k.box(iron,u,level+dh*.172,vz+2.1*side,w*.15,1.37,2.14,[.26*side,0,.3+rand()*.76]);
        }
        if(rand()>.19+scar*.62){
          const lit=rand()<.063&&!cut;
          if(!cut||side<0||b<0){
            k.box(lit?colors[(j+2)%5]:rand()>.23?window:c,vx,level+.42,v,2.35,dh*.691,d*.171,undefined,lit);
            if(lit)for(const s of [-1,1])k.box(iron,vx+side*1.97,level+s*dh*.145,v,1.5,1.63,d*.18);
          }
        }
        if(!cut||b<0||rand()>.7){
          k.box(frame,u+w*.089,level,vz+side*2,1.62,dh,2.41);
          k.box(frame,vx+side*2,level,v+d*.087,2.36,dh,1.49);
        }
      }
      if(cut&&side>0){
        k.bar(iron,[x-.19*w,level+dh*.49,vz],[x+.36*w,level-.46*dh,vz+5],1.94);
        k.bar(rust,[vx,level+.4*dh,z-d*.39],[vx+3,level-.24*dh,z+d*.28],1.15);
      }
    }
  }
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      const a=x+w*.49*i,b=z+d*.49*j;
      k.box(steel,a,y+base*.5,b,3.38,base+5,3.38);
      if(outline){
        // The landmark's illuminated corner trim is missing on damaged floors.
        k.box(0x399884,a+i*2,y+base*.214,b+2*j,1.67,base*.428,1.67,undefined,true);
        k.box(0x4baf98,a+i*2,y+base*.832,b+2*j,1.63,base*.336,1.63,undefined,true);
      }
    }
    if(outline){
      k.box(0x4da893,x,y+base,z+i*d*.51,w+3,2,2,undefined,true);
      k.box(0x4da893,x+i*w*.51,y+base,z,2,2,d,undefined,true);
    }
  }
  const low=y+base*(waist-.12);
  for(let i=0;i<6;i++){
    const a=x+(rand()-.36)*w*.8,b=z+d*.53;
    const reach=dh*(.32+rand()*1.85),q=a+rand()*28-8;
    k.bar(rand()>.45?rust:steel,[a,low+dh,b-3],[q,low+dh-reach,b+2+rand()*9],1.22);
    if(i===2)k.span(tar,[q,low+dh-reach,b+5],[x+w*.45,low,b+1],.76,26);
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
  if(k.id==='houston'&&k.land(5,-180))flyover(k,far);
  return true;
}
