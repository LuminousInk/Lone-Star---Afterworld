import {PI,sin,cos,axis,lerp,cloth,rubber,leather,paint,metal,copper,lamp,skin,scaleColor} from './sculpt.mjs';
import {coal,iron,steel,edge,brass,boot,wax,ivory,oxide,ruby,amber} from './kit.mjs';

function arm(k,s,j,wrist){
  const heavy=s.heavy;
  const shoulder=[j*(heavy?24.91:21.71),142.45,1.63];
  // The off hand rests under the long gun. Let its elbow sit behind the
  // receiver so that the forward forearm has room to reach the grip.
  const elbow=s.armed?[j*(heavy?33.52:30.91),113+(j>0?2:0),heavy?6.65:3.91]:
    [j*(heavy?33.3:28.3),112.5,-3.1];
  const elbowCap=heavy?8.74:7.21;
  const sleeve=s.mutant&&!heavy?s.skinTone:s.linen;
  const clothFinish=s.mutant&&!heavy?skin:cloth;
  function section(a,b,upper){
    const d=Math.hypot(...a.map((x,i)=>x-b[i]));
    k.at(a,axis(a,b),()=>{
      const start=upper?8.55:7.06,end=upper?6.14:4.5;
      const bulk=s.mutant?1.26:heavy?1.08:1;
      k.form(sleeve,clothFinish,[[0,start,start],[d*.17,start*1.09,start*1.084],
        [d*.37,start*1.14,start],[d*.61,start*.96,start*.92],[d*.77,end*1.12,end*1.2],[d*.87,end*1.08,end*1.03],[d,end,end]],.97,
        (p,a,i)=>{p[0]=p[0]*bulk+.31*sin(i+7*a);p[2]=p[2]*bulk+.34*cos(i*2+9*a)});
      if(heavy){
        const base=upper?9.81:8.37,last=upper?8.15:5.48;
        k.form(upper?0x5a615f:steel,metal,[[d*.19,base-.62,base-.62],[d*.235,base,base],[d*.92,last,last],[d*.956,last-.51,last-.51]],.74);
        for(const y of [.26,.78]){
          const r=base+(last-base)*y+.91;
          k.tube(y===.26?brass:iron,metal,[0,y*d-1.16,0],[0,y*d+1.16,0],r,r,16);
        }
      }else{
        if(!upper){
          k.form(0x52392a,leather,[[d*.43,7.11,7.11],[d*.87,5.92,5.92],[d*.93,5.21,5.21]]);
          for(const y of [.51,.83])k.tube(boot,leather,[0,d*y-1.3,0],[0,d*y+1.3,0],8.52-2.2*y);
        }else{
          const r=s.mutant?10.49:8.69;
          k.tube(s.color,cloth,[0,d*.61,0],[0,d*.71,0],r,r-.43,22);
        }
      }
    });
  }
  const first=k.p.length/3;
  section(shoulder,elbow,true);
  const middle=k.p.length/3;
  section(elbow,wrist,false);
  const cuff=k.p.length/3;
  k.oval(heavy?iron:boot,heavy?metal:leather,elbow,[elbowCap,elbowCap*.96,elbowCap]);
  if(heavy){
    for(const [radius,depth,color] of [[5,6.55,brass],[3.62,8.4,steel],[2.4,9.4,iron]]){
      const pt=x=>[elbow[0]+j*x,elbow[1],elbow[2]];
      k.tube(color,metal,pt(depth),pt(depth+1.8),radius,radius,16);
    }
    k.box(steel,metal,[elbow[0]*.95,elbow[1]+3.9,elbow[2]+10.76],[12.6,6.45,4.71],[-.42,-j*.37,j*.12],1.25);
    for(let x=-1;x<=1;x++)k.box(s.powered&&x===-1?amber:iron,s.powered&&x===-1?lamp:rubber,
      [elbow[0]*.95+x*1.77,elbow[1]+5.21,elbow[2]+12.92+j*x*.74],[.73,2.72,.21],[-.42,-j*.37,j*.12]);
  }
  k.at(shoulder,[.16,.07*j,-.34*j],()=>{
    if(!heavy){
      k.oval(s.linen,cloth,[0,0,0],[9.57,9.52,9.2]);
      if(s.tech||s.cowboy)k.box(wax,leather,[.31,6.66,0],[12.18,3.61,9.41],[.08,0,.27*j],1.2);
      return;
    }
    k.form(iron,metal,[[-10,11.9,12.9],[-8,13,13.3],[4.56,12.45,13.82],[8,9.74,10.42],[12,5,6]],.76);
    k.form(j>0?s.paintwork:steel,paint,[[-5.1,15,16.14,0,j*1.74],[-3.7,15.5,16.51,0,j*1.74],
      [1.85,15.12,16.4,0,j*1.21],[7.4,12.89,14.81],[10.2,10.85,12.91],[12.2,6.26,9.97],[13.24,3,3]],.81,
      (p,a,i)=>{if(i<3)p[1]-=Math.max(0,sin(a)*j)**3*2.55});
    k.form(brass,copper,[[-5.73,15.2,16.3,0,j*1.74],[-5.16,15.53,16.62,0,j*1.74],[-3.65,15.68,16.68,0,j*1.74]],.82,
      (p,a)=>{p[1]-=Math.max(0,sin(a)*j)**3*2.55});
    for(let i=0;i<11;i++){
      const a=-.53+i*.36,sp=t=>Math.sign(t)*Math.abs(t)**.81;
      k.bolt([j*(1.72+15.49*sp(sin(a))),-1.46-2.55*Math.max(0,sin(a))**3,16.54*sp(cos(a))],.71,edge,[0,j*a,0]);
    }
    k.box(s.color,paint,[j*15.71,1.75,0],[1.2,4.3,11.31],[0,0,.31*j],.52);
  });
  // Capture disjoint ranges directly from the sculpt. Even the smallest
  // rivet or buckle follows its own part when two meshes overlap.
  return {j,shoulder,elbow,wrist,upper:[[first,middle],[cuff,k.p.length/3]],fore:[middle,cuff]};
}

