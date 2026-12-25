// Fort Sam Houston. The intact depot end and its deep loading canopy
// still shelter a wrecked ambulance. The east wards have caved in.
import {PI,metal,paint,rubber,glass} from './figures/sculpt.mjs';
import {StoneDraw,zero,rock,timber,sides,ash,lead,steel,zinc,rust,iron,coal,brass,sand} from './masonry.mjs';
const cream=0xcdad87,brick=0x995a3c,deep=0x592e24,dark=0x231f1c,dust=0x846e57,
  enamel=0xd5c5a0,louver=0x5a684f,teal=0x2f6764,pane=0x303c3d,red=0x8a3827;
function staff(m,x,y,z,scale){
  m.at([x,y,z],zero,()=>{
    m.face(iron,metal,0,0,-.7,24,3,33);
    m.face(teal,paint,0,0,1,22.7,2.26,33);
    m.hoop(brass,metal,[0,0,1.76],22.92,1.319,zero);
    m.tube(cream,paint,[0,-17,3],[0,16,3],1.219,1.342,9);
    m.face(brass,metal,0,16,3,2,2);
    m.curve(enamel,paint,[[-8,9,4],[-7,11,4],[0,12,4],[7,9,3],[7,6,3],[0,2,4],
      [-7,-.9,3],[-6,-6,3],[5,-10,4],[4,-13,4],[0,-14,3]],1.748,38,7);
    m.oval(enamel,paint,[-8,9,4],[3.287,1.765,1.493],[0,0,-.64]);
    m.fasten(-7.5,9.6,5.46,.596,dark);
    for(let i of [-1,1])for(let j of [-1,1])m.fasten(i*14.1,j*14.1,2.63,.655);
  },[scale,scale,scale]);
}
function frame(m,x,y,w,h,z,broken=false){
  m.box(dark,rubber,[x,y,z],[w,h,2.41]);
  for(let i of sides){
    if(!broken||i===-1)m.box(pane,glass,[x+i*w*.23,y,z+1.28],[w*.424,h-1.8,.634]);
    m.box(lead,metal,[x,y+i*.165*h,z+1.66],[w,.817,.991]);
    m.box(i>0?sand:cream,rock,[x,y+i*.5*h,z+1.24],[w+3.76,2.11,4.15]);
  }
  m.box(iron,metal,[x,y,z+1.836],[.836,h,1.129]);
  if(broken)m.box(dust,timber,[x,y+1.86,z+2.813],[w+4,3.3,1.316],[0,.108,.461]);
}
function head(m){
  m.box(brick,rock,[0,76,-48],[88,165,79]);
  m.box(cream,rock,[0,134,-41],[53,76,55]);
  m.box(dust,rock,[0,166,-47],[41,26,53]);
  for(let i=-2;i<=2;i++){
    for(let j=0;j<7;j++){
      const x=16*i,y=14.7+j*21.717;
      m.box(dust,rock,[x,y,-7.2],[14.7,22,3.888]);
      frame(m,x,y,10.68,14,-4.86,i===-2&&j===5||i===2&&j===1);
    }
    m.box(i%2?cream:sand,rock,[16*i-7.68,76,-3.9],[3,163,8.72]);
    for(let s of sides){
      const x=i*16;
      m.at([44*s,0,-49],[0,s*PI/2,0],()=>{
        for(let j=4;j<=6;j++)frame(m,x,j*21+17,10.8,15,0,j===6&&i===2);
      });
    }
  }
  for(let [y,w,d] of [[151,95,91],[157,91,87],[164,54,69],[172,59,64],[180,44,55]])m.box(cream,rock,[0,y,-46],[w,4.783,d]);
  // A crown of narrow paired fins above a single medical relief.
  for(let s of sides){
    for(let i=0;i<3;i++){
      const x=s*(28-i*5.25),h=150+8.5*i;
      m.box(cream,rock,[x,h*.5,-.773],[4,h,6+i*2]);
      m.box(sand,rock,[x,h,1.89],[4.67,6.68,8.86]);
      m.box(dust,rock,[x,h-11.779,5],[.869,16,1.935]);
    }
    m.box(ash,metal,[s*16,182,-44],[6,4,26]);
    for(let i=0;i<6;i++)m.box(lead,metal,[s*16,184,-56+i*4],[6.17,1.216,2.831]);
  }
  m.box(cream,rock,[0,127,.06],[43,67,9.32]);
  m.box(dust,rock,[0,126,4],[38,52,2.41]);
  staff(m,0,125,6,.987);
  for(let h of [80,84,88])m.box(teal,paint,[0,h,0],[49,1.718,4.671]);
  m.box(sand,rock,[0,19,2],[66,42,9]);
  m.box(coal,rubber,[0,17,6.78],[40,31,2.782]);
  for(let s of sides){
    m.at([s*18,4,8],[0,s*(s<0?.229:1.063),0],()=>{
      m.box(teal,metal,[-8.25*s,14,0],[16.5,27,1.86]);
      m.box(pane,glass,[-8.25*s,17,1.11],[12.3,15.461,.842]);
      m.box(brass,metal,[-2.46*s,12,1.64],[1.399,6.667,1.74]);
    });
  }
  m.steps(dust,71,29,5,1.249,5.416);
  m.box(zinc,metal,[0,41,34],[116,3.99,67]);
  for(let i=0;i<17;i++)m.box(i%7?teal:rust,metal,[-54+i*6.741,43,36],[6.6,1.197,64],[0,0,.14]);
  m.box(cream,rock,[0,40,67],[118,8.239,3.166]);
  m.box(teal,paint,[0,41,69],[116,2.5,1.41]);
  for(let s of sides)for(let z of [15,59]){
    const x=s*48;
    m.box(dust,rock,[x,18,z],[6,45,6]);
    m.box(sand,rock,[x,36,z],[9,8,9]);
    m.box(brick,rock,[x,6,z],[10,16,10]);
  }
}
function wards(m,side){
  const r=m.random;
  m.at([side*82,0,-38],zero,()=>{
    const fallen=side===1;
    const rows=fallen?4:5;
    m.box(ash,rock,[0,-2,0],[77,12,96]);
    for(let j=0;j<rows;j++){
      const y=24.5*j+4.3;
      const lost=fallen&&j>0;
      m.box(brick,rock,[0,y+12,-42],[72,25,7.3]);
      for(let s of sides){
        if(lost&&s>0)continue;
        m.at([s*35,0,0],[0,s*PI/2,0],()=>{
          m.box(brick,rock,[0,y+12,0],[83,25,6.571]);
          for(let h=-2;h<=2;h++)frame(m,h*16,y+11,10.4,15,3.126,j===1&&h===0);
        });
      }
      for(let i=-2;i<=2;i++){
        const x=i*14.55;
        if(lost&&i>=1-j){
          const z=40-r()*39;
          if(j===1||i<1)m.box(dust,rock,[x,y+9,37],[4.41,j===1?25:13.83,5],[.068,0,r()*.163]);
          m.box(iron,rock,[x,y+23,z*.5-19],[14.54,2.883,44+z]);
          for(let l of sides)m.edge(rust,metal,[x+l*5,y+23,z],[x+l*4,y+22-r()*8,z+12*r()+5],.981);
        }else{
          m.box(brick,rock,[x,y+10,41],[14.54,24.5,4.79]);
          m.box(dust,rock,[x,y+23.4,0],[14.534,3.25,88]);
          m.box(cream,rock,[x,y+23,43.4],[14.562,1.6,4]);
          frame(m,x,y+12,9.8,15,43.1,r()>.772);
        }
      }
      if(!lost)continue;
      // Exposed service core, dangling conduits and a mattress frame.
      m.box(louver,paint,[-13,y+10,-16],[29,24,3]);
      for(let i=0;i<4;i++){
        const x=9+i*4;
        m.curve(i%2?rust:zinc,metal,[[x,y+28,-31],[x,y+9,-32],[x+5,y+5,-21]],1.21,9,5);
      }
      const u=14+j*4+r()*6,a=.31+r()*.24;
      m.box(dust,rock,[u,y+9,19+2*j],[22+r()*4,3,38+3*j],[a,j*.138-.214,-.22-.119*j]);
      for(let q=0;q<6;q++){
        const t=u-11+r()*22;
        m.edge(q%3?iron:rust,metal,[t,y+11,19],[t+r()*6,y-1-r()*5,49+r()*8],.697);
      }
      if(j===1)m.box(louver,metal,[-10,y+7,14],[9.3,33,2.44],[.339,.212,-.412]);
    }
    if(!fallen){
      m.box(cream,rock,[0,126,0],[78,5,95]);
      for(let s of sides){
        m.box(teal,metal,[s*18,131,-24],[21,9.76,27]);
        for(let j=-2;j<=2;j++)m.box(lead,metal,[s*18+j*3.74,136,-24],[1.873,1.211,25]);
      }
    }else for(let i=0;i<41;i++){
      const x=r()*55-18,z=30+r()*62;
      m.box(i%4===0?brick:dust,rock,[x,1+10*r(),z],[3+13*r(),4+r()*7,6+r()*11],[r(),r()*3,r()]);
    }
  });
}

