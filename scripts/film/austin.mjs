import {T,PI,TAU,sides,cos,sin,dim,prop,random,smooth,transform,stack,surface,
  cloth,worn,bright,metal,rubber,brass,steel,ivory,copper,glow,blackIron,
  lampAt,plume} from './soundstage.mjs';
import {evening,night} from './prairie.mjs';
import {stoneWall,column,barred,watchLamps,chalk,ash,clay,slab} from './stone.mjs';
import {cast} from './cast.mjs';
import {flag} from './colors.mjs';
import {frame,fasten} from './bench.mjs';

const iron=0x323635,teal=0x194043,granite=0xb6806a,blue=0x14323b,wood=0x5a2d18;
const zero=[0,0,0];

function lectern(m){
  m.like(surface.wood,()=>{
    m.case(0x603827,worn,[0,.512,0],[.805,.984,.446],.023);
    m.case(0x3b2116,cloth,[0,.108,0],[1.013,.213,.721],.037);
    for(let s of sides)m.box(wood,metal,[s*.371,.533,.23],[.077,.836,.076]);
    m.case(0x704524,worn,[0,1.028,0],[.926,.131,.611],.029,[-.108,0,0]);
    m.case(0x593018,cloth,[0,.934,0],[.862,.069,.554],.016);
  });
  m.box(blackIron,metal,[0,.657,.242],[.932,.459,.057]);
  m.sign('mayor',[0,.658,.272],.914,.43);
  fasten(m,[0,.657,.277],.441,.201,.011);
  frame(m,[0,.657,.275],.918,.443,.013,.008,brass);
  for(let s of sides){
    m.disc(blackIron,metal,[s*.314,1.117,.067],.066,.031,[PI/2,0,0]);
    m.curve(steel,metal,[[s*.314,1.103,.067],[s*.292,1.227,.069],[s*.201,1.378,.06],
      [s*.143,1.48,.06],[s*.143,1.556,.064]],.012);
    m.at([s*.146,1.547,.055],[-.117,-s*.19,.011],()=>{
      m.case(steel,metal,[0,0,0],[.096,.131,.08],.039);
      m.case(blackIron,rubber,[0,0,.018],[.076,.115,.062],.023);
      for(let i=-3;i<=3;i++)m.case(0x867f73,bright,[0,i*.013,.051],[.076,.006,.016],.003);
      m.box(0x746450,metal,[0,0,.056],[.012,.113,.016]);
      m.curve(blackIron,rubber,[[0,-.036,-.019],[-s*.023,-.173,-.036],[s*.038,-.313,-.082],[s*.165,-.446,-.079]],.006);
    });
  }
}
function court(m){
  stoneWall(m,23,12,.47,462,granite);
  for(let i=-2;i<=2;i++)barred(m,i*3.01,.63,.138,1.42,4.173);
  for(let j of sides)for(let i=0;i<3;i++){
    const x=j*(2.63+i*2.612);
    column(m,x,.02,1.29,.449,6.25,0xc0927a);
  }
  for(let [w,h,y] of [[18,.56,6.374],[20,.29,6.823],[18.66,.18,7.13]])
    m.box(0x9d6a51,worn,[0,y,1.03],[w,h,2.198]);
  m.at([0,7.239,1.263],zero,()=>slab(m,[[-10,0],[0,3.141],[10,0]],granite,.779));
  m.sign('unity',[0,4.071,1.833],6.759,1.45);
  for(let k of [-1,1])m.tube(steel,worn,[-3.417,4.069+k*.741,1.81],[3.417,4.069+k*.741,1.81],.047);
  for(let x of [-3.27,-1.65,1.65,3.27])m.tube(blackIron,metal,[x,4.818,1.81],[x,6.33,1.77],.016);
}
export function horn(m){
  m.tube(blackIron,worn,[0,-.276,-.294],[0,.355,-.294],.046);
  m.disc(ash,metal,[0,0,-.198],.136,.196);
  m.tube(0x636557,metal,[0,0,-.167],[0,0,.16],.106,.327,26);
  m.disc(0x1a1917,rubber,[0,0,.167],.322,.016);
  m.ring(steel,bright,[0,0,.171],.332,.013);
  for(let j=0;j<14;j++)m.ring(0x484336,worn,[0,0,.179],.305-j*.017,.005);
  m.disc(0x998b72,worn,[0,0,.216],.079,.091);
  m.disc(ash,metal,[0,0,.264],.066,.021);
}
function bulbs(s){
  const line=prop(m=>{
    const points=[];
    for(let i=-15;i<=15;i++){
      const x=i*.437,y=.026*x*x;
      points.push([x,y,0]);
      m.box(ash,metal,[x,y-.027,0],[.062,.089,.068]);
      m.round(0xffbb57,i%7?glow(7.3):rubber,[x,y-.113,0],[.048,.074,.048],zero,10);
    }
    m.curve(blackIron,rubber,points,.012,48);
  });
  s.add(line,[0,3.173,-2.092],[.013,-.022,.027]);
  s.add(line,[0,4.554,-3.056],[0,.131,-.117]);
}
export async function capitol(s){
  s.light={...evening,sun:[-.774,.445,.122],sky:[.016,.044,.056],fill:[.093,.151,.196],power:[2.71,1.57,.493],
    horizon:[.572,.206,.088],air:[.237,.197,.149],bounce:[.105,.061,.039],
    fog:.0171,weather:.787,seed:772,dust:.335};
  s.at(court,transform([0,-.038,-5.811]));
  s.at(lectern);
  s.at(m=>{
    m.box(ash,cloth,[0,-.134,0],[24,.236,11.952]);
    for(let i=0;i<6;i++)m.box(0x987763,worn,[0,-.104-i*.159,1.67+.34*i],[14,.207,.354]);
    for(let j of sides){
      const x=j*4.991;
      m.tube(iron,metal,[x,0,-1.75],[x,4,-1.75],.061);
      for(let k of [0,1,2]){
        m.at([x,2.31+k*.687,-1.451],[.13,j*(.23-.34*k),0],()=>horn(m));
      }
      m.box(wood,worn,[j*2.37,1.21,-2.012],[.932,1.449,.065]);
      m.sign('keats',[j*2.37,1.216,-1.97],.923,1.363);
      // Unify the side railings with the lower edge of the election signs.
      for(let i=0;i<10;i++){
        m.tube(iron,worn,[j*(1.391+i*.364),0,-2.031],[j*(1.391+i*.364),.842,-2.031],.036);
      }
      m.tube(brass,worn,[j*1.328,.841,-2.031],[j*4.78,.841,-2.031],.051);
    }
  });
  bulbs(s);
  await cast(s,'austin',transform([-.028,.003,-.476],[0,.126,0]),{
    size:1.173,unarmed:true,
    beat:(a,{t,u})=>{
      const q=smooth((u-.113)*1.872);
      a.getObjectByName('Neck').rotation.set(.183-.221*q+.034*sin(3*t),-.332+.597*q-.27*smooth((u-.77)*4.31),-.032);
      a.getObjectByName('Chest').rotation.y=.071-.226*q;
      const arm=a.getObjectByName('Shoulder.R');
      arm.rotation.x=-.103-.249*smooth((u-.39)*2.31);
      arm.rotation.z=-.2-.14*q;
    }
  });
  await cast(s,'austin',transform([-2.493,-.009,-.478],[0,.343,0]),{second:1,full:false,size:1.168});
  await cast(s,'lon_star',transform([2.311,.003,-.704],[0,-.221,0]),{second:1,full:false,unarmed:true});
  flag(s,'austin',[-3.667,0,-2.982],{width:2.219,height:3.041,yaw:-.047,speed:.683,power:.55});
  for(let j of sides){
    watchLamps(s,[j*3.81,4.194,-2.902],-.113*j,[1.61,.836,.227],4.66);
    s.lamp(lampAt([j*1.813,3.431,-1.653],[1.079,.524,.137],4.918,.31,1,.24));
  }
  s.lamp(lampAt([-2.016,2.889,.892],[3.11,1.831,.611],4.59,.542,1,.38));
  s.lamp(lampAt([.956,2.369,.266],[.43,.79,.811],4.3,.443));
  s.lamp(lampAt([.606,2.417,-1.323],[3.08,1.881,.69],3.183,.287,1,.41));
  s.lamp(lampAt([-.47,.437,1.333],[.52,.313,.126],2.367,.21));
  for(let i=0;i<3;i++)s.smoke(({t})=>plume([cos(2*i)*3.09+t*.316,.36+.7*i,-1.74-i*.971],
    [4.706,1.632,1.771],[.617,.391,.215],.179,911+i));
  s.shot=({t,u})=>{
    const move=smooth(u*.83+.022);
    return {eye:[-1.812+2.774*u,.41+.491*u,6.413-2.694*move],
      aim:[.094-.12*u,1.789-.49*u,-.76+.316*u],angle:61.137-7.324*u,
      aperture:.013,focus:7.172-3.16*smooth((u+.04)*.966),roll:.019-.033*u,
      exposure:.817,temperature:-.081,grit:.019,bloom:.34,flare:.471,crush:1.171};
  };
}
export async function crusher(s){
  s.light={...night,sun:[.467,.356,-1],air:[.123,.047,.026],sky:[.071,.021,.028],
    fill:[.087,.103,.174],bounce:[.071,.046,.037],dust:.256,fog:.035,weather:.6,seed:7419};
  s.at(m=>{
    stoneWall(m,13.56,5.58,.181,397,0x7c5144);
    m.box(ash,worn,[0,.74,.131],[13.89,.091,.119]);
    m.tube(0x413128,metal,[1.321,0,.126],[1.321,5.63,.126],.106);
    for(let i=0;i<9;i++)m.tube(steel,worn,[1.321,.372*i,.126],[1.321,.372*i+.048,.126],.122);
    for(let i=-3;i<=2;i++){
      m.at([1.414*i-.084,1.725+.026*sin(i),.12],[0,0,i===0?-.092:.021*cos(6.2*i)],()=>{
        m.box(0xad885b,cloth,[0,0,0],[1.071,1.524,.036]);
        m.sign(i===0?'torn':'keats',[0,0,.019],1.046,1.501);
        for(let j of sides)for(let k of sides)m.bolt([j*.487,k*.712,.021],.023,iron);
      });
    }
  },transform([1.092,0,-1.087],[0,-.14,0]));
  await cast(s,'austin',transform([-.158,0,.211],[0,-.783,0]),{
    second:1,size:1.16,pose:({t})=>[1.097+t,0],
    beat:(a,{u})=>{
      const move=smooth((u-.24)*2.46);
      a.getObjectByName('Chest').rotation.y=.05+.32*move;
      a.getObjectByName('Neck').rotation.set(.191-.14*move,-.111+.74*move,-.043+.051*move);
    }
  });
  s.lamp(lampAt([-.366,2.587,-.697],[3.771,.666,.161],3.26,.251,1,.81));
  s.lamp(lampAt([2.161,1.946,.663],[2.071,.984,.559],3.846,.363));
  s.lamp(lampAt([-1.583,1.742,.793],[.517,.656,1.159],2.916,.383));
  s.lamp(({t})=>lampAt([-.413,1.791,1.241],
    [.84,.137,.078].map(v=>v*(.52+.42*sin(t*4.61))),2.15,.147));
  s.smoke(({t})=>plume([-1.031+.288*t,1.687,-.281],[1.831,.453,.347],[.777,.14,.039],.486,427));
  s.shot=({u})=>{
    const q=smooth((u-.14)*2.216);
    return {eye:[-.623+.746*u,1.587+.085*u,2.863-.746*u],
      aim:[.626-.391*u,1.752+.122*u,-.211+.351*u],angle:54.41-6.164*u,
      focus:4.131-2.389*q,aperture:.021-.009*q,roll:-.073+.087*u,
      exposure:1.079,temperature:-.081,grit:.021,bloom:.361,flare:.41,crush:1.209};
  };
}
