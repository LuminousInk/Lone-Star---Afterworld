import {PI,both,sin,cos,v,axis,lerp,rubber,metal,chrome} from '../forge.mjs';
import {tyre,lead,ferrite,zinc,up,side,disk,nut,jointCap} from './castings.mjs';
import {green,shade,china,white,navy,red,soot,brass,lacquer,bare,sgn,patina,flake,scratch,stripe,rimline,shellEdge} from './enamel.mjs';
export function t51Belt(k){
  k.oval(tyre,rubber,[0,89,-2.6],[20.31,13.8,13.43]);
  k.form(shade,lacquer,[[81.24,9.47,9.02],[86.23,17.66,13.38],[95.43,20.27,15.27],[101.4,16.38,14.1]],.79);
  k.form(green,lacquer,[[71.21,2.37,1.09,10.13],[73.67,5.98,2.41,12.43],[82.6,10.18,4.11,12.92],[91.79,13.26,4.42,12.91],[99.87,13.76,3.37,11.94]],.66);
  for(const y of [81.76,84.14,86.52])k.plate(shade,lacquer,[0,y,16.82],12.83,1.46,1.32,.49);
  k.belt(china,bare,91,21.26,16.11,5.69,.12,.64,1.36,zinc,.76);
  k.plate(china,bare,[0,91.37,17.43],20.78,4.97,2.66,1.21);
  for(const j of both)k.at([j*11.94,91.12,15.91],[.079,j*.38,-.14*j],()=>{
    k.plate(china,bare,[0,0,0],8.3,8.01,4.27,1.29);
    shellEdge(k,[0,0,2.12],[0,0,0],1.88);
    k.edge(zinc,bare,[-j*2.81,0,1.11],[-j*1.01,-6.29,1.64],1.48,1.67,.29);
  });
  for(const j of both){
    k.plate(shade,metal,[j*20.62,92.11,6.19],4.67,7.41,10.74,.77,[0,j*-.44,0]);
    k.plate(lead,metal,[j*21.78,98.56,4.37],4.81,9.32,12.61,.91,[0,j*-.41,0]);
    shellEdge(k,[j*23.54,97.74,6.48],side(j),2.69);
    k.plate(green,lacquer,[j*10.26,85.31,-12.47],17.06,17.97,5.23,1.6,[-.146,-j*.36,j*.14]);
  }
}
export function t51Limb(k,s,start,end,forearm){
  const h=v(start).distanceTo(v(end));
  k.at(end,axis(end,start),()=>{
    k.tube(tyre,rubber,[0,-1.17,0],[0,h+.62,0],6.64,7.38);
    if(!forearm){
      k.oval(tyre,rubber,[0,h,0],[11.91,11.57,11.14]);
      k.form(green,lacquer,[[4,7.76,7.31],[6.61,8.27,8.88],[h-9.93,10.42,10.74],[h-5.62,9.66,10.07]],.67);
      k.form(china,bare,[[13.61,9.41,10.31],[14.11,10.08,11.11],[h-6,11.03,11.82],[h-4.21,10.47,10.41]],.69);
      for(const j of both){
        k.tube(ferrite,metal,[j*5.21,.28,6.51],[j*5.21,16.36,7.37],1.71);
        k.tube(zinc,chrome,[j*5.21,1.18,6.76],[j*5.21,8.62,7.06],1.19);
      }
      k.oval(soot,rubber,[0,.08,0],[9.31,9.67,8.69]);
      jointCap(k,[s*7.92,0,0],side(s),5.41,lead);
      k.plate(china,bare,[s*6.83,15.11,7.93],7.86,6.51,2.43,.83,[0,s*.72,0]);
      k.tube(ferrite,metal,[s*8.04,1.34,2.37],[s*10.03,13.86,3.53],1.42,1.98);
      k.tube(zinc,bare,[s*8.03,1.34,2.37],[s*8.88,6.68,2.89],1.46,1.46);
      nut(k,[s*7.42,15.32,9.17],1.11,[0,s*.62,0]);
    }else{
      k.tube(lead,metal,[0,-.41,0],[0,h-7,0],7.48,9.23);
      // A travelling elbow cup meets the flared top of the vambrace.
      k.form(0x5c5752,bare,[[h-13.26,9.24,10.17],[h-8.17,9.78,10.22],[h-3.18,9.24,9.17],
        [h+2.08,8.34,8.91],[h+5.87,5.9,6.57]],.86);
      k.ring(0x3d392f,metal,[0,h-6.64,0],9.83,.67,1,up);
      const shell=(u,t,d=0)=>{
        const a=(u-.5)*PI*2,r=9.79+.59*sin(PI*t)-.63*t*t;
        return [(r+d)*sgn(sin(a),.64),1.19+t*(h-3.01-2.59*cos(a)),(r+d+1.29)*sgn(cos(a),.64)];
      };
      k.sheet(green,lacquer,k.fine?48:14,k.fine?26:9,shell,patina,true);
      for(const [a,b,c] of [[.02,.077,navy],[.077,.115,white],[.115,.152,red],[.953,.995,china]])stripe(k,shell,a,b,c);
      for(const y of [0,1]){
        rimline(k,u=>shell(u,y),32,zinc,.47);
        k.sheet(soot,metal,32,1,(u,t)=>lerp(shell(u,y),shell(u,y,-2.84),t));
      }
      k.at([6.24*s,14.63,9.63],[0,s*.52,.021*s],()=>{
        k.plate(soot,metal,[0,0,0],5.88,20.31,2.31,1.11);
        k.plate(green,lacquer,[0,0,1.07],4.68,19.49,1.81,1.19);
        for(const y of [-7.16,7.16]){
          diskFastener(k,[0,y,2.04]);
        }
      });
      scratch(k,shell,31);
      flake(k,shell,[[.469,.213,.045,.043],[.346,.533,.012,.077],[.759,.892,.062,.032],
        [.444,.818,.027,.033],[.694,.212,.036,.033],[.625,.943,.026,.075]]);
      for(const end of [.24,.79]){
        const q=shell(.5-.126*s,end,.23);
        nut(k,q,.59,[0,-s*.64,0],lead);
      }
      k.tube(ferrite,metal,[0,-1,0],[0,2.61,0],8.24);
      k.ring(lead,bare,[0,.63,0],8.08,.44,1,up);
    }
  });
}
function diskFastener(k,p){
  k.at(p,[0,0,0],()=>{
    disk(k,tyre,metal,-.24,1.69,.47);disk(k,zinc,bare,.14,1.16,.53);
    k.plate(ferrite,metal,[0,0,.69],1.31,.39,.17);
  });
}
export function t51Hand(k,s,wrist){
  k.at(wrist,[-.09,.131*s,.04*s],()=>{
    k.oval(tyre,rubber,[0,-3,0],[5.21,6.78,6.95]);
    k.plate(lead,bare,[2.51*s,-4.78,0],6.72,10.73,13.47,1.43);
    k.plate(shade,lacquer,[5.66*s,-3.89,0],2.96,7.19,14.15,1.17);
    for(const j of both)nut(k,[7.13*s,-2.43,4.97*j],.81,side(s));
    for(let i=0;i<4;i++){
      const z=3.49*(1.5-i);
      const a=[s*3.81,-7.46,z],b=[s*2.71,-12.89,z],c=[s*-1.68,-14.31,z],d=[s*-5.36,-11.62,z];
      k.oval(tyre,rubber,[-1.41*s,-8.93,z],[3.94,4.21,1.86]);
      k.plate(zinc,bare,[s*5.44,-4.43,z],2.89,8.91,3.13,.77,[0,0,-.16*s]);
      for(const [p,q] of [[a,b],[b,c],[c,d]]){
        k.oval(soot,rubber,p,[2.1,2.24,1.84]);
        k.edge(0x827b6b,bare,lerp(p,q,.14),lerp(p,q,.9),3.64,3.22,.73);
      }
      nut(k,[s*5.68,-8.03,z],.71,side(s));
      k.plate(0x655f53,metal,[s*4.71,-10.77,z],1.57,4.18,3.4,.74,[0,0,-.21*s]);
    }
    k.oval(soot,rubber,[-4.28*s,-4.12,5.81],[3.23,4.74,2.68]);
    k.edge(brass,bare,[-3.91*s,-4.61,7.07],[-6.44*s,-10.62,4.36],3.97,3.83,.84);
    nut(k,[-4.52*s,-5.71,8.71],.91);
  },[1.18,1.14,1.15]);
}
