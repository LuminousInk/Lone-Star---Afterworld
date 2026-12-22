import {PI,TAU,sin,cos,abs,metal,copper,cloth,paint,rubber,leather,lamp,skin,scaleColor} from './sculpt.mjs';
import {iron,steel,edge,brass,coal,boot,wax,tan,seam,ivory,oxide,amber} from './kit.mjs';

export function fieldPocket(k,p,rot,sz,color=wax,stud=true){
  const [w,h,d]=sz;
  k.at(p,rot,()=>{
    k.box(color,leather,[0,0,0],sz,[0,0,0],1.4);
    k.box(scaleColor(color,1.13),leather,[0,.31*h,.49*d],[w*1.04,h*.46,d*.31],[.04,0,0],.72);
    k.box(boot,leather,[0,.12*h,d*.62],[w*.29,h*.5,.78],[0,0,0],.42);
    if(stud)k.bolt([0,.04*h,d*.71],.55);
    if(k.fine)for(const x of [-1,1])k.edge(boot,leather,[x*w*.41,-h*.39,d*.48],[x*w*.41,.034*h,d*.48],.14);
  });
}
function bootForm(k,s,j){
  const h=s.heavy,c=h?iron:boot;
  k.form(coal,rubber,[[.01,5.76,14.38,4.85],[.93,6.23,15.41,4.82],[3,6.22,15.4,4.82],[3.6,5.92,15.08,4.82]],.66);
  if(k.fine)for(let z=-7;z<=17;z+=3.1)k.box(coal,rubber,[0,1.27,z],[12.83,2.2,1.93],[0,0,0],.53);
  k.form(c,h?metal:leather,[[3.13,6.15,15.18,4.8],[4.07,6.12,15.09,4.8],[6.9,5.91,14.91,4.62],[8.4,5.79,13.68,3.94],
    [10,5.65,9.67,.77],[14,5.75,8.35,-.34],[18,5.96,8.26,-.5],[23,6.22,8.44,-.3]],.72);
  k.form(h?s.paintwork:0x514131,h?paint:leather,[[3.67,6.31,6.51,13.81],[5.8,6.18,6,13.81],[7.9,5.82,5.96,13.81],[8.64,5.14,5.47,13.65],[8.91,4.25,5.07,13.42]],.71);
  for(const y of [12.4,17.6,21.65]){
    k.form(h?steel:wax,h?metal:leather,[[y-1,6.3,8.7,-.31],[y+1,6.38,8.73,-.31]],.8);
    k.box(brass,copper,[4.78*j,y,5.53],[2.6,2.56,.87],[0,j*.78,0],.32);
    k.box(iron,metal,[5.13*j,y,5.87],[1.46,1.31,.9],[0,j*.78,0]);
  }
}
function leg(k,s,j){
  const drift=j*(s.heavy?6:5),near=j>0?8:-8;
  k.at([j*12,0,0],[0,0,0],()=>{
    k.at([drift,0,near],[0,j*.192-.042,0],()=>bootForm(k,s,j));
    const color=s.heavy?iron:scaleColor(s.linen,.62);
    const crease=(p,a,i)=>{
      const fold=(sin(4*a+i*2)*.38+cos(7*a-i*.32)*.24);
      p[0]+=sin(a)*fold;p[2]+=cos(a)*fold;
    };
    k.form(color,cloth,[[19,5.94,7,near,drift],[23,6.3,7.93,near,drift],[26.2,7.84,8.36,near,drift],
      [29.7,7.46,8.12,near,drift],[35,7.97,8.5,near+.48,drift*.88],[41,7.16,8.26,near+1.7,drift*.78],
      [43,7.61,8.53,near+1.85,drift*.7],[45.2,6.92,8.13,near+2.1,drift*.66],[49,7.54,8.43,near+2.7,drift*.6],
      [52.34,7.74,8.6,near+2.6,drift*.59],[56.7,8.24,8.93,near*.85+2.4,drift*.55],
      [60,8.6,9.17,near*.84+1.8,drift*.48],[66,9.18,10.39,near*.66+.83,drift*.4],
      [70.6,9.53,10.76,near*.63,drift*.32],[76.42,10.28,11.63,near*.45,drift*.24],
      [82.3,10.75,12.47,near*.35,-j],[88.5,11.61,12.84,near*.27,-j*1.79],
      [94,10.24,11.73,.58,-j*2.62],[97,7.14,10,-.14,-j*3]],.91,crease,24);
    k.at([drift*.62,49.7,near+2.7],[j*.12,j*.063,0],()=>{
      for(const y of [-4.1,3.6])
        k.form(boot,leather,[[y-1.3,7.9,8.6],[y+1.33,8.17,8.71]],.81);
      k.oval(iron,rubber,[0,0,7.33],[8.24,9.26,4.73]);
      k.oval(s.heavy?s.paintwork:0x685442,s.heavy?paint:leather,[0,0,8.28],[7.46,8.27,4.64]);
      for(const dx of [-1,1])for(const dy of [-1,1])k.bolt([dx*5,dy*3.66,11.15],.64,edge);
      if(s.heavy)for(const y of [-1.5,.74])k.box(coal,rubber,[0,y,12.75],[7.8,.64,.4]);
    });
    if(s.heavy){
      k.at([drift*1.08,0,near-.72],[.044,0,j*.034],()=>{
        k.form(steel,metal,[[17.6,6.92,9.32,-.72],[20,7.91,9.96,-.41],[38,9.14,10.76,.05],[42,8.41,9.39,.6],[43,7.87,8.64,.3]],.71);
        k.form(s.paintwork,paint,[[26.1,8.87,10.65,-.31],[28,9.12,10.86,-.22],[35.28,9.52,11.1,-.12],[36.78,9.49,11.23,-.08]],.77);
        k.box(iron,rubber,[0,31,10.5],[3.3,19.8,2.42],[.025,0,0],.62);
        for(const y of [23,38])k.bolt([0,y,11.86],.74);
      });
      k.at([drift*.29,70,near*.64],[-j*.192,j*.128,j*.08],()=>{
        k.form(steel,metal,[[-9,9.53,11.27],[-8,10.11,11.89],[7,11.6,13.43],[9.4,11.2,12.43]],.73);
        for(const y of [-6,6.3])k.box(iron,metal,[0,y,12.78+y*.081],[12.55,1.47,2.41],[0,0,0],.34);
        for(const x of [-4.1,4.1])for(const y of [-6,6])k.bolt([x,y,13.82+.079*y],.65);
      });
      k.tube(steel,metal,[j*10,42,near+1.4],[j*10,62,near*.89],1.81);
      k.tube(iron,metal,[j*10,32,near+.42],[j*10,46,near+1.06],2.6);
    }else{
      k.at([drift*.37,68,near*.62],[j*.214,0,j*.085],()=>{
        for(const y of [-4,4.2])k.form(boot,leather,[[y-1.14,10.17,11.56],[y+1.16,10.51,11.98]],.92);
        fieldPocket(k,[j*9.76,.8,3.41],[0,j*1.24,.04],[11,13,5.2],j>0?wax:0x584837);
      });
      k.curve(boot,leather,[[j*11.46,81,near*.31],[j*10.43,71,near*.49],[j*9.6,61,near*.68+1]],.39);
    }
  });
}
export function lowerBody(k,s){
  k.form(scaleColor(s.linen,.64),cloth,[[82,15.87,11,-1],[87,19.8,13,-1.1],[92,20,13.93,-.2],[100,18.5,13.55,.4]],.84);
  k.legGroups=[];
  for(const j of [-1,1]){
    const first=k.p.length/3;
    leg(k,s,j);k.legGroups.push({s:j,first,last:k.p.length/3});
  }
  k.form(boot,leather,[[93,20.93,15.27,0],[94,21.28,15.65],[100.17,21.27,15.74],[101,20.67,15.38]],.86);
  k.box(brass,metal,[0,97.35,15.7],[10.65,6.41,1.67],[0,0,0],.65);
  k.box(iron,metal,[0,97.4,16.3],[8.88,4.73,1.07]);
  k.box(s.color,paint,[0,97.4,17],[5.26,.86,.32]);
  for(const j of [-1,1]){
    for(let i=0;i<3;i++){
      const a=.54+i*.57;
      fieldPocket(k,[j*21.47*sin(a),95-i*.91,16.32*cos(a)],[0,a*j,0],[i?9.32:8.92,i===2?13.24:10.35,5.22],i===1?0x8d5c32:0x59402b);
    }
    k.box(coal,rubber,[j*9.1,96.65,-14.5],[8,8,5],[0,-j*.54,0],.72);
    if(s.heavy){
      k.box(iron,metal,[j*9,85.44,15.37],[15.06,12.9,2.69],[-.19,j*.26,-j*.06],1.02);
      k.box(edge,metal,[j*9,80.47,17.11],[13.74,.76,1.55],[0,j*.26,0]);
    }
  }
  if(s.cowboy||s.hood){
    const drape=(u,t)=>{
      const edge=.57+.39*t,a=edge+(TAU-2*edge)*u;
      const waves=(.4+1.9*t*t)*(sin(12*a+.59*t)*.62+.21*cos(a*15-.63*t));
      const length=(s.hood?53:49)+6*cos(a+.31)+1.35*sin(a*8)+3.18*sin(a);
      const x=(21.55+12.9*t+waves)*sin(a);
      const z=(15.46+9.21*t+waves)*cos(a)-.68-t*t*6.91;
      return [x,96.38-length*t,z];
    };
    k.patch(s.linen,cloth,k.fine?72:16,k.fine?24:6,drape);
    if(k.fine){
      const seam=s.hood?scaleColor(s.linen,.68):boot;
      for(const u of [0,1,.224,.777])
        k.curve(seam,cloth,[0,.2,.4,.6,.8,1].map(t=>drape(u,t)),.31,14);
      k.curve(seam,cloth,Array.from({length:73},(_,i)=>drape(i/72,.986)),.39,74);
    }
  }
}