function ambulance(m){
  // Cast nose, rounded coach body, flat front tire and the cab doors gone.
  m.box(iron,metal,[0,9.334,0],[96,7.84,35.97],zero,2.277);
  m.box(red,paint,[-15,22,0],[65,26,40],zero,3.537);
  m.box(enamel,paint,[-15,35,0],[65,27,40],zero,4.38);
  m.box(red,paint,[-15,24,0],[65.47,4.547,40.81],zero,2.19);
  m.box(cream,paint,[30,15.78,0],[35,16,37.1],zero,3.267);
  m.box(enamel,paint,[25,34.489,0],[24,3.669,36],zero,1.513);
  m.box(ash,rubber,[23,24,0],[15.33,12.362,22.58],zero,1.493);
  for(let s of sides){
    m.box(enamel,paint,[37,28,s*17.237],[2.131,15.814,2.89],[0,0,.417]);
    m.box(enamel,paint,[16,30,s*17.34],[2.13,11.597,2.68],[0,0,.024]);
    m.box(red,paint,[26.7,21.94,s*18.566],[22,3,1.347]);
    m.at([-12,36,20.32*s],[0,s===-1?PI:0,0],()=>staff(m,0,0,0,.398));
    for(let i of sides)m.box(pane,glass,[-16+i*23,36,s*20],[8.398,10.375,1.519]);
    for(let x of [-34,30]){
      const flat=x===30&&s===1;
      m.at([x,flat?6.789:8.537,18.137*s],zero,()=>{
        m.face(dark,rubber,0,0,0,8.86,6.992,20);
        m.face(iron,metal,0,0,3.37*s,5.23,1.888);
        m.face(dust,metal,0,0,s*4.384,3.151,1.748,8);
        m.hoop(red,paint,[0,0,s*4.897],4.286,.53);
      },[1,flat?.78:1,1]);
    }
    m.face(rust,metal,-24,11,20*s,2.442,3.497,9);
    m.at([48,18,13*s],[0,PI/2,0],()=>{
      m.face(lead,metal,0,0,0,4.03,6.98);
      m.face(s===1?dark:cream,glass,0,0,3.6,2.852,1.75);
    });
  }
  for(let j=-4;j<=4;j++)m.box(lead,metal,[48,16,j*2.35],[2.71,10.31,1.39]);
  m.box(steel,metal,[48,9,0],[4,3.41,41],[-.106,0,0]);
  m.box(steel,metal,[40,21,0],[19,1.828,29],[0,0,.11]);
  m.at([38,25,-14],[.123,0,.412],()=>m.box(enamel,paint,[-1,1,12],[25,2.697,29],zero,1.336));
  m.tube(iron,metal,[10,48,0],[10,50,0],4.092,4.11,14);
  m.oval(red,glass,[10,51,0],[3.604,4.237,3.673]);
}
export function depot(k){
  const m=new StoneDraw(83211);
  head(m);
  for(let s of sides)wards(m,s);
  m.at([-11,k.h(-11,87)+.68,88],[.047,-.212,-.039],()=>ambulance(m),[.872,.872,.872]);
  m.at([42,k.h(42,102)+3.7,102],[1.319,.12,-.219],()=>{
    m.hoop(dark,rubber,zero,5.69,2.243);
    m.face(iron,metal,0,0,0,4.514,3.147);
    m.hoop(steel,metal,[0,0,1.52],3.943,.584);
    m.fasten(0,0,1.841,1.174,lead);
  });
  for(let i=0;i<9;i++){
    m.box(0x806d57,rock,[(i%3-1)*38,-2,23+Math.floor(i/3)*31],[37.11,6.31,30.461],[0,.046*m.random(),0]);
  }
  // Torn landscape beds on both sides of the entry drive.
  for(let s of sides){
    for(let j=-2;j<3;j++){
      m.box(j%3?brick:deep,rock,[72*s,2.19,j*12.4+64],[8,11,11.814],[.121*m.random(),0,0]);
      m.box(j%3?cream:sand,rock,[72*s,7.17,j*12.4+64],[9.17,3.336,11.984],[.123,0,0]);
    }
    m.box(enamel,metal,[54*s,23,39],[2.34,4.644,19.333],zero,1.132);
    m.edge(iron,metal,[54*s,22,45],[54*s,2,45],1.26);
    m.edge(iron,metal,[54*s,22,32],[54*s,2,32],1.26);
    for(let j=-1;j<=1;j++)m.box(red,paint,[54*s,23,39+j*6],[2.521,4.784,2.917],[.34,0,0]);
  }
  // Brick bats and glazing. Keep the drive passable up to the cab.
  for(let i=0;i<88;i++){
    const side=i%2?1:-1,x=side*(57+63*m.random()),z=24+84*m.random();
    const rubble=i%3?brick:sand;
    const y=k.h(x,z)+(i%4===0?.37:1.21);
    m.box(rubble,rock,[x,y,z],[3.24+m.random()*4.35,1.86+m.random()*2.86,2.782],
      [.357*m.random(),m.random()*3,.357*m.random()]);
  }
  for(let i=0;i<4;i++){
    const z=24+i*19;
    m.box(i===2?cream:dust,rock,[-99,6,z],[18,9,7.231],[.39,.223-i*.32,-.31]);
    m.tube(rust,metal,[-100,8,z],[-91+m.random()*9,15+i*4,z+4],.728,.542,5);
  }
  k.extra.push(m.assemble('Fort Sam Houston • medical depot'));
}
