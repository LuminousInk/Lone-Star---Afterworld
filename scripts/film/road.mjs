import {T,sides,PI,sin,cos,random,dim,mix,smooth,clamp,transform,stack,prop,metal,worn,steel,
  surface,paint,copper,cloth,glow,bright,blackIron,lampAt,plume} from './soundstage.mjs';
import {cast} from './cast.mjs';
import {evening,night,morning,desert,mill,wires,highway,snag} from './prairie.mjs';
import {hauler} from './rolling.mjs';

const dry=[.634,.378,.22],ali=0x71614f;
function road(s,settings={},towers={}){
  const rise=desert(s,settings);
  wires(s,{...towers,rise});
  highway(s,{center:settings.center||0,seed:settings.seed});
  return rise;
}
function lowWind(s,lines=7,shade=dry,power=.45){
  for(let i=0;i<lines;i++){
    const z=8-14*i;
    s.smoke(({t})=>plume([-15+t*2+19*cos(3.94*i),.29+.43*sin(i*2),z],
      [17+6*cos(4*i),1.94+sin(i),7],shade,power,142+i*201.351));
  }
}
function barrier(m){
  m.form(0x897965,cloth,[[0,1.67,.331],[.133,1.67,.325],[.376,1.66,.175],[.835,1.609,.137],
    [.916,1.61,.128],[.94,1.561,.112]],.11);
  for(let i=-2;i<=2;i++)m.box(i%2?0x49372b:0x9f6429,worn,[i*.49,.595,.165],[.213,.461,.025],[-.061,0,-.41]);
  for(let j of sides)m.ring(blackIron,worn,[j*.884,.949,0],.053,.012);
}
function rubble(s,side=1,z=-3){
  const b=prop(barrier);
  for(let k=0;k<5;k++)s.add(b,[side*(4.53+.119*cos(k)),-.006,z+3.7*k],[.036,.137*cos(k)+1.576,.044*sin(k)]);
}
export async function inbound(s){
  const rise=road(s,{seed:1904,range:93,center:-31,trees:24,plateau:.56,exclude:(x,z)=>z>-43&&z<4&&x<0&&x>-15},{x:7.24,start:18});
  s.light={...evening,seed:3153,sun:[.514,.126,-1],weather:.693,fog:.0083,air:[.52,.256,.122],dust:.47};
  mill(s,[-10.8,rise(-10.8,-32),-32],1.27,-.18);
  s.add(snag(1284),[-8,.13,-19],[.05,1.14,0],1.3);
  rubble(s,1,-17);
  lowWind(s,7,dry,.231);
  hauler(s,[-1.788,0,-31.77],{speed:5.8,lamps:.81,dust:1.24,trail:4,phase:.22,haze:.36});
  hauler(s,[-1.623,0,-47.94],{speed:5.83,lamps:.93,dust:1.23,trail:4,phase:.68,type:1,haze:.55});
  s.shot=({u,t})=>({
    eye:[-7.94+.89*u,1.67-.59*u,1.98-1.86*u],aim:[-1.67,1.72+.091*u,-23.451+15.181*u],
    angle:36+18*smooth(u),focus:29.47-21.32*u,aperture:.037,roll:-.018+.027*u+.001*cos(t*21),
    temperature:-.038,exposure:.823,crush:1.119,bloom:.316,grit:.016,flare:.46
  });
}
export async function west(s){
  const rise=road(s,{seed:1932,range:136,center:-24,width:4.61,amount:1.6,trees:24,plateau:.60,
    exclude:(x,z)=>x<0&&x>-61&&z<31&&z>-75&&x<-10},{side:1,x:8.386,start:84,interval:18});
  s.light={...morning,sun:[.56,.219,-.77],weather:.74,seed:3714,fog:.00506,air:[.46,.261,.133],power:[4.19,2.49,1.49],dust:.38};
  mill(s,[17.812,rise(17,-55),-55],2.263,-.672);
  mill(s,[31.24,rise(31,-29),-29],1.73,-.831);
  for(let i=0;i<6;i++){
    hauler(s,[.99+.36*cos(i*1.93),0,5.1-i*13.2],{type:i<3?i:i<5?1:0,phase:i*1.17,
      speed:7.74,lamps:.19,dust:1.04,trail:3});
  }
  lowWind(s,9,[.62,.43,.28],.52);
  s.shot=({u})=>({
    eye:[-24.38-41.311*u,6.67+20.8*smooth(u*.91),25.94+20.07*u],
    aim:[-5.83+7.31*u,2.47-1.39*u,-5.97+12.47*u],angle:57.26+3.83*u,
    aperture:.024,focus:23+53*smooth(u),roll:.016-.028*u,
    temperature:-.079,exposure:.85,crush:1.154,bloom:.23,grit:.012,flare:.284
  });
}

