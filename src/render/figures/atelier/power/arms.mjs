import {T,PI,TAU,both,sin,cos,abs,v,axis,lerp,metal,satin,rubber,chrome,leather,paint,bronze,lamp} from '../forge.mjs';
import {ferrite,zinc,rim,copper,dark,tyre,lead,cream,yellow,oxide,plate,worn,glasslight,
  up,side,disk,nut,lampUnit,chevron,hazard,fins,jointCap,star} from './castings.mjs';

const sign=(v,e)=>Math.sign(v)*abs(v)**e;
function plates(k,p,s){
  const squared=p.forge,slim=p.scout;
  const c=p.main,power=squared?.4:slim?.688:.91;
  const bend=(q,a,i)=>{
    q[1]+=(i<4?3.41:1.06)*sin(a)*s;
    q[1]+=1.43*abs(cos(a))**4;
  };
  k.form(p.trim,plate,[[-14.42,14.61,17.42],[-13.48,15.39,18.12],[-7.32,15.86,18.41],[2.31,14.51,15.28]],power,bend,36);
  k.form(zinc,worn,[[-13.98,14.93,17.84],[-13.3,15.71,18.42],[-12.44,15.71,18.57]],power,bend,36,false);
  k.form(dark,rubber,[[-10.61,16.21,18.41],[-9.84,17.27,19.24],[0,16.01,18.73]],power,bend,36);
  const shell=squared?[[-9.31,17.22,19.61],[-8.35,17.82,20.28],[2.41,17.13,19.73],[10.58,13.28,14.32],
      [12.63,10.41,11.92],[13.83,6.34,7.82]]:
    [[-9.41,16.21,18.28],[-8.21,17.13,19.07],[-2.07,16.62,19.04],[5.94,14.61,17.12],[11.2,11.07,12.42],
      [14.6,5.44,6.12],[15.41,1.96,2.54]];
  k.form(c,plate,shell,power,bend,k.fine?44:14);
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
  if(!squared){
    const stripe=(a,w,c)=>k.sheet(c,paint,8,24,(u,t)=>onShell(s*(a+w*(u-.5)),1.18+t*(shell.length-2.27),.27));
    stripe(.86,slim?.22:.33,slim?p.trim:s<0?p.mark:cream);
    stripe(.585,.073,slim?p.mark:s<0?cream:p.mark);
    stripe(1.144,.062,cream);
    stripe(2.31,.34,p.trim);
  }else{
    k.plate(dark,metal,[0,12.6,0],20.11,3.99,24.18,1.32);
    for(const j of [-1,0,1])k.plate(p.main,plate,[5.61*j,14.31,0],4.78,2.41,25.73,.66);
    k.at([0,-.26,20.09],[0,0,.18*s],()=>{
      k.plate(lead,metal,[0,0,0],24.38,7.33,2.02,.68);
      hazard(k,[0,.04,1.22],20.96,4.51);
    });
  }
  for(let i=0;i<16;i++){
    const a=TAU*i/16;
    nut(k,onShell(a,1.37,.39),.69,[0,a,0]);
  }
  k.at([s*(squared?16.97:16.34),1.5,0],[0,s*1.57,0],()=>{
    k.plate(p.trim,plate,[0,0,0],squared?21.86:15.81,12.99,2.83,1.43);
    if(squared||slim)fins(k,[0,0,1.18],[0,0,0],squared?17.72:11.13,7.73,5,zinc);
    else{
      disk(k,lead,metal,1.21,6.02,1.07);
      disk(k,s>0?oxide:p.trim,paint,2.13,5.17,.52);
      star(k,[0,0,2.79],4.41);
    }
    for(const a of both)for(const b of both)nut(k,[squared?a*9.21:a*6.34,b*4.89,1.39],.65);
  });
  if(!squared){
    k.at([0,1.71,18.64],[0,0,.14*s],()=>{
      if(slim&&s<0)lampUnit(k,[0,0,.84],[0,0,0],3.36,p.sight);
      else if(s<0){
        for(const y of [-1.7,1.31])chevron(k,[0,y,.95],9.12,2.14,[0,0,0],cream);
      }else{
        k.plate(p.trim,plate,[0,.12,.47],10.19,5.37,1.29,.71);
        for(const i of [-1,0,1])k.plate(cream,paint,[i*2.08,0,1.24],1.06,3.56,.19,.06,[0,0,-.14]);
      }
    });
  }
}
export function shoulder(k,p,s){
  const scale=p.scout?[.91,.78,.89]:p.forge&&s>0?[1.06,1.08,1.03]:[1,1,1];
  k.at([s*(p.scout?33.57:34.8),p.scout?141.46:144.09,0],[-.026,0,-s*(p.forge?.14:p.scout?.47:.32)],()=>plates(k,p,s),scale);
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
        k.tube(zinc,chrome,[i*4.43,3.2,7.93],[i*4.43,24.1,8.32],1.11);
        k.tube(lead,worn,[i*4.43,7.31,7.93],[i*4.43,12.31,8.04],1.46);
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
      k.plate(p.trim,plate,[0,14.41,10.88],7.92,9.73,1.66,.47,[.14,0,0]);
      if(p.forge)hazard(k,[0,14.47,11.97],6.83,3.42,[.14,0,0]);
      else for(const y of [12.33,15.07])chevron(k,[0,y,11.92],6.17,1.66,[.14,0,0],cream);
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
  });
}
