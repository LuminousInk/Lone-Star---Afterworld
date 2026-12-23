import {patina,rimline} from './enamel.mjs';
import {respirator} from './rebreather.mjs';
import {t51Helmet} from './t51-head.mjs';
import {PI,TAU,both,sin,cos,abs,metal,rubber,paint} from '../forge.mjs';
import {ferrite,zinc,rim,dark,tyre,lead,plate,worn,glasslight,side,disk,nut,lampUnit,fins} from './castings.mjs';

function dome(k,p){
  const {forge,scout,main,trim,round}=p;
  // A rolled rim over a separate face gasket. The brow rises over the
  // forward glass, leaving the lower face free to turn within the gorget.
  const bend=(q,a,i)=>{
    const f=Math.max(0,cos(a));
    q[1]+=(3.86*f**2-1.6+abs(sin(a))*.68)*Math.max(0,1-i*.19);
    q[2]+=(i<=3?2.05:1.36)*f**3-(scout?3.21:1.52)*(1-f)**2;
  };
  k.oval(tyre,rubber,[0,-1.7,-.39],[10.78,12.44,11.16]);
  k.oval(ferrite,metal,[0,.11,5.4],[11.71,8.68,8.65]);
  k.plate(trim,plate,[0,5.23,8.43],13.3,3.21,6.42,1.51);
  k.form(trim,plate,[[-9.47,8.93,9.94,-1],[-8.88,10.12,10.51,-1],[-3.87,11.15,11.7,-1],
    [3.7,11.58,11.63,-.62],[6.89,10.47,10.76]],.82,null,36);
  k.form(dark,metal,[[3.27,11.78,11.67],[3.58,12.14,12.13],[4.29,12.22,12.51]],round,bend,36);
  k.form(main,plate,[[3.98,12.18,12.24],[4.26,12.62,12.63],[5.18,12.55,12.42],[5.63,11.74,11.61],
    [8.41,11.12,11.55],[10.69,10.09,10.27],[12.67,8.24,8.36],[14.44,5.26,5.67],[15.12,1.38,1.46]],round,bend,44);
  k.form(zinc,worn,[[4.02,12.21,12.37],[4.32,12.66,12.73],[4.74,12.7,12.72]],round,bend,44,false);
  k.at([0,0,-.41],[0,0,0],()=>{
    const rail=[[0,7.03,13.12],[0,8.26,12.61],[0,12.49,8.18],[0,15.18,2.16],[0,14.67,-4.81],[0,11.65,-9.84],[0,6.11,-13.17]];
    if(forge){
      for(const j of [-4.67,0,4.67])k.strip(trim,plate,rail.map(([x,y,z])=>[x+j,y-abs(j)*.21,z]),1.64,[0,1,1],zinc);
      k.plate(trim,plate,[0,10.64,9.12],5.65,8.24,8.01,1.31);
      fins(k,[0,10.32,13.33],[-.31,0,0],4.16,4.62,5,zinc);
    }else{
      k.seam(trim,plate,rail,1.33,26);
      k.seam(zinc,worn,rail.map(([x,y,z])=>[x,y+.94,z+.34]),.54,26);
      if(scout){
        k.plate(trim,metal,[0,12.81,2.33],6.1,6.21,15.36,1.86);
        for(const j of [-1,0,1])k.at([j*1.76,13.66,10.04],[0,0,0],()=>{
          disk(k,ferrite,metal,0,.84,.73);disk(k,j===0?p.sight:rim,glasslight,.69,.5,.12);
        });
      }else{
        k.plate(trim,metal,[0,10.03,10.53],6.37,7.76,6.12,1.41);
        lampUnit(k,[0,10.43,13.96],[0,0,0],3.11,0xf3ca87);
      }
    }
    for(const j of both){
      const seam=rail.map(([x,y,z])=>[j*5.64,y-1.13,z*.91]);
      k.seam(dark,metal,seam,.31,24);
      if(k.fine)k.seam(zinc,worn,seam.map(([x,y,z])=>[x-.42*j,y+.2,z+.14]),.17,22);
    }
  });
  for(const s of both){
    k.at([s*11.31,-1.62,-.47],side(s),()=>{
      disk(k,tyre,rubber,-1.84,5.55,2.11);
      disk(k,main,plate,.08,4.77,1.68,16);
      k.ring(lead,metal,[0,0,1.86],4.16,.41);
      disk(k,trim,paint,1.74,3.64,.51);
      disk(k,dark,metal,2.2,2.62,.29);
      if(s>0||forge)fins(k,[0,0,2.11],[0,0,0],3.28,3.76,4);
      else nut(k,[0,0,2.41],1.49);
      for(const j of both)nut(k,[0,j*3.65,2.21],.44);
    });
    k.plate(trim,metal,[s*9.87,-5.57,6.07],4.42,7.53,5.66,1.16,[-.11,.5*s,-s*.14]);
    k.tube(zinc,metal,[s*12.34,3.89,2.81],[s*12.34,.07,2.73],.69);
    nut(k,[s*10.93,4.59,7.37],.66,[0,s*.81,0]);
    k.at([s*5.61,-4.07,-10.61],[0,PI-s*.49,0],()=>fins(k,[0,0,0],[0,0,0],5.42,4.51,4));
  }
}
// The face shield wraps around the dome. Five nested curved rims close
// from sheet steel into a recessed gasket, then the tinted optical panes.
function visor(k,p){
  const sharp=!!p.scout;
  for(const s of both){
    const trace=(u,edge,depth)=>{
      const x=1.15+10.69*u,high=.62+(sharp?3.51:2.99)*u-1.09*u*u;
      const h=sharp?1.39+.98*sin(u*PI):1.45+(p.forge?1.81:1.29)*sin(u*PI);
      return [x*s,high+h*edge,15.33-1.44*u-5.83*u*u+depth-.102*edge*edge];
    };
    k.sheet(dark,rubber,24,6,(u,t)=>trace(u,t*2.73-1.44,-.1));
    const path=(t,rx,ry,d)=>{
      const f=x=>Math.sign(x)*abs(x)**(sharp?.62:p.forge?.79:.72);
      return trace(.5+rx*f(cos(t)),ry*f(sin(t)),d);
    };
    const rings=[[.54,1.23,-.51],[.536,1.144,.52],[.487,1.04,1.09],[.451,.83,1.18],[.408,.651,1.04],[.395,.596,.58]];
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i];
      k.sheet([null,dark,p.trim,p.main,zinc,tyre][i],i===5?rubber:worn,k.fine?48:18,1,(u,v)=>path(u*2*PI,...(v?b:a)),null,true);
    }
    const lens=[.153,.33,.041,p.scout?.27:.136];
    k.sheet(p.sight,lens,k.fine?42:18,8,(u,v)=>{
      const a=path(u*2*PI,.4*v,.608*v,.57+.102*(1-v*v));
      return a;
    },(c,u,v,x)=>{
      const distance=x.y-(.41+abs(x.x)*.175);
      const light=.008+.061*(1-v*v)+.179*Math.exp(-(distance**2)*2.2)+.027*Math.max(0,-distance);
      return c.clone().multiplyScalar(light);
    },true);
    k.seam(zinc,worn,Array.from({length:16},(_,i)=>trace(i/15,-1.09,.43)),.23);
    const guard=(u,t)=>trace(u,1.21-.31*t-.11*(1-u),1.08+.32*t);
    k.sheet(p.trim,plate,24,2,guard);
    k.seam(p.main,worn,Array.from({length:17},(_,i)=>guard(i/16,1)),.46);
    for(let j=0;j<3;j++)k.edge(zinc,worn,trace(.68+j*.07,.92,1.24),trace(.67+j*.07,1.32,1.21),.11);
    for(const x of [.045,.95])nut(k,trace(x,-.78,.68),.34,[0,x*s*.66,0]);
    k.plate(p.trim,plate,[10.58*s,1.62,6.77],4.34,7.88,3.41,.83,[-.01,s*.79,.14*s]);
    k.edge(zinc,metal,[12.43*s,-2.42,4.27],[11.46*s,3.48,8.53],1.13,1.43,.32);
    for(const y of [-1.11,2.92])nut(k,[11.91*s,y,7.79],.55,[0,s*1.02,0]);
  }
}
// Brow, jaw, and ear housings overlap deep enough to keep the face
// closed when viewed from below. Rails carry independent work lights.
function brow(k,p){
  const shell=(u,t,d=0)=>{
    const a=(u-.5)*2.81,n=sin(a),f=cos(a);
    const curve=1.93*abs(n)**1.59;
    return [(12.77-.68*t+d)*n,3.19+curve+3.21*t+1.71*t*f*f,
      2.51+(13.96-2.98*t+d)*f+.71*f**9];
  };
  k.sheet(p.main,plate,k.fine?41:16,9,shell,patina);
  k.sheet(dark,metal,25,2,(u,t)=>{
    const q=shell(u,0);q[2]-=2.51*t;q[1]-=.35*t;return q;
  });
  rimline(k,t=>shell(t,0,.12),31,lead,.46);
  rimline(k,t=>shell(t,.176,.08),28,p.trim,.21);
  for(const s of both){
    const on=s<0?.142:.858;
    nut(k,shell(on,.5,.16),.54,[0,.86*s,0]);
    k.at([s*11.57,1.94,7.87],[.01,s*.996,-s*.13],()=>{
      k.plate(p.main,plate,[0,.06,0],3.7,8.49,2.16,1.17);
      k.plate(p.trim,metal,[0,.06,1.18],2.47,7.14,.82,.39);
      for(const y of [-2.15,2.15])nut(k,[0,y,1.65],.49);
    });
  }
  const x=p.scout?6.87:-6.87;
  k.at([x,p.forge?11.41:10.19,9.88],[-.12,x*.067,0],()=>{
    disk(k,p.trim,metal,-5.97,3.27,6.96);
    disk(k,p.main,plate,-3.99,3.47,4.76);
    disk(k,lead,worn,.67,3.18,1.87);
    if(p.scout){
      disk(k,dark,metal,2.47,2.78,.56);
      for(let i=0;i<3;i++){
        const a=TAU*i/3;
        k.stud(i===0?p.sight:0xe2c593,glasslight,[1.44*sin(a),1.44*cos(a),3.01],.83,.43);
      }
    }else if(p.forge)lampUnit(k,[0,0,2.36],[0,0,0],2.76,0xffc074);
    else{
      disk(k,tyre,metal,2.37,2.78,.38);
      for(let i=-3;i<=3;i++)k.plate(zinc,worn,[0,i*.67,2.83],4.86-i*i*.21,.32,.44,.083);
    }
    k.ring(zinc,worn,[0,0,2.71],2.96,.22);
    k.cable([[.11,1.26,-2.36],[Math.sign(x)*3.94,.27,-3.37],[Math.sign(x)*5.07,-3.57,-6.03],
      [Math.sign(x)*6.14,-9.11,-8.44]],.69,tyre,ferrite,.59);
  });
}
export function helmet(k,p){
  if(p.t51)return t51Helmet(k);
  k.at([0,166.21,2.87],[.026,0,0],()=>{
    dome(k,p);visor(k,p);respirator(k,p);brow(k,p);
  },[1.126,1.108,1.09]);
}
