// The crown, brass goggles and veil ride the head pivot. The taller
// cable frame and the staff are mounted independently behind the shoulders.
import {PI,sin,cos,abs,both,pointAt,hair,iron,steel,brass,bronzite,edge,jet,black,lightGold,chrome,metal,satin,
  bronze,lens,lamp} from './forge.mjs';
import {features,lock} from './visage.mjs';
import {hub} from './armory.mjs';
const umber=0x472316,cast=0x493226,deep=0x853716;
export const ochres=[0xb04413,0x913110,0x772912,0xa53412,0xbc541c,0x873613,0x6b200f,0xd7521a];
const glow=[.22,.21,.19,1.67];
function lantern(k,p,r,angle){
  k.at(p,angle,()=>{
    k.tube(bronzite,bronze,[0,0,-1.53],[0,0,.18],1.31,1.09,32);
    k.ring(black,metal,[0,0,.121],1.03,.15);
    k.ring(edge,bronze,[0,0,.196],.936,.11);
    k.oval(0xff8e13,lens,[0,0,.17],[.914,.914,.53]);
    k.oval(0xffc642,glow,[.025,.02,.322],[.856,.833,.51]);
    k.oval(0xffffab,lamp,[-.08,.06,.551],[.55,.61,.364]);
    k.stud(0xfff8dd,lamp,[-.33,.34,.86],.196);
    for(let i=0;i<6;i++)k.stud(black,chrome,[1.09*cos(i*PI/3),1.09*sin(i*PI/3),.26],.089);
  },[r,r,r]);
}
function dome(k){
  k.at([0,11.07,1.66],[.16,-.073,-.12],()=>{
    k.form(0x71482e,bronze,[[-6.11,8.34,9.81,-.62],[-4.74,9.51,11.87],[-2.27,10.12,12.46],[.74,10.28,12.19],
      [3.09,9.85,11.46],[5.76,8.71,10.33],[7.65,7.24,8.73],[9.21,4.36,6.11],[10.08,1.72,2.67]],.96,
      (p,a,i)=>p[1]-=i<3?1.45*cos(a*2.9):0,57,true,(c,p)=>c.clone().multiplyScalar(.93+.082*sin(PI*p.y*.42)));
    k.belt(cast,metal,-4.53,9.92,12.33,1.59,.44,.2,.07,brass,.965);
    for(const s of both){
      k.seam(brass,bronze,[[s*8.13,-5.27,7.06],[s*8.37,-.41,7.17],[s*6.74,5.32,7.09],[s*2.59,9.67,4.31],[s*.61,10.25,.14]],.21,20);
      k.plate(umber,metal,[s*9.57,-2.86,-.74],2.03,5.67,5.41,.49,[0,.24*s,-.34*s]);
      hub(k,[s*10.27,-1.23,-.56],2.63,[0,s*PI*.5,0],cast,brass);
      k.spike([s*9.78,-.11,.37],[s*13.68,-1.67,.61],1.26,steel);
      for(let j=0;j<5;j++){
        const a=(j+2)*.307;
        k.stud(steel,metal,[10.12*s*sin(a),-2.66,12.63*cos(a)],.23,.27,[0,s*a,0]);
      }
    }
    // Three sockets at different depths. The frontmost hangs below the brow.
    lantern(k,[-4.85,5.05,9.83],2.31,[-.57,-.54,.08]);
    lantern(k,[5.31,2.31,10.38],2.67,[-.29,.52,.11]);
    lantern(k,[.04,-3.65,12.36],2.23,[.12,.07,.17]);
    for(const s of both){
      const pts=[[s*1.41,-5.81,12.02],[s*3.28,-5.64,11.79],[s*4.62,-3.92,11.28],[s*6.92,-5.54,9.21]];
      k.sweep(cast,satin,pts,[1.09,.86,1.04,.23],.84,24,11);
      k.stud(lightGold,bronze,[s*3.47,-4.87,12.48],.32);
    }
    for(let i=0;i<9;i++){
      const a=-1.1+.26*i;
      k.seam(i%2?cast:bronzite,metal,[[sin(a)*8.81,3.04,cos(a)*11.53],
        [sin(a+.047)*9.41,2.28,cos(a+.047)*11.96],[sin(a+.09)*9.33,.97,cos(a+.09)*12.5]],.069,6);
    }
  });
}
function spire(k){
  // Fine wire tracery, with a separate spearhead at the end of every rib.
  k.at([0,11.01,-5.97],[.042,.024,-.04],()=>{
    const at=(i,r,z=0)=>[r*sin(i*.29),r*cos(i*.29),z];
    const span=(start,stop,r)=>Array.from({length:51},(_,i)=>at(start+i*(stop-start)/50,r,.36));
    k.seam(jet,metal,span(-7,7,19.83),.59,56);
    k.seam(cast,satin,span(-6.68,6.68,24.09),.398,64);
    for(let i=-7;i<=7;i++){
      const length=abs(i)>5?23.8+(7-abs(i))*3.1:i%2?31.78:36.28;
      const stick=[at(i,8.61,1.19),at(i,14.41,.01),at(i,20.06,.36),at(i,length-3,.13)];
      k.sweep(jet,satin,stick,[.79,.63,.58,.34],1,23,9);
      k.tube(i%2?iron:cast,metal,stick.at(-1),at(i,length+1.62,.47),.584,.03,9);
      for(const r of [10.37,19.76,23.91]){
        k.oval(cast,metal,at(i,r,.36),[.93,1.21,.77],[0,0,-i*.29]);
        k.stud(brass,bronze,at(i,r,1.07),.38);
      }
      if(i>=7)continue;
      k.seam(jet,metal,[at(i,16.34,.27),at(i+.19,19.07,.42),at(i+.54,20.13,.44),at(i+.86,19.07,.31),at(i+1,16.36,.34)],.29);
      for(const s of both){
        const m=i+(s>0?0:1);
        k.sweep(cast,metal,[at(m,10,.38),at(m+s*.22,11.97,.31),at(m+s*.45,13.74,.31),
          at(m+s*.35,15.57,.39),at(m+s*.16,15.52,.46),at(m+s*.183,14.48,.38),at(m+s*.27,14.56,.42)],
          [.32,.39,.38,.32,.31,.23,.057],1,18,6);
      }
      if(i%2===0)k.spike(at(i+.51,20.11,.32),at(i+.51,23.77,.45),.51,bronzite);
    }
  });
}
function fringe(k){
  // A sloping, layered fringe occludes the eyes without a flat front cap.
  k.oval(deep,hair,[0,4.11,-1.43],[9.98,9.74,11.48]);
  for(let i=-9;i<=9;i++){
    const t=i/9.8,x=8.82*t,f=1-t*t,reach=.77*sin(i*.33)+.53*cos(i*2.3);
    const z=4.88+f*7.63;
    const y=-4.5-.68*i/8+.84*sin(3.68*i)+1.84*t*t;
    const pts=[[x*.94-2.12,7.99-1.72*t,3.09+6.31*f],[x-2.08,4.21,6.07+6.16*f],
      [x-.74,1.04,z+.63],[x+.34,-1.96,z+.98],[x+1+reach,y,z-.092]];
    lock(k,pts,ochres[(i+17)%8],1.79+.43*k.rnd(),.53,-.26,0xf8933c);
    if(i%2===0)k.sweep(0x74200e,hair,pts.map(p=>pointAt(p,-.61,0,.82)),[.044,.08,.074,.02],1,20,5);
  }
  for(let i=-8;i<=8;i++){
    const t=i/8,x=t*8.61,z=-12.61+3.97*t*t;
    const path=[[x,8.14,z+2.62],[x*.98,3.64,z-1.12],[x*1.14,-4.66,z-.26],
      [x*1.2,-9.72,z-1.21],[x*1.49,-17.17,z-5.68],[x*1.61+2.72*sin(i*2.6),-34-11.84*k.rnd(),z-8.44]];
    lock(k,path,ochres[(i+21)%8],2.06+.73*k.rnd(),.62,t*.68,0xd16528);
  }
  for(const s of both){
    for(let i=0;i<12;i++){
      const f=i/11,x=s*(7.11+2.85*sin(f*2.1)),d=9.54-16*f;
      const a=2.75*sin(i*2.4+s),tip=-20.96-11.37*f+4.2*k.rnd();
      lock(k,[[x*.78,6.1,d*.95],[x,1.94,d+.56],[x*1.14+a*.59,-5.32,d-1.2],
        [x*1.68+a*.51,-12.24,d-3.8],[x*1.79+4*s,tip+5.6,d-9.82],[x*1.51+a+6*s,tip,d-12]],
        ochres[(i+1)%8],2.36+.71*k.rnd(),.64,s*.43,0xc3652c);
    }
    for(let i=0;i<4;i++)lock(k,[[s*(5.86+i),6,8.34-i],[s*(6.61+i),-.68,9.46-i],
      [s*(8.65+i),-6.4,9.07-i],[s*(8+i),-13.14,10.04-i],[s*(8.31+i),-21.75+i*2.07,12.64-i]],
      ochres[i],1.68,.47,.16*s,0xe07c2b);
  }
}
export function oracleHead(k){
  k.at([0,165.45,2.22],[-.059,-.174,-.111],()=>{
    features(k,'oracle',0xedc6a1);fringe(k);spire(k);dome(k);
  },[1.04,1.04,1.04]);
}
