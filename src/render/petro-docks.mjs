// The ship lists in the channel, stern sunk below a broken refinery pier.
// Local sea level is about 9 units below the surveyed gate at Galveston.
import {PI,TAU,sin,cos,metal,paint,rubber,glass,lamp} from './figures/sculpt.mjs';
import {StoneDraw,zero,rock,timber,sides,lead,coal,steel,rust,iron,zinc,brass} from './masonry.mjs';
const red=0xa43f25,black=0x201e1b,umber=0x592d21,ash=0x453b31,canvas=0xbbae8a,
  white=0xd2c19b,navy=0x2a4955,blue=0x253b40,green=0x366259,wood=0x725032;
const point=(t,r,y)=>[sin(t)*r,y,cos(t)*r];
const hull=[[-83,8,4],[-77,14,2],[-63,17.8,1.3],[-47,18,0],[-12,18,0],[31,17.9,.6],[52,16,1.5],[72,9,5],[84,3.8,7],[89,.43,7.9]];
function tanker(m){
  const r=m.random;
  for(let i=1;i<hull.length;i++){
    const [x,w,h]=hull[i-1],[u,l,y]=hull[i];
    const plate=(a,b,t,p,q)=>[x+(u-x)*t,h+(y-h)*t+a,(w+(l-w)*t)*b*p+q];
    for(let s of sides){
      for(const [a,b,t,f,c] of [[-26,.72,-14,.948,umber],[-14,.948,-8,1,red],[-8,1,7,1,navy],[7,1,8.3,1,canvas],
          [8.3,1,12,1.013,navy],[12,1.013,12.81,1.035,rust]]){
        m.patch(c,paint,1,1,(a0,b0)=>plate(a+(t-a)*b0,s,s<0?1-a0:a0,b+(f-b)*b0,0));
      }
      m.tube(umber,metal,plate(7,s,0,1.022,0),plate(7,s,1,1.022,0),.637,.637,6);
      m.edge(lead,metal,plate(-11,s,0,1,0),plate(12,s,0,1.025,0),.67);
      if(i>6||i<3)m.edge(lead,metal,plate(8,s,0,.959,0),plate(17,s,0,.959,0),.64);
      if(i!==6&&i!==3)m.edge(zinc,metal,plate(17,s,0,.959,0),plate(17,s,1,.959,0),.442);
      for(let j=0;j<3;j++){
        const a=r(),b=r()*7;
        m.edge(j===1?umber:rust,metal,plate(6.8,s,a,1.002,0),plate(6-b*2,s,a-.008,1.001,0),.36+r()*.64);
      }
    }
    m.patch(lead,metal,1,1,(a,b)=>plate(10,1-2*b,a,1,0));
  }
  // Stern bridge and collapsed mast.
  for(let j=0;j<3;j++){
    const y=15+j*9;
    m.box(j===0?green:canvas,paint,[-55,y,0],[29-4*j,11,31-4*j],zero,.752);
    m.box(iron,metal,[-55,y+5,0],[30-4*j,1.11,33-4*j]);
    for(let s of sides){
      for(let i=-2;i<=2;i++){
        m.box(blue,glass,[-54+i*(4.5-j*.48),y+1,s*(15.55-2*j)],[3.17,4.34,1.188]);
        m.box(blue,glass,[-55+s*(14.56-2*j),y+1,4*i],[1.19,4.51,3.51]);
      }
    }
  }
  for(let j=0;j<2;j++){
    const x=-73+j*10;
    m.tube(black,metal,[x,10,0],[x,29,0],4.48,4,12);
    m.tube(red,paint,[x,18,0],[x,25,0],4.64,4.2,12);
  }
  m.edge(lead,metal,[-55,36,0],[-57,51,1],1);
  m.edge(lead,metal,[-57,51,1],[-42,65,7],1.17);
  m.edge(steel,metal,[-55,61,-3],[-45,54,10],.871);
  for(let i=-1;i<=2;i++){
    const x=i*22-4;
    m.box(umber,metal,[x,11,0],[19,3,29]);
    m.tube(ash,metal,[x,12,0],[x,14,0],6,6,12);
    m.tube(red,paint,[x,14,0],[x,14.94,0],5.6,5.6,12);
    for(let s of sides){
      m.edge(iron,metal,[x,10,s*8],[x,18,s*8],1.777);
      m.tube(s<0?zinc:rust,metal,[x-11,17,s*8],[x+11,17,s*8],1.29,1.29,9);
    }
  }
  for(let s of sides){
    m.box(ash,metal,[63,15,s*6],[10,5,5]);
    m.tube(steel,metal,[64,14,s*6],[64,21,s*6],2.11,2.11,10);
  }
  m.tube(iron,metal,[72,16,0],[71,40,1],1.11,.671,9);
  m.curve(black,rubber,[[71,39,1],[62,25,0],[52,18,2]],.531,9,5);
}
function oil(m,damage){
  const rr=m.random;
  m.tube(lead,rock,[0,-6,0],[0,6,0],31,31,31);
  m.tube(black,rubber,[0,4,0],[0,damage?37:53,0],25,25,31);
  for(let i=0;i<24;i++){
    const angle=i*TAU/24;
    const burned=damage&&i>=2&&i<=11;
    const y=burned?33+rr()*13:57;
    const width=TAU*26.49/24;
    m.at(zero,[0,angle,0],()=>{
      m.box(i%7===0?rust:canvas,paint,[0,y*.5,26],[width,y,1.55]);
      m.box(ash,metal,[width*.5,y*.49,26.71],[.611,y*.983,.741]);
      m.box(red,paint,[0,28,26.88],[width,7,.591]);
      if(burned)m.box(umber,metal,[0,y+4,26+rr()*4],[width,13,1.24],[rr()*.86,0,rr()*.4]);
      else m.edge(lead,metal,[2,y,24],[2,y+5,24],.7);
    });
    if(!burned)m.edge(iron,metal,point(angle,24,62),point(angle+TAU/24,24,62),.711);
  }
  if(!damage){
    m.tube(steel,metal,[0,55,0],[0,58,0],25.1,19,24);
    for(let s of sides)m.edge(zinc,metal,[-11+s*3,2,28],[-11+s*3,63,28],.914);
    for(let j=0;j<17;j++)m.edge(lead,metal,[-14,5+j*3.47,28],[-8,5+j*3.47,28],.74);
  }
  for(let i of [10,23,32])m.hoop(rust,metal,[0,i,0],27.11,.554,[PI/2,0,0]);
}

