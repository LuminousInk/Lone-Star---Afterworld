import {PI,TAU,both,sin,cos,abs,v,axis,lerp,metal,rubber,chrome,paint} from '../forge.mjs';
import {ferrite,zinc,dark,tyre,lead,cream,oxide,plate,worn,glasslight,up,side,disk,nut,hazard,fins,jointCap,star} from './castings.mjs';

import {flake,scratch,patina,brass} from './enamel.mjs';

const sign=(v,e)=>Math.sign(v)*abs(v)**e;
function plates(k,p,s){
  const squared=p.forge,slim=p.scout;
  const c=p.main,power=squared?.69:slim?.745:.89;
  const bend=(q,a,i)=>{
    q[1]+=(i<4?4.73:1.06)*sin(a)*s;
    q[1]+=1.04*abs(cos(a))**4;
  };
  k.form(p.trim,plate,[[-14.42,14.61,17.42],[-13.48,15.39,18.12],[-7.32,15.86,18.41],[2.31,14.51,15.28]],power,bend,36);
  k.form(zinc,worn,[[-13.98,14.93,17.84],[-13.3,15.71,18.42],[-12.44,15.71,18.57]],power,bend,36,false);
  k.form(dark,rubber,[[-10.61,16.21,18.41],[-9.84,17.27,19.24],[0,16.01,18.73]],power,bend,36);
  const shell=squared?[[-9.31,17.22,19.61],[-8.35,17.82,20.28],[2.41,17.13,19.73],[9.33,14.02,15.73],
      [13.11,10.41,11.92],[15.04,6.34,7.82],[15.41,3.38,3.59]]:
    [[-9.41,16.21,18.28],[-8.21,17.13,19.07],[-1.24,16.64,19.04],[6.27,15.35,16.82],[12.47,12.04,13.46],
      [16.81,7.16,7.71],[17.97,2.11,2.72]];
  k.form(c,plate,shell,power,bend,k.fine?58:16);
  // Close the edge of the stepped shoulder flange at the same elevation
  // as the first ring of the shell.
  k.form(p.trim,metal,[[-10.31,16.16,18.76],[-9.07,16.74,19.37],[-7.71,16.51,19.32]],power,bend,36,false);
  k.form(zinc,worn,[[-9.89,16.49,18.57],[-9.18,17.41,19.48],[-8.39,17.55,19.57],[-7.89,17.31,19.41]],power,bend,40,false);
  function onShell(a,t,k=.14){
    const i=Math.min(shell.length-2,Math.floor(t)),u=t-i;
    const [h,w,d]=lerp(shell[i],shell[i+1],u);
    const q=[(w+k)*sign(sin(a),power),h,(d+k)*sign(cos(a),power)];
    const point=(n)=>{const r=[0,0,0];bend(r,a,n);return r[1]};
    q[1]+=(1-u)*point(i)+u*point(i+1)+k*Math.max(0,t-2);
    return q;
  }
  const surface=(u,v,d=.13)=>onShell(s*(u-.5)*TAU,1+v*(shell.length-2),d);
  if(!squared){
    const stripe=(a,w,c)=>k.sheet(c,paint,k.fine?12:6,25,(u,t)=>onShell(s*(a+w*(u-.5)),1.13+t*(shell.length-2.28),.25),patina);
    stripe(.88,slim?.19:.31,slim?p.trim:s<0?p.mark:cream);
    stripe(.659,.071,slim?p.mark:s<0?cream:p.mark);
    stripe(1.119,.062,cream);
    stripe(2.31,.34,p.trim);
  }else{
    // Fire guard. Each strip follows the radial crown, not a flat box.
    for(const a of [.61,1.01,1.41,1.81,2.21,2.61]){
      const points=Array.from({length:13},(_,j)=>onShell(a*s,1.51+4.23*j/12,.24));
      k.seam(p.trim,plate,points,.46);
    }
    k.at([0,-.48,20.04],[0,0,.17*s],()=>{
      k.plate(lead,metal,[0,0,0],16.33,5.71,2.02,.68);
      hazard(k,[0,.04,1.22],13.29,3.24);
      for(const x of both)nut(k,[x*7.46,0,1.1],.51);
    });
  }
  flake(k,surface,[[.532,.27,.014,.038,.29],[.484,.051,.019,.032,.29],[.589,.451,.012,.045,.26],
    [.67,.34,.019,.055,.38],[.447,.375,.009,.037,.28],[.271,.41,.027,.031,.29]]);
  scratch(k,surface,28);
  for(let i=0;i<16;i++){
    const a=TAU*i/16;
    nut(k,onShell(a,1.37,.39),.69,[0,a,0]);
  }
  k.at([s*(squared?16.97:16.34),1.5,0],[0,s*1.57,0],()=>{
    k.plate(p.trim,plate,[0,0,0],squared?19.61:15.81,12.99,2.83,1.43);
    if(squared||slim)fins(k,[0,0,1.18],[0,0,0],squared?17.72:11.13,7.73,5,zinc);
    else{
      disk(k,lead,metal,1.21,6.02,1.07);
      disk(k,s>0?oxide:p.trim,paint,2.13,5.17,.52);
      star(k,[0,0,2.79],4.41);
    }
    for(const a of both)for(const b of both)nut(k,[squared?a*9.21:a*6.34,b*4.89,1.39],.65);
  });
  if(!squared){
    k.at([0,-.41,18.69],[0,0,.21*s],()=>{
      disk(k,tyre,rubber,-1.43,5.29,2.27);
      disk(k,p.trim,plate,.68,4.53,1.02);
      k.ring(zinc,worn,[0,0,1.59],3.81,.33);
      if(s<0){
        disk(k,lead,metal,1.41,3.17,1.16);
        disk(k,tyre,rubber,2.43,2.68,.33);
        k.stud(slim?0x872619:0xc48539,[.17,.49,.21,.11],[0,0,2.78],2.27,.87);
        k.stud(cream,glasslight,[-.77,.93,3.58],.38,.127);
      }else{
        disk(k,ferrite,metal,1.51,3.27,1.07,12);
        nut(k,[0,0,2.48],1.78);
        k.plate(tyre,rubber,[0,.05,3.54],.46,2.43,.31,.116,[0,0,-.81]);
      }
      for(let n=0;n<6;n++){
        const a=n*PI/3;
        nut(k,[4.34*sin(a),4.34*cos(a),1.69],.31);
      }
    });
  }
}
export function shoulder(k,p,s){
  const scale=p.scout?[.988,.99,1]:p.forge&&s>0?[1.09,1.17,1.09]:[1.043,1.103,1.036];
  k.at([s*(p.scout?34.87:36.2),p.scout?143.23:144.09,0],[-.026,0,-s*(p.forge?.19:p.scout?.37:.28)],()=>plates(k,p,s),scale);
}
export function segment(k,p,s,start,end,forearm){
  const h=v(start).distanceTo(v(end));
  k.at(end,axis(end,start),()=>{
    k.tube(tyre,rubber,[0,-2,0],[0,h+1,0],6.13,7.19);
    for(const y of [0,2.1,4.2,h-6.32,h-4.51,h-2.61])
      k.tube(ferrite,metal,[0,y,0],[0,y+1.09,0],7.33);
    if(!forearm){
      k.oval(dark,rubber,[0,0,0],[9.77,8.28,8.84]);
      jointCap(k,[s*8.47,0,0],side(s),6.24,p.trim);
      k.form(p.trim,plate,[[4.31,8.69,8.51],[7.54,9.64,9.62],[h-5.96,10.24,10.51],[h-.43,9.41,9.37]],.77);
      k.belt(p.main,plate,12.41,10.46,10.54,6.26,s*.26,.81,0,zinc);
      for(const i of both){
        k.tube(zinc,chrome,[i*4.43,3.2,7.93],[i*4.43,24.1,8.32],1.39);
        k.tube(lead,worn,[i*4.43,4.65,8.41],[i*4.43,12.31,9.21],1.86);
      }
      k.oval(ferrite,metal,[0,h,0],[12.2,12.66,12.16]);
    }else{
      k.form(p.main,plate,[[2.61,6.37,6.92],[4.92,8.13,8.21],[9.61,9.41,9.74],
        [h-11.38,10.32,10.8],[h-7.71,10.12,10.38],[h-5.44,8.23,8.52]],p.round,(q,a,i)=>{
        if(i>=4)q[1]-=1.83*cos(a);q[2]+=1.16*cos(a)**5;
      });
      for(const [y,w,d] of [[5.68,8.76,9.88],[h-8.73,10.7,11.71]])k.belt(p.trim,plate,y,w,d,3.07,s*.66,.34,0,zinc);
      k.at([s*8.53,15,2.07],[0,s*1.29,s*.091],()=>{
        k.plate(lead,metal,[0,0,0],14.69,17.62,3.79,1.41);
        k.plate(p.trim,plate,[0,0,1.94],12.96,15.61,1.24,.76);
        if(s>0){
          k.plate(tyre,rubber,[0,1.83,2.88],9.61,7.42,.92);
          k.plate(0x2e4740,glasslight,[0,2.06,3.32],8.39,6.23,.33);
          for(let i=0;i<4;i++)k.plate(p.sight,glasslight,[-1.38+i*.41,4.01-i*1.22,3.53],4.93+i*.83,.32,.11);
          for(const j of [-1,0,1])k.stud(j?p.main:oxide,paint,[j*2.97,-4.24,2.81],1.09,.49);
        }else{
          fins(k,[0,.79,2.75],[0,0,0],8.67,9.27,6);
          if(p.forge)hazard(k,[0,-5.67,3.11],8.53,2.03);
        }
        for(const x of both)for(const y of both)nut(k,[x*5.47,y*6.47,2.69],.63);
      });
      for(const j of both){
        const x=3.19*j;
        k.tube(lead,metal,[x,6.21,-8.21],[x,h-6.71,-9.72],1.81);
        for(const y of [9.37,18.54])k.ring(zinc,worn,[x,y,-8.01-y*.071],1.72,.26,1,up);
      }
      k.plate(p.trim,plate,[0,14.41,10.6],7.97,15.73,1.81,1.61,[-.07,0,0]);
      k.plate(p.main,plate,[0,14.41,11.16],6.08,14.02,1.74,1.42,[-.07,0,0]);
      for(const y of [10.34,18.71])nut(k,[0,y,12.98-.07*y],1.13,[0,0,0],brass);
      if(p.forge)hazard(k,[0,14.47,12.06],5.71,2.41,[-.071,0,0]);
    }
  });
}
// Four curled digits, each with three steel knuckles. The thumb swings
// inboard and partly occludes the first finger in a closed fist.
export function glove(k,p,s,wrist){
  k.at(wrist,[-.08,.17*s,.067*s],()=>{
    k.oval(tyre,rubber,[0,-3.92,.11],[5.64,7.36,6.62]);
    k.plate(p.main,plate,[2.96*s,-4.39,.42],5.67,10.43,13.5,1.55,[0,0,.09*s]);
    k.plate(p.trim,plate,[5.44*s,-4.39,.42],1.04,6.27,10.48,.42);
    for(const z of both)nut(k,[6.09*s,-4.81,z*3.71],.76,side(s));
    for(let i=0;i<4;i++){
      const z=(i-1.5)*3.61,off=s<0&&i>1?.74:0;
      const points=[[3.21*s,-7.92,z],[2.01*s,-13.56-off,z*1.018],[-2.82*s,-14.07-off,z*1.006],[-5.73*s,-11.31,z*.956]];
      for(let j=0;j<3;j++){
        const a=points[j],b=points[j+1];
        k.oval(dark,rubber,a,[2.06,2.09,1.91]);
        k.edge(j===0?p.main:lead,plate,lerp(a,b,.17),lerp(a,b,.89),3.76,3.31,.71);
        if(j<2)nut(k,[a[0]+s*1.77,a[1],a[2]],.62,side(s));
      }
    }
    const thumb=[[-2.52*s,-2.04,4.84],[-6.53*s,-6.69,6.52],[-6.04*s,-10.81,3.84]];
    for(let i=0;i<2;i++){
      k.oval(dark,rubber,thumb[i],[2.24,2.34,2.1]);
      k.edge(p.main,plate,thumb[i],thumb[i+1],4.17,4.26,1.12);
    }
    k.ring(lead,metal,[0,.17,0],6.84,1.18,1,up);
  },[1.149,1.12,1.146]);
}
