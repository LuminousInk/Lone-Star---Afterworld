// Optional fittings for the close LOD. Separate the webbing, the helmet
// hardware and the lacing so they follow the head and chest independently.
import {sin,cos,PI,TAU,metal,copper,paint,leather,cloth,rubber,scaleColor} from './sculpt.mjs';
import {iron,steel,edge,brass,boot,wax,ivory,oxide,tan} from './kit.mjs';

export function cowl(k,s){
  if(!k.fine)return;
  for(const j of [-1,1]){
    const line=[[0,10.79,15.132],[6.563*j,7.41,13.941],[10.76*j,2.68,10.813],
      [11.711*j,-7.149,9.092],[14.16*j,-15.386,7.26]];
    const edgeThread=s.night?0x958465:0xd2b379;
    k.curve(boot,leather,line,.426,28,7);
    const ridge=line.map(([x,y,z])=>[x+j*.541,y+.163,z+.19]);
    k.curve(edgeThread,cloth,ridge,.127,29,6);
    for(let i=0;i<9;i++){
      const slot=i*.753;
      k.tube(edgeThread,cloth,[j*(11.213+slot*.107),.316-slot,10.841-slot*.166],
        [j*(11.956+slot*.087),-.144-slot,10.617-slot*.193],.064,.078,5);
    }
    for(let z of [0,1.6,3.2])k.curve(scaleColor(s.linen,1.09+.03*z),cloth,[
      [j*(10.626-z*.34),3.046,9.314],[j*(12.573-z*.31),6.741-z*.531,4.591],
      [j*11.842,6.21-z,-1.19],[j*11.743,3.765-z*1.41,-5.561]],.319,15,6);
    if(!s.night)continue;
    k.at([j*12.133,-.33,3.123],[0,j*1.514,0],()=>{
      k.tube(boot,leather,[0,0,-2.43],[0,0,.543],4.32,4.67);
      k.tube(iron,metal,[0,0,.431],[0,0,1.64],4.116,3.89);
      k.hoop(steel,metal,[0,0,1.34],3.73,.243);
      k.hoop(brass,copper,[0,0,1.634],2.697,.171);
      for(let i=0;i<7;i++)k.bolt([3.264*cos(i*TAU/7),3.264*sin(i*TAU/7),1.73],.234);
      for(let i=-2;i<=2;i++)k.box(0x211c19,rubber,[0,i*.711,1.756],[3.66-.41*Math.abs(i),.353,.251]);
    });
    k.curve(boot,leather,[[j*7.02,.31,12.77],[j*10.14,.418,11.27],
      [j*12.18,-.812,9.142],[j*13.26,.083,6.3]],.831,18);
    k.curve(copperColor,metal,[[j*13.113,-2.66,4.761],[j*13.919,-5.124,6.672],
      [j*14.46,-8.423,7.173],[j*14.646,-12.614,4.62],[j*13.04,-17.633,4.17]],.396,24);
  }
  if(s.night){
    k.curve(iron,metal,[[0,11.41,13.64],[0,14.34,8.36],[0,15.63,1.434],[0,15.14,-5.816],
      [0,12.191,-10.323],[0,5.542,-13.566]],.38,26);
    k.at([0,10.073,14.624],[.34,0,0],()=>{
      k.box(0x69503b,metal,[0,0,0],[3.67,4.541,.676],[0,0,0],.34);
      for(let i of [-1,1]){
        k.bolt([1.24*i,1.514,.42],.28,brass);
        k.box(ivory,paint,[.644*i,-.346,.44],[.333,2.117,.19],[0,0,PI/6*i]);
      }
    });
  }
}
const copperColor=0xb7844d;
export function webbing(k,s){
  if(!k.fine)return;
  const shadow=0x322116;
  for(let j of [-1,1]){
    k.curve(tan,leather,[[17.97*j,100.31,9.749],[16.994*j,115.603,10.48],
      [15.296*j,132.77,14.227],[15.18*j,144.371,12.31],[15.381*j,151.326,4.31]],.16,24,5);
    for(let i=0;i<9;i++){
      const y=135.572+.87*i;
      k.tube(0xaf8551,cloth,[j*15.341,y,14.211-.161*i],
        [j*15.046,y+.404,14.348-.16*i],.089,.083,6);
    }
    for(let y of [120.81,123.556,126.311]){
      k.hoop(brass,copper,[(14.75-.063*(y-121))*j,y,12.289+.201*(y-121)],.39,.088,[0,.294*j,0]);
    }
    if(!s.mutant)continue;
    k.at([j*19.23,143.876,7.443],[-.16,j*.599,j*.121],()=>{
      k.box(boot,leather,[0,0,0],[6.961,5.638,3.1],[0,0,0],.84);
      k.box(s.night?iron:wax,metal,[0,0,1.621],[6.473,4.192,1.167],[0,0,0],.43);
      for(let i of [-1,1])k.bolt([i*2.381,.118,2.241],.424,edge);
      k.box(brass,copper,[0,.178,2.181],[.931,4.178,.544]);
    });
  }
  if(s.mutant){
    // Bent brass cartridge loops follow the existing diagonal bandolier.
    for(let i=0;i<5;i++){
      const x=5.5-i*1.91,y=134.2-1.83*i,z=16.54-.16*i;
      k.at([x,y,z],[0,0,.786],()=>{
        k.box(shadow,leather,[0,-.041,.736],[2.11,2.316,.64],[0,0,0],.178);
        for(let j of [-1,1])k.box(tan,leather,[0,.782*j,1.066],[1.773,.173,.096]);
      });
    }
    if(s.night)k.at([-8.412,137.892,14.309],[-.15,-.36,-.27],()=>{
      k.box(boot,leather,[0,0,0],[8.742,6.81,1.7],[0,0,0],.638);
      for(let i of [-1,1]){
        k.bolt([i*3.372,.21,1.129],.314,brass);
        for(let j of [0,1])k.box(j?ivory:oxide,paint,[1.262*i,.53-1.321*j,1.052],
          [3.27,.601,.342],[0,0,-i*.574]);
      }
    });
  }
}