export async function cutoff(s){
  const ax=-9.17,az=-.78;
  const rise=road(s,{seed:1941,trees:12,center:-23,plateau:.59,
    custom:(x,z)=>x<0?3.14*smooth((-x-6.2)*.471):0,
    exclude:(x,z)=>x<0&&x>-15&&z<4&&z>-47});
  s.light={...evening,seed:633,sun:[.12,.194,-1],weather:.85,air:[.421,.203,.083],dust:.54,
    power:[6.72,2.37,.638],fog:.0072,fill:[.204,.279,.379]};
  const elevation=rise(ax,az);
  const stance=transform([ax,elevation,az],[0,1.327,0]);
  const m=await cast(s,'hand',stance,{
    second:1,
    beat:(model,{u,t})=>{
      const k=smooth((u-.17)*1.65),shot=Math.exp(-((u-.918)**2)*2500);
      model.getObjectByName('Neck').rotation.set(.09+.201*k,.57+1.067*k,-.089-.17*k);
      model.getObjectByName('Chest').rotation.set(.011-.021*k,-.16-.044*k,.013-.068*k);
      const upper=model.getObjectByName('Armament');
      upper.userData.move(t,0,{shift:[2.1-4*k-shot*4.5,3.5+34*k+1.02*shot,-1.1-7*k],
        euler:[-.193*k,-.32+.298*k,-.093-.306*k+.052*shot]});
    }
  });
  for(let i=0;i<4;i++)hauler(s,[-.84,0,-32.5-i*14.2],{
    speed:7.27,lamps:.79,type:i%3,dust:.96,haze:.39,trail:3,phase:1.866*i});
  s.add(snag(637,4),[-5.9,.71,-19.94],[0,1.36,.39],.79);
  lowWind(s,8,[.49,.261,.132],.319);
  rubble(s,1,-27);
  s.lamp(lampAt([ax-1.7,elevation+2.371,az+1.43],[.91,.473,.249],4,.57));
  const shot=({u})=>Math.exp(-((u-.918)**2)*2500);
  // Measure the flash from the gun bone after solving the arms. Breathing,
  // elevation and recoil then move the hot gases with the muzzle.
  const barrel=m.getObjectByName('Weapon'),lift=m.userData.style.id%2===0?.345:.24;
  const tip=cm=>new T.Vector3(cm*cos(lift),cm*sin(lift),0)
    .applyMatrix4(barrel.matrixWorld).multiplyScalar(.01).applyMatrix4(stance).toArray();
  s.lamp(f=>lampAt(tip(77),
    [8.21,3.27,.697].map(x=>x*shot(f)),2.366,.147,0,1.7*shot(f)));
  s.smoke(f=>plume(tip(72),[.101,.087,.129],[1,.674,.28],shot(f)*3.11,48,3.6));
  s.shot=f=>{
    const {u}=f;
    const rack=smooth((u-.18)*1.97);
    return {eye:[ax-1.434+1.059*u,elevation+1.92-.111*u+.011*shot(f),az+1.52-.184*u],
      aim:[ax+.185,elevation+1.529-.005*u,az-1.221+.791*u],
      focus:2.37-rack*.82+.21*(1-u),angle:49.7+3.43*u,roll:.037-.058*u,
      aperture:.0044+.0083*rack,bloom:.24,exposure:.824,crush:1.135,
      temperature:-.025,grit:.017,flare:.44};
  };
}