function firearm(k,s){
  const laser=s.laser;
  // X is the barrel axis. The rear stock tapers into the shoulder.
  k.box(boot,leather,[-17,0,-1.8],[25,7.82,5.25],[0,-.17,.088],1.59);
  k.box(coal,rubber,[-28,0,-3.8],[4.51,12.16,6.02],[0,-.17,-.055],1.25);
  k.box(wax,leather,[-15,2,-1.5],[17,4.2,6.09],[0,-.17,.088],1.12);
  for(let i=0;i<3;i++)k.box(iron,metal,[-22+i*2.51,1,-2.45+i*.27],[1.01,8.55,6.31],[0,-.17,.09]);
  k.box(coal,rubber,[.5,-5,0],[4.5,12,3.22],[0,0,-.27],.9);
  k.box(iron,metal,[12.41,-6.04,0],[7.43,14.69,4.23],[0,0,.18],1.1);
  k.box(brass,copper,[13.86,-12.53,0],[8.06,1.83,4.67],[0,0,.18],.41);
  for(let i=0;i<3;i++)k.box(coal,rubber,[11.84+i*1.92,-8.53,2.2],[.75,7.43,.59],[0,0,.18]);
  k.box(steel,metal,[6,0,0],[26,8.32,6.81],[0,0,0],.91);
  k.box(coal,rubber,[6,4.7,0],[24,1.64,5.71]);
  for(let i=0;i<5;i++)k.box(iron,metal,[-2+i*3,0,3.51],[1.16,4.15,.91],[0,0,.24]);
  k.box(brass,copper,[14,.39,3.7],[5.31,2.08,.75]);
  k.box(s.loaded?amber:coal,s.loaded?lamp:rubber,[14,.39,4.1],[3,1.02,.44]);
  k.box(laser?oxide:wax,laser?paint:leather,[26,.12,0],[19,6.73,6.14],[0,0,0],1.68);
  k.tube(iron,metal,[28,0,0],[59,0,0],2.15);
  if(laser){
    for(const j of [-1,1]){
      k.tube(s.loaded?ruby:coal,s.loaded?lamp:rubber,[32,0,j*2.64],[50,0,j*2.64],.86);
      k.tube(coal,metal,[33,j*3.7,0],[51,j*3.7,0],1.28);
    }
    for(let i=0;i<7;i++)k.tube(i%2?iron:brass,metal,[34+i*2.38,0,0],[35.2+i*2.38,0,0],4.63,4.63,12);
    k.box(steel,metal,[51,0,0],[6.66,9,7.25],[0,0,0],1.29);
    k.box(oxide,paint,[51,0,3.41],[3.81,6.52,1.12]);
  }else{
    for(let i=0;i<6;i++)k.tube(wax,leather,[32+i*1.63,0,0],[32.86+i*1.63,0,0],3.72);
    k.tube(steel,metal,[23,-2,0],[48,-2,0],1.41);
  }
  k.tube(coal,metal,[55,0,0],[62,0,0],2.74);
  k.tube(steel,metal,[59,0,0],[62.24,0,0],2.82);
  k.tube(0x0d1010,rubber,[62,0,0],[62.38,0,0],1.89);
  k.box(iron,metal,[53,3.47,0],[1.38,5,1.38]);
  k.box(steel,metal,[5.5,6.3,0],[8.2,3.66,3.61]);
  k.tube(coal,metal,[-2,8.28,0],[14,8.28,0],2.05);
  for(const x of [-4,12]){
    k.tube(iron,metal,[x,8.28,0],[x+3.85,8.28,0],2.77);
    k.tube(brass,copper,[x,8.28,0],[x+.69,8.28,0],2.92);
  }
}
function hand(k,s,front){
  const c=s.heavy?iron:boot;
  k.oval(c,leather,[0,0,0],[5.37,5.73,4.2]);
  for(let i=0;i<4;i++){
    const y=(i-1.5)*2.27;
    k.at([-.25,y,1.26],[.05,.17,.08],()=>{
      k.oval(c,leather,[1.49,0,1.58],[4.22,1.42,1.67]);
      k.box(s.heavy?steel:wax,s.heavy?metal:leather,[-1.83,0,2.26],[3.77,2.42,3.23],[0,-.23,.04],.93);
      k.oval(c,leather,[4.78,0,.71],[1.49,1.31,1.68]);
    });
  }
  k.oval(c,leather,[-.53,2.15,-2.59],[2.01,4.96,2.07],[.15,.25,-.81]);
  k.box(s.heavy?s.paintwork:wax,s.heavy?paint:leather,[-3.49,0,2.35],[3.32,8.62,2.31],[0,-.44,0],.71);
}
export function arms(k,s){
  const z=s.heavy?31:26,raising=s.id%2===0?.345:.24;
  const origin=[-13.2,116.73,z],sides=[];
  let gun=null;
  const grip=(side,at,angles)=>{
    const first=k.p.length/3;
    k.at(at,angles,()=>hand(k,s,side.j===1));
    side.glove=[first,k.p.length/3];
  };
  if(s.armed){
    const toWorld=(x,y,d)=>[origin[0]+x*cos(raising)-y*sin(raising),origin[1]+x*sin(raising)+y*cos(raising),origin[2]+d];
    sides.push(arm(k,s,-1,toWorld(-4.11,-6.04,-3.41)),arm(k,s,1,toWorld(31.62,-5.84,-4.29)));
    k.at(origin,[0,0,raising],()=>{
      const first=k.p.length/3;
      firearm(k,s);gun=[first,k.p.length/3];
      grip(sides[0],[-.82,-6.31,.92],[.12,.11,.11]);
      grip(sides[1],[26.08,-4.02,1.41],[.09,-.11,1.47]);
    });
  }else{
    for(const j of [-1,1]){
      const wrist=[j*(s.heavy?29:24.5),88.6,8.3],side=arm(k,s,j,wrist);
      grip(side,wrist,[.18,j*.39,1.13*j]);sides.push(side);
    }
  }
  return {origin,sides,gun};
}
