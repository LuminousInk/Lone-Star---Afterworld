import {PI,TAU,cos,both,chrome,metal,hide,leather,brass,bronze,steel,bronzite,leatherRed,iron,black,coffee,
  chocolate,oxblood} from '../forge.mjs';
import {marshalStar} from './hats.mjs';

function cartridge(k,p,a,z,tall=false){
  k.at(p,[0,a,z],()=>{
    const y=tall?3.86:2.83;
    k.tube(brass,bronze,[0,-2.88,0],[0,y,0],.62,.64,10);
    k.tube(brass,chrome,[0,-2.73,0],[0,-3.18,0],.71,.74,10);
    k.tube(bronzite,chrome,[0,y,0],[0,y+1.84,0],.57,.14,10);
    k.oval(bronzite,chrome,[0,y+1.79,0],[.15,.24,.15]);
    k.belt(0x542d20,hide,.12,.79,.74,3.69,0,.07,0,null,.82);
  });
}
function bag(k,p,a,w=8,h=11,c=leatherRed){
  k.at(p,[.04,a,-.11],()=>{
    k.plate(coffee,hide,[0,.06,0],w+.44,h+.53,4.26,1.18);
    k.plate(c,leather,[0,0,1.58],w,h,3.96,1.26);
    k.plate(c,hide,[0,h*.28,3.23],w+.27,h*.58,1.54,.7,[.094,0,0]);
    k.plate(chocolate,leather,[0,.73,3.77],2.69,h*.54,.72,.26);
    k.stud(brass,bronze,[0,.1,4.31],.51);
    k.stitch([[-w*.43,h*.48,3.78],[-w*.43,.88,3.96],[0,.42,4.03],[w*.43,.88,3.96],[w*.43,h*.48,3.78]],bronzite,.073,1);
  });
}
export function utility(k,id){
  const center=id==='marshal',duel=id==='duelist',ranger=id==='ranger',witch=id==='witch';
  const tone=duel?0x27201e:witch?0x312335:ranger?0x7a3b21:0x593218;
  const upper=k.belt(tone,leather,100,16.95,11.98,5.47,-.56,.41,-.11,duel?iron:bronzite,.92);
  for(let i=1;i<18;i++){
    const a=i*TAU/18;
    k.plate(i%3?chocolate:bronzite,i%3?leather:bronze,upper(a,0,.25),1.54,5.71,.81,.25,[0,a,-.088]);
    k.stud(duel?steel:brass,metal,upper(a,1.45,.69),.3,.16,[0,a,0]);
  }
  k.buckle(upper(0,0,.57),6.56,5.82,[0,0,-.016],duel?steel:brass);
  const lean=id==='ribbon'?-4.2:ranger?1.24:4.38;
  const y=duel?91.36:ranger?96:93.22;
  const band=k.belt(tone,hide,y,19.37,14.11,5.89,lean,.45,-.57,witch?oxblood:bronzite,.96);
  if(!ranger&&!duel&&!witch)for(const s of both){
    const count=s<0&&id==='flint'?4:11;
    for(let i=0;i<count;i++){
      const a=s*(.35+i*.091);
      cartridge(k,band(a,0,1.19),a,lean*.044*cos(a-.52),center);
    }
  }
  k.at(band(0,0,1.04),[.067,0,lean*.043],()=>{
    const metalC=duel?steel:brass;
    k.plate(duel?black:coffee,hide,[0,0,0],11.32,6.87,1.28,1.38);
    for(const j of both)for(const i of both)k.stud(metalC,bronze,[j*4.61,i*2.14,.77],.421);
    if(ranger||witch)k.buckle([0,0,.96],7.4,6.32,[0,0,witch?PI/4:0],metalC);
    else{
      k.stud(metalC,bronze,[0,0,.68],4.32,.68);
      k.ring(metalC,chrome,[0,0,1.05],3.84,.26);
      k.stud(chocolate,leather,[0,0,1.31],3.13,.32);
      k.at([0,0,1.65],[0,0,0],()=>marshalStar(k,2.83,metalC));
    }
  });
  const hue=witch?0x372234:duel?0x35251d:ranger?0x87462c:tone;
  bag(k,band(-1.42,-1.8,1.13),-1.42,7.53,11.86,hue);
  for(const a of [1.74,2.28,-2.26,-2.91])bag(k,band(a,-.62,1.01),a,7.41,9.43,hue);
  if(ranger||duel||witch){
    bag(k,band(-.814,-3.97,1.73),-.81,10.68,14.16,hue);
    bag(k,band(1,-1.93,1.26),1.03,7.91,10.52,hue);
    for(let i=0;i<3;i++){
      const a=.35+i*.138;
      k.at(band(a,.92,1.3),[0,a,.19],()=>{
        k.tube(duel?steel:brass,metal,[0,-2.83,0],[0,4.91,0],1.11,1.01,12);
        k.belt(tone,hide,0,1.24,1.21,4.72);
        k.tube(witch?0x617f28:oxblood,hide,[0,4.51,0],[0,5.31,0],1.05,.91);
      });
    }
  }
  if(center)for(const s of both){
    k.seam(chocolate,hide,[upper(s*.21,.84,.02),[s*6.49,102.42,10.1],[s*8,98.34,11.52],band(s*.59,1.46,.24)],.57);
  }
}