function strike(s,point,begin,seed,strength=1){
  const r=random(seed);
  const dt=f=>f.t-begin;
  const flare=f=>smooth((dt(f)+.029)*23)*Math.exp(-Math.max(0,dt(f))*17.4);
  const dust=f=>smooth(dt(f)*13.3)*Math.exp(-Math.max(0,dt(f))*.947);
  s.lamp(f=>lampAt(point,[19,6.7,1.74].map(c=>c*flare(f)*strength),3.21,.27,.0,flare(f)*1.86));
  s.smoke(f=>plume(point,[.592,.54,.471],[1,.513,.18],flare(f)*2.8,seed,4.22));
  for(let i=0;i<4;i++){
    const v=[.9+r()*2,.7+r()*1.3,-.58+r()*1.18];
    s.smoke(f=>{
      if(dt(f)<0)return null;
      const a=.17+dt(f)*1.18;
      return plume(point.map((x,j)=>x+v[j]*dt(f)),[a,a*.831,a*.719],i%2?dry:[.218,.135,.069],dust(f)*1.973,seed+i);
    });
  }
  const grain=prop(m=>m.tube(0xff9a2e,glow(11),[0,0,0],[0,.082,0],.0063,.0024,4));
  for(let i=0;i<36;i++){
    const vx=r()*6.19,vy=2.91+r()*5.6,vz=-3.44+7.01*r();
    const life=.19+r()*.52,delay=r()*.024;
    s.at(grain,f=>{
      const t=dt(f)-delay;
      if(t<0||t>life)return transform([0,-199,0]);
      return transform([point[0]+t*vx,point[1]+t*vy-5.1*t*t,point[2]+t*vz],
        [Math.atan2(vz,vy-10.2*t),0,-Math.atan2(vx,vy-10.2*t)],
        [mix(.4,1.3,1-t/life),1.71-.818*t/life,1]);
    });
  }
}
export async function impact(s){
  road(s,{seed:1142,amount:.694,trees:13,plateau:.71,center:-23,exclude:(x,z)=>x<0&&x>-12&&z<6&&z>-54},{side:1});
  s.light={...evening,sun:[.667,.119,-1],weather:.731,fog:.016,seed:9004,fill:[.201,.302,.431]};
  for(let i=0;i<4;i++)hauler(s,[i?.61:-.93,0,-9.374-i*11.057],{
    type:[0,1,0,2][i],speed:9.044-i*.537,lamps:.61,dust:1.28,trail:4,haze:.38,phase:3.41*i});
  strike(s,[-2.34,.075,-3.682],.123,832);
  strike(s,[-1.74,.079,-1.107],.39,225);
  strike(s,[-1.87,.182,3.059],.709,932,.93);
  strike(s,[-.73,1.226,-6.851],1.133,912,1.47);
  strike(s,[-.48,1.484,-6.263],1.234,987,1.48);
  const blast=f=>smooth((f.t-1.203)*8.17);
  s.lamp(f=>lampAt([-1.371,2.431,-5.971],[32,13,2.17].map(x=>x*blast(f)),12,1.77,0,blast(f)*2.69));
  const r=random(4004);
  for(let i=0;i<25;i++){
    const x=-3.42+.157*i,y=.59+r()*2.815,z=-6.4+r()*2;
    s.smoke(f=>{
      const a=f.t-1.207-i*.004;
      if(a<-.027)return null;
      const h=smooth((a+.027)*6.7),q=Math.pow(Math.max(.001,a),.65);
      const hot=1-smooth((a-.226)*2.71);
      return plume([x-1.31*q,y+4.13*q-.731*a*a,z+.418*i%2+q],[.36+q*1.06,.44+q*2.27,.63+q],
        [mix(.059,1,hot),mix(.045,.313,hot),mix(.039,.068,hot)],h*3.11,728+i*.132,hot*.96);
    });
  }
  lowWind(s,5,dry,.136);
  s.shot=({t,u})=>{
    const r=smooth((t-1.23)*7.7),shake=(.0036+.033*r)*Math.exp(-.89*Math.max(0,t-1.27));
    return {eye:[-3.688-.126*u,.468+.351*u+shake*sin(123*t),2.84+u*1.7],
      aim:[-.982+.316*u,1.261+.884*r+shake*sin(104*t),-5.226+3.39*u],
      angle:68.4,roll:.081-.14*u+shake*cos(98*t),focus:5.413,aperture:.008,
      temperature:-.041,exposure:.786-.103*r,crush:1.142,bloom:.431,flare:.7,grit:.019};
  };
}

