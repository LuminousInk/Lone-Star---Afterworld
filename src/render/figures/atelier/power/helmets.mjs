import {t51Helmet} from './t51-head.mjs';
import {PI,both,sin,cos,abs,metal,rubber,paint,lamp} from '../forge.mjs';
import {ferrite,zinc,rim,copper,dark,tyre,lead,cream,yellow,oxide,plate,worn,smoked,glasslight,
  up,side,disk,nut,lampUnit,chevron,hazard,fins,jointCap,star} from './castings.mjs';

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
      for(const j of [-5.1,0,5.1])k.strip(trim,plate,rail.map(([x,y,z])=>[x+j,y-abs(j)*.21,z]),2.03,[0,1,1],zinc);
      k.plate(lead,metal,[0,7.25,12.53],13.63,3.4,4.03,.82);
      hazard(k,[0,7.41,14.69],11.94,2.16);
    }else{
      k.seam(trim,plate,rail,1.33,26);
      k.seam(zinc,worn,rail.map(([x,y,z])=>[x,y+.94,z+.34]),.54,26);
      if(scout){
        k.plate(trim,metal,[0,12.81,2.33],6.1,6.21,15.36,1.86);
        for(const j of [-1,0,1])k.at([j*1.76,13.66,10.04],[0,0,0],()=>{
          disk(k,ferrite,metal,0,.84,.73);disk(k,j===0?p.sight:rim,glasslight,.69,.5,.12);
        });
      }else{
        k.plate(trim,metal,[0,9.42,10.53],6.09,7.21,6.12,1.06);
        lampUnit(k,[0,9.77,13.96],[0,0,0],2.88);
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
      const x=.89+10.71*u,high=1.41+(sharp?3.21:2.42)*u-1.11*u*u;
      const h=sharp?(1.17+.93*sin(u*PI)):(1.87+.61*sin(u*PI));
      return [x*s,high+h*edge,14.42-1.7*u-5.16*u*u+depth-.29*edge*edge];
    };
    k.sheet(dark,rubber,24,6,(u,t)=>trace(u,t*2.73-1.44,-.1));
    const path=(t,rx,ry,d)=>{
      const f=x=>Math.sign(x)*abs(x)**(sharp?.46:.58);
      return trace(.5+rx*f(cos(t)),ry*f(sin(t)),d);
    };
    const rings=[[.54,1.23,-.51],[.536,1.144,.52],[.487,1.04,1.09],[.451,.83,1.18],[.408,.651,1.04],[.395,.596,.58]];
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i];
      k.sheet([null,dark,p.trim,p.main,zinc,tyre][i],i===5?rubber:worn,k.fine?48:18,1,(u,v)=>path(u*2*PI,...(v?b:a)),null,true);
    }
    const lens=[.143,.34,.041,.21];
    k.sheet(p.sight,lens,k.fine?42:18,8,(u,v)=>{
      const a=path(u*2*PI,.4*v,.608*v,.56+.17*(1-v*v));
      return a;
    },(c,u,v,x)=>{
      const distance=x.y-(1.21+abs(x.x)*.134);
      const light=.036+.077*(1-v*v)+1.12*Math.exp(-(distance**2)*24)+.08*Math.max(0,-distance);
      return c.clone().multiplyScalar(light);
    },true);
    k.seam(zinc,worn,Array.from({length:16},(_,i)=>trace(i/15,-1.09,.43)),.23);
    const guard=(u,t)=>trace(u,1.36-.6*t-.31*(1-u),1.12+.32*t);
    k.sheet(p.trim,plate,24,2,guard);
    k.seam(p.main,worn,Array.from({length:17},(_,i)=>guard(i/16,1)),.46);
    for(let j=0;j<3;j++)k.edge(zinc,worn,trace(.68+j*.07,.92,1.24),trace(.67+j*.07,1.32,1.21),.11);
    for(const x of [.045,.95])nut(k,trace(x,-.78,.68),.34,[0,x*s*.66,0]);
    k.plate(p.trim,plate,[10.58*s,1.62,6.77],4.34,7.88,3.41,.83,[-.01,s*.79,.14*s]);
    k.edge(zinc,metal,[12.43*s,-2.42,4.27],[11.46*s,3.48,8.53],1.13,1.43,.32);
    for(const y of [-1.11,2.92])nut(k,[11.91*s,y,7.79],.55,[0,s*1.02,0]);
  }
}
function patrol(k,p){
  visor(k,p);
  for(const j of both){
    k.at([5.81*j,-1.76,10.09],[-.27,.461*j,.07*j],()=>{
      k.plate(p.trim,plate,[0,0,0],9.42,3.04,5.72,.85);
      k.plate(p.main,plate,[0,.27,2.36],9.21,1.87,1.04,.46);
    });
    const x=j*6.64;
    k.at([x,-6,10.5],[.04,j*.44,-.06*j],()=>{
      k.plate(p.main,plate,[0,0,0],6.61,7.73,4.1,1.63);
      for(let i=-1;i<2;i++)k.plate(dark,rubber,[j*1.26*i,0,2.08],.71,4.26,.75,.12,[0,0,-.26*j]);
    });
    k.cable([[j*4.07,-8.42,15.9],[j*8.8,-10.59,15.2],[j*14.23,-10.04,10.17],[j*14.54,-9.84,3.39],[j*10.48,-6.37,-3.67]],1.69,tyre,lead,.71);
    k.tube(lead,worn,[j*4.74,-8.84,15.82],[j*6.62,-9.46,15.61],2.44);
  }
  k.form(p.main,plate,[[-8.5,5.42,4.41,13.09],[-6.31,5.07,4.61,13.76],[-.11,2.72,3.79,12.25],[4.9,1.72,3,11.97]],.54);
  k.edge(zinc,worn,[0,2.93,15.32],[0,-4.29,18.4],1.67,1.07,.43);
  k.at([0,-8.42,15.37],[.15,0,0],()=>{
    disk(k,dark,rubber,-1.75,5.41,4.77);
    disk(k,p.trim,plate,2.83,4.87,1.27,16);
    disk(k,tyre,metal,4,3.71,.62);
    k.ring(zinc,worn,[0,0,4.06],4.12,.46);
    for(let j=-2;j<=2;j++)k.plate(lead,worn,[j*1.34,0,4.74],.63,6.24-j*j*.49,.77,.26);
    k.edge(zinc,metal,[-3.81,0,5],[3.81,0,5],.49,.41);
    for(let i=0;i<6;i++)nut(k,[4.62*sin(i*PI/3),4.62*cos(i*PI/3),4.31],.329);
  });
}
function foundry(k,p){
  k.at([0,.56,12.27],[-.18,0,0],()=>{
    k.plate(dark,rubber,[0,0,0],23.72,10.24,5.62,1.62);
    k.plate(p.main,plate,[0,0,2.29],22.44,9.91,2.17,1.21);
    k.plate(lead,worn,[0,.17,3.53],19.94,6.64,1.16,.67);
    k.plate(tyre,smoked,[0,.11,4.14],18.64,5.23,.52,.58);
    k.plate(0x205057,smoked,[0,.19,4.46],17.61,3.86,.29,.46);
    k.plate(p.sight,glasslight,[0,.19,4.66],16.48,1.89,.24,.26);
    for(const s of both){
      k.plate(lead,metal,[s*7.11,0,4.92],.52,5.61,.59);
      for(const j of both)nut(k,[s*10.32,3.96*j,3.48],.48);
    }
    k.plate(p.trim,plate,[0,5.16,2.77],24.71,1.31,7.19,.54);
  });
  k.plate(p.trim,metal,[0,-8.37,11.61],14.6,10.11,8.47,1.67);
  fins(k,[0,-8.73,15.71],[.24,0,0],8.09,5.71,5,zinc);
  for(const s of both){
    k.at([s*10.11,-8.36,10.27],[.08,s*.62,0],()=>{
      disk(k,dark,rubber,-4.61,4.81,5.11);
      disk(k,p.main,plate,.24,4.41,5.34);
      for(const z of [.94,3.91,5.54])k.ring(zinc,worn,[0,0,z],4.26,.44);
      disk(k,dark,metal,5.5,3.77,.72);
      for(let j=-2;j<3;j++)k.plate(ferrite,metal,[0,j*1.29,6.39],6.3-.44*j*j,.73,.45);
    });
    k.cable([[s*13.07,-8.51,9.7],[s*15.26,-6.5,2.4],[s*13.93,-4.41,-6.7],[s*9.27,-3.9,-9.61]],1.21,tyre,ferrite,.82);
  }
}
function recon(k,p){
  visor(k,p);
  k.form(p.flash,plate,[[-12.7,3.27,3.53,10.74],[-10,5.11,4.68,12.17],[-4.44,7.66,4.2,12.29],
    [.51,4.41,2.91,12.23],[5.67,1.42,2.95,11.73]],.46,(q,a)=>{q[2]+=1.24*cos(a)**7},18);
  for(const s of both){
    k.at([s*7.87,-5.63,10.03],[.01,s*.53,s*.41],()=>{
      k.plate(p.trim,plate,[0,0,1.17],6.38,10.5,4.41,1.22);
      fins(k,[0,-.49,3.28],[0,0,0],3.83,6.11,5);
    });
    k.seam(p.trim,metal,[[s*3.74,-11.67,14.09],[s*9.64,-10.24,9.68],[s*13.35,-6.66,6.73],[s*13.2,-4.12,2]],1.42);
    k.tube(ferrite,metal,[s*12.69,1.6,-3],[s*11.55,8.79,-7.07],1.31,.72);
  }
  k.at([0,-6.89,17.53],[.11,0,0],()=>{
    k.plate(lead,metal,[0,.18,0],7.48,8.48,2.01,1.38);
    k.plate(p.trim,plate,[0,.32,1],6.62,7.68,1.41,.82);
    fins(k,[0,.58,1.95],[0,0,0],4.68,4.27,4,zinc);
    for(const s of both)nut(k,[s*2.14,-2.56,1.87],.36);
    k.plate(p.mark,paint,[0,-2.52,1.83],2.38,.68,.22);
  });
  for(const j of both)k.edge(ferrite,metal,[1.94*j,-2.37,17.88],[.61*j,4.47,15.03],.64,.52);
}
export function helmet(k,p){
  if(p.t51)return t51Helmet(k);
  k.at([0,166,1.53],[0,0,0],()=>{
    dome(k,p);
    (p.scout?recon:p.forge?foundry:patrol)(k,p);
  },[1.01,1.036,1]);
}
