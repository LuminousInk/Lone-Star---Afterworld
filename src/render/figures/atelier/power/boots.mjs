import {PI,TAU,sin,cos,abs,both,v,axis,lerp,metal,paint,chrome,rubber,bronze} from '../forge.mjs';
import {dark,tyre,ferrite,lead,zinc,rim,copper,plate,worn,up,side,chevron,hazard,star,cream,jointCap,nut,fins} from './castings.mjs';
import {lacquer,bare,green,china,navy,red,shade,patina,sgn,scratch,shellEdge,rimline} from './enamel.mjs';

export function sole(k,s,p){
  k.at([s*14.13,0,0],[0,0,0],()=>{
    const c=p.t51?green:p.main,finish=p.t51?lacquer:plate;
    // The flat section of each lug sits just above y=0. The heel and
    // toe bevels also take part in the gait solver's support function.
    k.form(tyre,rubber,[[.91,9.41,17.41,5.89],[1.37,10.16,18.21,5.87],[3.79,10.27,18.26,5.91],
      [4.46,9.63,17.55,5.91]],.43,null,36);
    for(let i=0;i<9;i++){
      const j=i===0||i===8?2.61:i===1||i===7?.83:0;
      for(const a of both)k.plate(dark,rubber,[a*(5.1-j*.41),1.05,-10+i*3.99],9.41-j,2.09,2.96,.34,[0,-a*.137,0]);
    }
    k.form(lead,metal,[[3.94,9.96,17.79,5.91],[4.31,10.63,18.69,5.91],[5.46,10.46,18.43,5.93],
      [6.4,9.91,17.64,5.85]],.51);
    k.form(p.trim,plate,[[5.41,9.9,17.9,5.5],[8.43,9.76,17.31,5.32],[11,9.31,15.36,4.06],
      [14.81,8.37,11.16,1.26],[16.09,7.41,9.79,.37]],.68);
    k.oval(tyre,rubber,[0,12,-1.87],[8.17,9.77,8.17]);
    k.form(c,finish,[[5.36,9.96,7.31,16.91],[7.24,10.18,7.34,16.99],[10.07,9.44,6.72,16.41],
      [12.43,8.15,4.7,15.09],[12.84,7.73,4.51,14.81]],p.forge?.38:.599,
      (q,a)=>{q[1]-=1.26*abs(sin(a))**2},32);
    k.at([0,8.49,23.34],[-.417,0,0],()=>{
      k.plate(ferrite,metal,[0,0,0],12.34,4.11,1.11,.36);
      for(const j of both)nut(k,[j*4.84,0,.66],.75);
      if(p.forge)hazard(k,[0,0,.71],6.77,2.57);
      else k.plate(zinc,metal,[0,0,.71],5.83,1.37,.31,.15);
    });
    for(let i=0;i<3;i++){
      k.plate(i===1?zinc:p.trim,metal,[0,12.76+i*1.36,12.02-i*2.31],15.11-.46*i,2.11,3.02,.67,[.36,0,0]);
    }
    for(const j of both){
      const a=[j*8.61,8.03,13.23],b=[j*8.71,10.06,-2.56];
      k.edge(zinc,bare,a,b,2.01,2.66,.43);
      k.tube(lead,metal,[j*8.63,7.54,-5.62],[j*8.63,7.54,11.27],1.19);
      if(j===s)jointCap(k,[j*9.14,10.34,.04],side(j),5.17,p.trim);
      else k.tube(ferrite,metal,[j*7.41,10.34,.04],[j*9.06,10.34,.04],4.21);
      if(k.fine)for(let t=0;t<4;t++)nut(k,[j*9.86,5.01,2.81+t*4.41],.49,side(j));
    }
    k.plate(c,finish,[0,9.02,-9.47],16.44,10.21,6.53,1.39);
    k.plate(lead,bare,[0,10.07,-12.72],12.01,5.74,1.83,.49);
    for(const j of both)nut(k,[j*4.53,10.16,-13.79],.81,[0,PI,0]);
  });
}