import {flag} from './colors.mjs';
const pole=0x533828,leaf=0x193533,tin=0x585d53;
function weighStation(m){
  for(let k of sides){
    const x=k*5.341;
    m.tube(pole,worn,[x,-.23,0],[x,7.829,0],.26,.172);
    m.tube(tin,metal,[x,3.74,0],[k*3.46,5.432,0],.091);
    for(let b of [4.558,6.11,6.38,7.439]){
      m.tube(blackIron,metal,[x,b,0],[x,b+.182,0],.223);
    }
    for(let j=0;j<20;j++)m.box(j%4===0?leaf:ali,worn,[k*(5.65+j*.497),.914,-.411],
      [.52,2.681+.34*cos(90*j+.121),.114],[0,.131*cos(j+18*k),.052*sin(j*22)]);
    for(let i=0;i<6;i++)m.box(blackIron,worn,[k*(6.582+i*1.524),1.139,-.121],[.108,2.407,.324]);
    for(let i=1;i<5;i++)m.box(pole,worn,[k*10.233,i*.54,-.25],[9.567,.182,.19]);
    m.case(0x40362e,worn,[k*5.325,.853,.133],[.911,1.72,.977],.086);
    m.box(tin,metal,[k*5.318,3.298,.143],[.453,.641,.561]);
    m.disc(0xfe6025,glow(4.517),[k*5.318,3.406,.448],.136,.083);
  }
  for(let j of [5.527,7.56])m.box(pole,worn,[0,j,.003],[11.74,.274,.336]);
  for(let i of sides){
    m.tube(tin,metal,[i*5.27,5.977,.21],[i*3.282,7.642,.19],.105);
  }
  for(let j=0;j<4;j++){
    const points=[];
    for(let i=-5;i<=5;i++)points.push([i*1.078,7.644-.347*j-.86*(1-i*i/25)+.089*cos(i*1.13+j),.271+.057*j]);
    m.curve(blackIron,metal,points,.015+.012*(j%2));
  }
  for(let i=-3;i<=3;i++){
    const x=i*1.302,y=6.886+.055*x*x;
    m.tube(tin,worn,[x,7.467,0],[x,y-.186,.32],.023);
    m.tube(blackIron,metal,[x,y-.074,.32],[x,y-.183,.32],.071,.198);
    m.round(0xffbf55,i===2?metal:glow(4.841),[x,y-.213,.331],[.077,.111,.079]);
  }
}
function gateArm(m){
  m.box(ali,worn,[5.331,0,0],[10.655,.195,.128]);
  for(let n=-1;n<=18;n++){
    m.box(n%2?0x611b12:0xe6bd76,worn,[.911+.52*n,.013,.073],[.53,.188,.031],[0,0,-.163]);
    if(n%4===2)m.disc(0xff3022,glow(4.1),[.911+.52*n,.013,.101],.064,.021);
  }
  m.case(tin,worn,[-.372,0,.014],[.891,.659,.282],.103);
  m.disc(blackIron,metal,[0,0,0],.232,.44);
  m.bolt([0,0,.231],.11);
}
const yardLight={...night,weather:.697,seed:351325,sun:[-.57,.057,-1],
  horizon:[.639,.238,.083],power:[1.9,.715,.241],sky:[.006,.035,.074],
  air:[.141,.103,.116],fill:[.071,.145,.211],fog:.023,sunSize:.028,dust:.13};