function derrick(m){
  for(let i of sides)for(let j of sides){
    m.box(lead,metal,[16*i,11,j*15],[11,7,9]);
    m.edge(rust,metal,[16*i,11,j*15],[9*i,55,j*9],4.92,5.21);
    m.edge(iron,metal,[15*i,16,j*15],[10*i,46,-j*10],1.72);
    m.edge(iron,metal,[15*i,16,j*15],[-10*i,46,j*10],1.72);
  }
  m.tube(ash,metal,[0,49,0],[0,58,0],16,16,24);
  m.tube(red,paint,[0,52,0],[0,54,0],17,17,24);
  m.at([0,55,0],[0,-.819,0],()=>{
    m.box(iron,metal,[-4,5,0],[55,8,29]);
    m.box(rust,metal,[-22,14,0],[24,19,28]);
    m.box(ash,metal,[-22,24,0],[24,2,29]);
    m.box(brass,paint,[8,18,9],[19,19,17]);
    m.box(blue,glass,[8,21,9],[19.3,11,17.5]);
    for(let j of sides)m.box(ash,metal,[9+8*j,20,18],[1.33,12,2.16]);
    m.box(iron,metal,[8,28,9],[21,1.81,21]);
    const tip=[87,59,0];
    const p=(i,b,s)=>[13+74*i,7+52*i+(5-3*i)*b,s*(7-4*i)];
    for(let s of sides){
      m.edge(lead,metal,[-22,17,11*s],[0,48,7*s],3.11);
      m.edge(iron,metal,[8,8,6*s],[0,48,7*s],3.2);
      m.edge(steel,metal,[0,48,7*s],tip,.763);
      m.edge(steel,metal,[-2,46,7*s],p(.59,1,s),.892);
      for(let j of sides){
        m.edge(red,paint,p(0,j,s),p(1,j,s),1.94);
        for(let k=0;k<11;k++){
          const v=k/11,y=(k+1)/11,b=k%2?1:-1;
          if(j===-1)m.edge(k%3?rust:steel,metal,p(v,b,s),p(y,-b,s),1.32);
          if(s===1)m.edge(red,metal,p(v,j,b),p(y,j,-b),1.26);
          if(k%2===0)m.edge(iron,metal,p(v,j,s),p(v,-j,s),.638);
        }
      }
    }
    m.tube(lead,metal,[87,59,-4.1],[87,59,4.1],3.39,3.39,14);
    for(let j of sides)m.edge(black,rubber,[87,59,j*2],[87,-4,j*2],.569);
    m.box(brass,paint,[87,-5,0],[4.62,6,6]);
    m.curve(lead,metal,[[87,-7,0],[87,-9,0],[89,-13,0],[86,-15,0],[83,-14,0],[83,-12,0]],.991,12,7);
  });
}
function pier(m){
  for(let j of [-1,0,1])for(let i=-4;i<4;i++){
    const x=i*19,z=17+j*27;
    m.tube(wood,timber,[x,-53,z],[x,7,z],3.623,3.42,11);
    m.tube(black,rubber,[x,-14,z],[x,-3,z],3.9,3.608,11);
    m.tube(iron,metal,[x,4,z],[x,7,z],3.84,3.8,10);
    if(i>0)m.edge(ash,timber,[x-19,4,z],[x,-21,z],3.671);
  }
  for(let i=-8;i<=5;i++){
    const x=i*10.2,r=m.random();
    m.box(i%2?ash:wood,timber,[x,5.4,15],[9.94,4.1,64]);
    if(i<-6)continue;
    const skew=i===4||i===3?.631:0;
    m.box(ash,timber,[x,5-r*2,55],[9.8,4,18],[-skew,0,skew*.526]);
    if(i%2===0)m.hoop(black,rubber,[x,1,65],5.21,1.48,[0,0,.318]);
  }
  for(let j of sides){
    const p=-7+j*37;
    m.box(black,metal,[p,9,48],[11,3,7]);
    m.tube(ash,metal,[p,9,48],[p,13,48],2.62,2.7,12);
    m.tube(steel,metal,[p,13,48],[p,15,48],3.21,3.31,12);
  }
  for(let i=0;i<3;i++){
    const z=-14+5*i;
    m.curve([lead,red,zinc][i],metal,[[-94+i*5,22,-45],[-91,13,z],[-37,12,z],[-17,11,z],[21,15,z]],1.871,24,8);
    for(let j=-2;j<=2;j++)m.box(iron,metal,[-32+j*21,11,z],[2.41,7,6]);
  }
  // Gutted pipe gantry, and one tall distillation column behind it.
  m.at([-133,0,-72],zero,()=>{
    m.tube(zinc,metal,[0,1,0],[0,116,0],8.32,7.41,19);
    for(let i=0;i<7;i++){
      const y=i*14+15;
      m.tube(lead,metal,[0,y,0],[0,y+2.41,0],13,13,17);
      for(let j=0;j<6;j++)m.tube(lead,metal,point(j*PI/3,11,y),point(j*PI/3,11,y+6),.451,.451,5);
      m.hoop(rust,metal,[0,y+6,0],11,.61,[PI/2,0,0]);
    }
    m.tube(black,metal,[0,110,0],[2,143,0],3.61,3.61,13);
    m.tube(red,metal,[1,124,0],[2,136,0],3.9,3.92,13);
    m.curve(rust,metal,[[0,111,0],[11,118,4],[15,96,4],[15,15,4],[42,6,23]],2.714,26,8);
    m.oval(0xf3381b,lamp,[2,144,0],[1.363,1.691,1.363]);
  });
}
export function terminal(k,far){
  if(far){
    k.box(ash,0,3,20,116,9,60);
    for(let x of [-87,-14])k.col(canvas,x,25,-46,25,51);
    k.col(zinc,-133,63,-72,8,141);
    k.col(rust,13,36,13,9,68);k.bar(red,[13,57,13],[72,117,77],8);
    k.box(navy,77,-6,114,168,25,33,[.098,.695,.049]);
    return;
  }
  const m=new StoneDraw(188109);
  m.at([77,-10,114],[.212,.695,.054],()=>tanker(m));
  m.at([-89,0,-42],zero,()=>oil(m,false));
  m.at([-16,0,-49],zero,()=>oil(m,true));
  pier(m);
  m.at([13,0,13],zero,()=>derrick(m));
  k.extra.push(m.assemble('Galveston • stranded tanker and damaged moorings'));
  k.lamp(20,76,23,4.2);
  k.fire(-16,38,-49,.61);
  k.exhaust(-14,37,-43,.945);
  k.traffic.push([-69,38,-12,34,1]);
}