function knee(k,s,p){
  k.at([0,49.16,3.04],[0,0,0],()=>{
    k.oval(tyre,rubber,[0,0,0],[10.84,10.66,10.81]);
    jointCap(k,[s*9.87,0,-.31],side(s),6.91,p.trim);
    k.at([0,0,8.34],[-.13,s*.042,0],()=>{
      const c=p.t51?green:p.forge?p.trim:p.main;
      k.form(dark,metal,[[-10.41,7.34,5.13],[-6.38,11.74,7.53],[6.31,11.89,7.88],[10.42,8.14,4.44]],.71,
        (q,a,i)=>{q[1]-=(i===0?2.41:4.51)*sin(a)**2});
      k.form(c,p.t51?lacquer:plate,[[-10.84,6.29,4.01,2.47],[-6.51,10.27,5.54,2.77],[1.73,11.09,6.32,2.68],
        [9.44,10.06,5.88,2.71],[11.77,6.11,3.23,2.21]],p.forge?.43:.73,
        (q,a,i)=>{q[1]-=(i<2?1.72:5.37)*sin(a)**2;q[2]+=1.33*cos(a)**7});
      if(p.t51){
        k.form(green,lacquer,[[-8.38,2.8,.61,6.47],[-5.26,6.21,1.49,8.34],
          [1.12,7.72,2.03,8.94],[6.11,6.81,1.96,8.37],[8.91,4.21,.71,7.99]],.56,
          (q,a,i)=>{q[1]-=(i<2?-.72:1.55)*sin(a)**2;q[2]-=1.37*sin(a)**2});
        k.seam(china,bare,[[-8.14,4.53,7.99],[-5.45,6.64,9.02],[0,8.41,9.32],[5.45,6.64,9.02],[8.14,4.53,7.99]],.45);
        for(const j of both){
          shellEdge(k,[j*5.66,1.71,10.37],[0,j*.41,0],.88);
          k.seam(shade,bare,[[j*6.11,-3.31,9.04],[j*3.76,-5.66,9.59],[0,-6.17,9.41]],.31);
        }
        for(const z of [-1,0,1])k.plate(shade,plate,[z*1.67,.16,10.97],.74,5.22,.53,.26);
      }else{
        k.plate(p.trim,metal,[0,.94,9.32],12.11,9.16,2.07,1.21);
        if(p.forge)hazard(k,[0,1.04,10.51],10.36,3.96);
        else{
          for(let y=0;y<2;y++)chevron(k,[0,-.26+3.02*y,10.44],8.64,2.07,[0,0,0],y?p.mark:cream);
        }
      }
    });
  });
}
export function greave(k,s,p){
  k.at([s*13.76,0,0],[0,0,0],()=>{
    k.tube(tyre,rubber,[0,9.19,0],[0,49.84,2.49],7.17,9.04);
    for(let i=0;i<4;i++)k.ring(lead,bare,[0,13.19+1.58*i,.54],7.76,.74,1,up);
    const c=p.t51?green:p.main,f=p.t51?lacquer:plate;
    k.form(p.trim,plate,[[16.46,8.47,8.76],[20.26,8.69,10.46,.71],[30.74,10.73,12.49,1.71],
      [37.63,10.94,12.37,2.04],[42.74,9.31,10.14,2.26],[45.91,8.53,9.44,2.84]],p.round);
    const guard=(u,v,d=0)=>{
      const a=(u-.5)*3.62,sn=sin(a),cs=cos(a),r=8.93+2.31*v+1.61*sin(PI*v);
      return [(r+d)*sgn(sn,p.round),15.74+v*27.77+2.71*sn*sn+.94*cs*cs,
        v*1.97+(r+2.41+d)*sgn(cs,p.round)+.91*cs**9];
    };
    k.sheet(c,f,k.fine?36:12,k.fine?23:8,guard,patina);
    scratch(k,guard);
    for(const j of [0,1]){
      rimline(k,u=>guard(u,j),22,j?p.trim:zinc,.64);
      rimline(k,v=>guard(j,v),18,lead,.57);
      k.sheet(ferrite,metal,18,1,(v,t)=>guard(j,v,-2*t));
      k.sheet(ferrite,metal,20,1,(u,t)=>guard(u,j,-2*t));
    }
    k.seam(lead,metal,[[s*6.6,14.64,-5.61],[s*9.71,23.34,-8.74],[s*8.34,36.91,-8.67],[s*6.78,44.17,-5.61]],1.94);
    k.tube(lead,metal,[-s*4.91,17.07,-7.06],[-s*5.14,41.28,-7.53],2.17);
    k.tube(zinc,chrome,[-s*4.91,20.17,-7.18],[-s*5.14,32.28,-7.53],2.41);
    k.at([0,28.43,14.63],[.13,0,0],()=>{
      k.plate(p.trim,metal,[0,0,0],8.14,17.62,2.43,1.28);
      k.plate(p.t51?green:p.main,plate,[0,0,.84],6.41,16.14,1.71,.67);
      if(p.t51){
        shellEdge(k,[0,5.36,2],[0,0,0],1.21);
        shellEdge(k,[0,-5.61,2],[0,0,0],1.21);
      }else fins(k,[0,1,1.63],[0,0,0],4.96,8.41,6);
    });
    for(const j of both)for(const b of [.21,.84])nut(k,guard(.5+j*.31,b,.33),.69,[0,1.13*j,0]);
    knee(k,s,p);
  });
}
export function thigh(k,s,p){
  k.at([s*12.81,0,0],[0,0,0],()=>{
    k.tube(tyre,rubber,[s*.81,48.81,2.47],[-s*.66,91,0],8.41,11.72);
    k.form(p.t51?shade:p.trim,plate,[[55.33,9.14,10.27,2.41],[60.41,10.76,11.78,1.34],[73.64,11.27,12.61,.67],
      [82.77,11.53,12.91,-1.38],[90.07,10.11,11.34,-1.81]],.77);
    k.belt(ferrite,metal,59.77,11.16,12.11,3.16,s*1.23,.61,1.41,zinc);
    k.belt(tyre,rubber,79.36,11.14,11.56,5.64,-s*2.11,.49,-1.04,zinc);
    const c=p.t51?green:p.main;
    const wing=(u,t,d=0)=>{
      const a=-.69+u*3.14,f=cos(a),j=sin(a);
      return [s*(11.98+2.38*t+1.43*sin(PI*t)+d)*sgn(j,.69),59.24+6.71*t+18.87*t*t+6.17*j,
        (14.37+2.26*sin(PI*t)+d)*sgn(f,.8)-1.28*t];
    };
    k.sheet(c,p.t51?lacquer:plate,k.fine?31:10,k.fine?21:8,wing,patina);
    for(const t of [0,1]){
      rimline(k,u=>wing(u,t),28,t?p.trim:zinc,.64);
      rimline(k,v=>wing(t,v),21,p.trim,.46);
      k.sheet(dark,metal,17,1,(u,v)=>wing(u,t,-2.16*v));
      k.sheet(lead,metal,17,1,(v,u)=>wing(t,v,-2.16*u));
    }
    scratch(k,wing,17);
    k.at([s*12.86,81.87,-.79],side(s),()=>{
      jointCap(k,[0,0,1.31],[0,0,0],5.26,p.trim);
      if(p.forge)hazard(k,[0,-10.89,.32],10.91,3.77);
    });
    if(!p.t51)k.at([s*6.86,72.12,12.63],[-.22,.31*s,-.21*s],()=>{
      k.plate(p.trim,plate,[0,0,0],11.38,10.21,3.18,1.16);
      for(const j of both)nut(k,[j*4.17,2.46,1.77],.53);
      if(p.forge)hazard(k,[0,-1.07,1.76],8.47,3.87);
      else fins(k,[0,-1.07,1.51],[0,0,0],7.34,4.07,3,zinc);
    });
    for(const j of both)k.tube(ferrite,metal,[j*4.53,54.8,-6.41],[j*4.53,85.06,-10.47],1.74);
  });
}
