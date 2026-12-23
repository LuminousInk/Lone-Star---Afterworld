import {PI,TAU,sin,cos,abs,both,metal,chrome,bronze,rubber,leather,paint} from '../forge.mjs';
import {ferrite,zinc,copper,dark,tyre,lead,cream,oxide,plate,worn,glasslight,up,disk,nut,lampUnit,hazard,fins} from './castings.mjs';

import {patina,flake,scratch,rimline} from './enamel.mjs';

export function belt(k,p){
  k.oval(tyre,rubber,[0,90,-1.72],[20.69,13.43,13.83]);
  k.form(p.trim,plate,[[82.21,8.9,8.41],[88.12,19.32,14.41],[95.34,22.01,15.55],[103.31,17.23,13.46]],.66);
  k.belt(dark,leather,98,21.88,15.84,7.73,0,.83,0,zinc,.69);
  k.at([0,0,12.36],[-.047,0,0],()=>{
    k.form(p.main,plate,[[77.51,3.49,1.77,1.26],[79.63,5.24,2.61,2.18],[89.92,9.04,3.65,2.27],
      [94.41,8.61,4.25,1.03],[96.47,7.26,2.49,1.23]],.53);
    k.plate(zinc,metal,[0,97.83,4.29],14.81,7.81,3.47,.74);
    k.plate(dark,metal,[0,97.83,6.12],13.6,6.59,1.21,.43);
    if(p.forge)hazard(k,[0,97.81,6.81],10.63,3.72);
    else{
      k.plate(p.trim,plate,[0,97.83,6.88],8.84,4.48,.83,.4);
      k.plate(p.mark,paint,[0,97.83,7.41],5.24,1.72,.58,.21);
    }
    for(const j of both){
      nut(k,[j*5.41,97.91,6.93],.67);nut(k,[j*4.16,89.68,6.07],.56);
    }
    fins(k,[0,85.32,5.13],[.13,0,0],6.74,4.21,3);
  });
  for(const s of both){
    k.at([s*15.64,96.07,11.12],[.16,s*.59,s*-.12],()=>{
      k.plate(p.scout?0x5e503f:dark,leather,[0,0,0],10.21,10.37,5.21,.86);
      k.plate(p.trim,plate,[0,2.2,2.77],10.97,5.64,2.16,.61);
      k.plate(zinc,worn,[0,-.61,3.87],2.64,5.27,.96,.41);
      nut(k,[0,-1.33,4.35],.59);
    });
    k.plate(ferrite,metal,[s*17.32,94,-10.31],10.06,11.62,6.38,1.26,[0,s*.61,0]);
    k.plate(p.trim,plate,[s*9.51,90.91,-13.44],15.36,13.71,4.56,1.51,[-.14,-s*.38,.21*s]);
    nut(k,[s*8.41,91.17,-15.48],1.36,[0,PI,0]);
  }
}
function ventPack(k,p){
  k.at([0,130.4,-16.64],[0,PI,0],()=>{
    const win=p.forge;
    k.plate(dark,metal,[0,0,0],36.38,41.27,12.44,2.38);
    k.plate(p.trim,plate,[0,-1.21,5.52],30.44,40.62,6.51,1.91);
    for(const j of both){
      k.at([j*15.72,1,4.67],[0,j*.13,0],()=>{
        k.tube(tyre,rubber,[0,-16.31,0],[0,17.83,0],4.88);
        k.tube(p.main,plate,[0,-12.4,0],[0,13.17,0],4.93);
        for(const y of [-14.1,-7.38,8,14.42]){
          k.tube(ferrite,metal,[0,y-1,0],[0,y+.91,0],5.41);
          k.ring(zinc,worn,[0,y+.81,0],5.17,.37,1,up);
        }
        const h=p.scout?21:win?30:24;
        k.tube(p.trim,metal,[0,16.11,0],[0,h,0],3.23);
        for(let i=17;i<h;i+=1.67)k.tube(lead,metal,[0,i,0],[0,i+.73,0],3.86);
        k.tube(tyre,metal,[0,h-.43,0],[0,h+1.31,0],3.17);
        k.ring(zinc,metal,[0,h+1.33,0],3.14,.46,1,up);
        for(const y of [-7,8])nut(k,[0,y,5.41],.66);
      });
      k.cable([[j*9.2,-13.31,8.6],[j*13,-19,8.59],[j*21,-16,3.47],[j*24,-4.51,-4.64]],1.23,tyre,ferrite,.96);
    }
    k.plate(p.main,plate,[0,12.84,8.71],24.62,11.34,7.54,1.09);
    for(const j of both)fins(k,[j*5.71,12.95,12.52],[0,0,0],9.21,7.04,6);
    k.plate(dark,metal,[0,-12.43,9.22],20.01,12.41,5.21,1.45);
    fins(k,[0,-14.44,11.84],[0,0,0],15.26,5.51,4);
    k.at([0,-1.81,9.02],[0,0,0],()=>{
      disk(k,dark,rubber,-3.61,11.42,4.73);
      disk(k,p.main,plate,1.03,10.11,2.97,12);
      disk(k,tyre,metal,3.91,8.47,.83);
      k.ring(zinc,worn,[0,0,4.14],9.01,.56);
      for(let j=0;j<12;j++){
        const a=j*TAU/12;
        k.plate(lead,worn,[6.61*sin(a),6.61*cos(a),5.16],1.81,4.06,1.26,.22,[0,-.31,-a+.39]);
        if(j%2===0)nut(k,[9.62*sin(a),9.62*cos(a),4],.58);
      }
      disk(k,copper,bronze,4.68,5.1,1.65);
      disk(k,tyre,rubber,6.01,3.9,.83);
      k.ring(p.sight,glasslight,[0,0,7],2.97,.64);
      nut(k,[0,0,7],1.44);
    });
    if(p.scout){
      for(const [j,h] of [[-1,45],[1,36]]){
        k.tube(p.trim,metal,[j*20.4,4,-3],[j*20.4,24,-3],1.13);
        k.tube(zinc,metal,[j*20.4,24,-3],[j*22,h,-3],.37,.17);
        k.stud(oxide,paint,[j*22,h,-3],.86,.84);
        for(let i=0;i<6;i++)k.ring(lead,worn,[j*20.4,16+i*1.21,-3],1.21,.24,1,up);
      }
    }
  });
}
// Separate overlapping chest pan, apron and a pair of independent latches.
// The smaller markings are painted on its curved face and weather with it.
function pan(k,p){
  const surface=(u,v,d=0)=>{
    const a=(u-.5)*2.34,f=cos(a),s=sin(a);
    const radius=18.44+7.36*sin(v*1.88)+1.73*v;
    return [(radius+d)*s,115.49+27.41*v+(5.69+1.12*v)*s*s,
      4.83+(13.26+4.12*sin(v*2.67)+d)*f+1.43*f**6-.86*v*v];
  };
  const steel=(u,v)=>surface(u,v,-1.41);
  k.sheet(p.trim,metal,22,11,steel);
  k.sheet(p.main,plate,k.fine?52:17,k.fine?31:12,surface,patina);
  for(const edge of [0,1]){
    k.sheet(lead,metal,32,1,(u,t)=>surface(u,edge,-1.63*t));
    rimline(k,u=>surface(u,edge),31,p.trim,edge?1.02:1.36);
    rimline(k,u=>surface(u,edge,.64),31,zinc,.39);
    rimline(k,v=>surface(edge,v),16,p.trim,.83);
    k.sheet(lead,metal,19,1,(u,t)=>surface(edge,u,-1.63*t));
  }
  for(const s of both){
    const x=.5+s*.207;
    const brace=[[s*12.23,134.21,19.68],[s*13.41,142.37,17.3],[s*14.78,146.83,14.94],[s*18.14,150.16,4.81]];
    k.strip(0x493929,leather,brace,4.91,[0,.46,1],zinc);
    k.at(surface(x,.683,.74),[-.193,s*.42,s*.049],()=>{
      k.plate(dark,metal,[0,0,-.16],6.21,11.39,2.73,1.07);
      k.plate(p.trim,plate,[0,.27,1.12],5.57,9.68,1.87,.81);
      k.buckle([0,.73,2.21],5.21,4.87,[0,0,0],zinc);
      nut(k,[0,-3.12,2.32],.81);
      k.plate(copper,bronze,[0,1.01,2.58],3.36,1.18,.48);
    });
    for(const u of [.028,.21,.333]){
      const x=.5+s*u;
      nut(k,surface(x,.079,.26),.68,[.211,s*u*1.77,0]);
    }
  }
  flake(k,surface,[[.68,.197,.026,.038],[.243,.422,.026,.077],[.514,.821,.034,.019],
    [.712,.24,.022,.055],[.648,.672,.017,.03],[.412,.38,.028,.05]]);
  scratch(k,surface,39);
  if(p.forge){
    k.at([0,129.17,22.96],[-.077,0,0],()=>{
      k.plate(p.trim,plate,[0,0,0],18.44,13.21,3.07,1.24);
      fins(k,[0,0,1.63],[0,0,0],13.33,8.82,6,zinc);
      for(const s of both){
        k.edge(copper,bronze,[s*9.11,4.91,1.04],[s*6.99,-6.17,1.17],1.11,1.41,.37);
        nut(k,[s*7.66,4.97,1.96],.71);
      }
    });
  }else if(p.scout){
    for(const j of [.27,.439]){
      const n=t=>.11*(t+j);
      k.sheet(j>.4?p.mark:cream,paint,28,4,(u,v)=>surface(.5+n(.53)*(u-.5)*2,j+v*.086-.111*abs(u-.5)*2,.108),patina);
    }
  }else{
    const a=i=>i*PI/5;
    for(let j=0;j<10;j++){
      const mark=i=>[(i%2?.48:1)*sin(a(i)),(i%2?.48:1)*cos(a(i))];
      const p1=mark(j),p2=mark(j+1);
      k.sheet(cream,paint,7,7,(u,v)=>surface(.5+.114*v*((1-u)*p1[0]+u*p2[0]),
        .451+.248*v*((1-u)*p1[1]+u*p2[1]),.101),patina);
    }
    k.sheet(cream,paint,64,2,(u,v)=>surface(.5+(.132+v*.009)*sin(TAU*u),.451+(.281+v*.019)*cos(TAU*u),.092),patina,true);
  }
}
export function torso(k,p){
  // Nested waist plates slide under the breastplate on each forward lean.
  k.form(tyre,rubber,[[96,14.57,12.17],[108,17.31,12.41],[128,22,15.33],[145,22.92,14.36]],.73);
  for(let i=0;i<5;i++){
    const y=101.41+4.47*i,w=15.96+.91*i,d=13.79+.77*i;
    k.form(i%2?p.trim:lead,plate,[[y,w-1.23,d-.78],[y+.74,w,d],[y+3.6,w-.22,d-.79]],.65,
      (q,a)=>{q[1]+=1.83*abs(sin(a));q[2]+=1.2*cos(a)**5},32,false);
    if(k.fine)for(const s of both)nut(k,[s*(w*.56),y+1.93,d-.38],.54);
  }
  k.form(p.main,plate,[[116.41,14.87,14.69],[118.24,19.44,15.67],[122.47,23.67,17.15],[130.28,25.71,18.16],
    [139.26,27.93,17.84],[144.51,26.64,16.29],[149.21,21.53,13.91],[150.01,18.51,13.32]],p.forge?.53:.711,
    (q,a,i)=>{q[1]+=(i<=3?6.14:2.16)*abs(sin(a))**1.48;q[2]+=2.09*cos(a)**7},44);
  for(const s of both){
    k.oval(ferrite,metal,[s*25.72,137.1,0],[8.39,11.07,13.21]);
    k.cable([[s*21.27,128,5],[s*20.76,119.41,9.53],[s*16,109.71,12.11],[s*12.7,102.16,12.34]],1.62,tyre,lead,.94);
    k.tube(zinc,chrome,[s*18,110.14,9.96],[s*20,123.86,9.16],1.29);
    k.at([s*19.71,132.36,13.73],[-.1,s*.71,0],()=>{
      disk(k,tyre,rubber,-1.23,4.13,3.21);
      disk(k,p.trim,plate,1.63,3.86,1.67,12);
      if(s>0)lampUnit(k,[0,0,3.06],[0,0,0],2.74,p.sight);
      else nut(k,[0,0,3.26],2.04);
    });
    // Braided return hoses disappear into the couplers behind the elbows.
    k.cable([[s*19.11,144.26,13.4],[s*21.34,153.2,8.01],[s*20.43,154.79,-3.71],[s*17.18,150.57,-12.71]],2.27,tyre,ferrite,1.13);
    k.tube(copper,bronze,[s*18.81,143.6,13.31],[s*20,147.09,11.71],3.29);
    k.ring(zinc,worn,[s*19.49,145.92,12.36],3.12,.37,1,[1.12,0,0]);
  }
  pan(k,p);ventPack(k,p);
  k.tube(tyre,rubber,[0,143,0],[0,163,0],10.53);
  for(let i=0;i<5;i++)k.tube(lead,metal,[0,148+i*2,0],[0,149+i*2,0],11.11);
  const throat=(q,a)=>{q[1]+=-5.23*cos(a)+1.21*abs(sin(a))};
  k.form(p.trim,plate,[[145.68,14.97,14.76],[146.41,18.21,18.53],[151.93,18.02,18.39],[152.68,16.71,17.07]],.78,throat,36,false);
  k.form(zinc,worn,[[151.61,18.14,18.55],[152.34,18.16,18.51],[153.03,16.74,17.24]],.78,throat,36,false);
}