function yard(s){
  s.at(weighStation,transform([0,0,-1.411]));
  flag(s,'lon_star',[5.345,7.493,-1.411],{width:3.404,height:3.137,seed:67,yaw:.362});
  for(let x of [-2.546,2.546])s.lamp(lampAt([x,7.596,.072],[.457,.137,.012],5.31,.214,1));
  for(let i of sides)s.lamp(lampAt([i*5.318,3.406,-.763],[2.982,.287,.067],4.75,.192,1,.031));
}
function drive(s,x,z,type,time,go,force,pan=0){
  const sparking=({t})=>{
    const a=t-time;
    return smooth(a*47)*(1-.861*smooth((a-.201)*37)+.716*smooth((a-.273)*29)+.127*sin(31*t)*Math.exp(-a*.852));
  };
  const distance=({t})=>force*Math.max(0,t-go)**2;
  const axle=f=>transform([x,.0034*sin(f.t*31)*sparking(f),z+distance(f)],[0,pan,0]);
  const rig=hauler(s,axle,{type,lamps:sparking,phase:x,ignition:true,distance,haze:f=>sparking(f)*.58});
  for(let i of sides){
    s.lamp(f=>lampAt(rig.place([i*.966,1.168,6.418],f),[3.644,2.02,.744].map(k=>k*sparking(f)),5.61,.386,0,.012));
    s.smoke(f=>plume(rig.place([i*1.19,4.101,-1.99],f),[.481,.574,1.621],[.081,.074,.064],
      .761*smooth((f.t-time)*4.368),i*36+x));
  }
}
export async function awaken(s){
  const rise=road(s,{seed:3821,range:68,center:-32,trees:17,plateau:.58,
    exclude:(x,z)=>Math.abs(x)<18&&z>-13&&z<16},{x:9.74,start:17});
  s.light=yardLight;
  yard(s);
  mill(s,[-18.942,rise(-18.942,-26),-26],1.69,-.27);
  s.at(gateArm,({t})=>transform([-5.341,1.334,1.41],[0,0,1.474*smooth((t-.136)*.52)]));
  s.at(m=>m.box(tin,metal,[-5.341,.661,1.38],[.377,1.328,.391]));
  lowWind(s,6,[.216,.157,.102],.317);
  drive(s,-2.104,-5.254,0,.252,1.531,.695);
  drive(s,2.037,-5.817,1,1.704,2.973,.591);
  s.lamp(lampAt([-1.621,6.146,4.806],[3.253,4.971,7.219],12,.872,0));
  s.shot=({t,u})=>({eye:[-4.863+7.177*smooth(u*.864),1.594-.636*u,11.287+4.698*u],
    aim:[-.663+1.011*u,3.691-1.742*smooth((u-.223)*1.329),-1.729+6.134*u*u],angle:81.613-23.437*smooth((u-.061)*1.091),
    aperture:.044,roll:.021-.035*u,grit:.012,bloom:.322,flare:.513,crush:1.161,exposure:1.346});
}
export async function ask(s){
  const rise=road(s,{seed:3821,range:97,center:0,trees:16,plateau:.58,
    exclude:(x,z)=>Math.abs(x)<18&&z>-13&&z<16},{x:9.74,start:46});
  s.light={...yardLight,fog:.0152,horizon:[.847,.311,.095],air:[.348,.203,.137],sun:[.37,.072,-1],
    power:[3.186,1.027,.357],fill:[.14,.168,.221],weather:.672};
  yard(s);
  s.at(gateArm,transform([-5.341,1.334,1.41],[0,0,1.474]));
  mill(s,[-18.942,rise(-18.942,-26),-26],1.69,-.27);
  rubble(s,1,10);
  lowWind(s,9,[.411,.277,.131],.317);
  hauler(s,({t})=>transform([-2.104+.071*t,0,3.318+4.893*t+.654*t*t]),{type:0,speed:7.09,distance:({t})=>4.893*t+.654*t*t,lamps:1.31,dust:1.42,trail:4,haze:.61});
  hauler(s,({t})=>transform([2.037-.039*t,0,-3.34+2.431*t+.909*t*t]),{type:1,speed:6.07,distance:({t})=>2.431*t+.909*t*t,lamps:1.006,dust:1.64,trail:4,haze:.552});
  s.shot=({t,u})=>{
    const pass=smooth((u-.728)*3.72),q=.007*pass*sin(47*t);
    return {eye:[-4.526+.352*u-.091*pass,.694-.263*u+q,31.226+.521*u],aim:[-.571-1.654*u,1.766-.612*u,3.632+23.39*u],
      angle:34.728+30.514*smooth(u)+19.78*pass,roll:.017-.058*pass+q,aperture:.024,
      exposure:.973+.699*pass,flare:.479+.269*pass,bloom:.36,grit:.015,crush:1.116};
  };
}
