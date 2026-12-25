import {PI,TAU,sin,cos,abs,dim,prop,random,smooth,mix,transform,stack,surface,
  sides,cloth,worn,bright,paint,metal,copper,rubber,brass,chrome,steel,ivory,glow,blackIron,
  lampAt,plume} from './soundstage.mjs';
import {night,wires} from './prairie.mjs';
import {cast} from './cast.mjs';
import {frame,screw,fasten,selector,lattice} from './bench.mjs';
import {flag} from './colors.mjs';
import {smokeStacks} from './town.mjs';

const coal=0x25292b,green=0x324838,alloy=0x494f49,iron=0x483a31,red=0x9a2010,warning=0xff4c16;
const zero=[0,0,0],upright=[PI/2,0,0];
const sodium=(k=1)=>[k,.222*k,.033*k];
const optical=(k=1)=>[k,.031*k,.007*k];
const blue=(k=1)=>[.119*k,.516*k,k];
function flareStack(m,h=22){
  m.tube(iron,metal,[0,0,0],[0,h,0],.61,.34);
  m.tube(blackIron,metal,[0,h-.35,0],[0,h+.36,0],.46);
  for(let j=0;j<h;j+=3.11){
    m.tube(alloy,metal,[0,j,0],[0,j+.28,0],.718-.011*j);
    for(let i of sides){
      m.tube(iron,worn,[i*1.446,j,0],[i*1.446,j+3.11,0],.104);
      m.tube(steel,worn,[i*1.446,j,0],[-i*1.446,j+3.11,0],.066);
    }
    m.box(iron,metal,[0,j,.011],[3.17,.206,1.29]);
  }
  m.disc(warning,glow(12),[0,h+.36,0],.403,.086,upright);
}
function refinery(m){
  m.tube(0x655244,worn,[0,0,0],[0,11.03,0],3.22,3.22,32);
  m.tube(iron,metal,[0,11,0],[0,12.181,0],3.488,1.471);
  for(let j=0;j<=4;j++)m.ring(blackIron,metal,[0,.55+2.491*j,0],3.22,.129,upright);
  for(let i=0;i<11;i++){
    const a=TAU*i/11,x=3.77*sin(a),z=3.77*cos(a);
    m.tube(iron,worn,[x,0,z],[x,11.71,z],.105);
    if(i%3===0)m.curve(alloy,worn,[[x,0,z],[x,11.74,z],[x*.97,12.31,z*.97],[x*.8,12.46,z*.8],[0,12.478,0]],.212);
  }
  m.ring(alloy,worn,[0,11,0],3.809,.53,upright);
  for(let j=0;j<=2;j++)m.ring(steel,metal,[0,11.37+j*.36,0],3.76,.061,upright);
  m.box(iron,metal,[0,12.24,0],[2.731,1,1.019]);
  m.round(warning,glow(5.2),[0,12.856,0],[.212,.22,.211]);
}
function gate(m){
  for(let i of sides){
    const x=9.1*i;
    m.like(surface.rock,()=>{
      m.box(0x685442,cloth,[x,4.699,0],[3.408,9.41,3.772]);
      m.box(alloy,worn,[x,8.433,0],[4.27,.674,5.35]);
      m.box(0x796757,cloth,[22.73*i,3.374,-.417],[24,6.783,1.231]);
    });
    for(let j=0;j<10;j++)m.box(blackIron,metal,[x,2+j*.562,1.961],[1.324,.16,.17]);
    for(let j=0;j<24;j++){
      const p=i*(11.11+1.084*j);
      m.box(iron,metal,[p,3.23,.231],[.164,6.51,.194]);
      m.tube(iron,worn,[p,6.514,.13],[p,7.656,.49],.036);
      m.ring(blackIron,metal,[p,7.222,.286],.638,.018,[0,PI/2-.28,0]);
    }
    m.box(coal,metal,[x,9.523,0],[3.814,1.932,4.41]);
    m.box(iron,metal,[x,10.553,0],[4.581,.362,4.971]);
    m.box(0xff972d,glow(3.22),[x,9.841,2.214],[3.116,.364,.041]);
    for(let j=-3;j<=3;j++)m.box(blackIron,metal,[x+j*.462,9.841,2.251],[.084,.634,.107]);
    m.disc(blackIron,worn,[x,10.83,0],.34,.52,upright);
    m.round(0xff2108,glow(11.2),[x,11.2,0],[.24,.36,.24]);
    m.box(steel,worn,[i*4.65,6.787,.87],[9.039,.484,1.27]);
    m.tube(iron,metal,[x,4.617,.88],[i*5.748,6.646,.88],.231);
  }
  // Steel truss and an exposed pipe bridge silhouetted in flare light.
  for(let i=0;i<9;i++){
    const a=-8.7+1.941*i;
    m.tube(blackIron,metal,[a,6.82,1.31],[a+1.924,8.732,1.31],.089);
    m.tube(alloy,metal,[a,8.732,1.317],[a+1.924,6.82,1.317],.067);
    m.tube(steel,metal,[a,6.732,1.334],[a,9.34,1.334],.054);
  }
  for(let i=0;i<6;i++){
    m.tube(iron,metal,[-8.81,7.333+i*.46,.61],[8.81,7.333+i*.46,.61],i%3?.08:.228);
  }
  for(let i=-1;i<=1;i++){
    const x=i*4.612;
    m.curve(iron,metal,[[x,9.813,1.46],[x,10.512,1.674],[x,10.495,3.451],[x,10.291,3.6]],.087);
    m.tube(blackIron,metal,[x,10.353,3.61],[x,10.026,3.61],.253,.494);
    m.disc(0xffc865,glow(6),[x,10.016,3.61],.387,.042,upright);
  }
}
function march(s,sets,figures,size,beat){
  // Patrols share the same walk rig. Offset the gaits of alternate ranks.
  for(const item of sets){
    const [index,local]=item;
    for(let [x,z] of figures){
      const world=({t})=>transform([x+.038*sin(t*3.49+beat),0,z+1.21*t],[0,-.017,0],size);
      s.at([...s.models.keys()][index],stack(world,local));
    }
  }
}
async function battalion(s){
  const r=random(81);
  for(let j=0;j<3;j++){
    const start=s.instances.length;
    await cast(s,'shale',transform(),{second:j%2,full:false,pose:({t})=>[t+j*.352,1]});
    const figures=[];
    for(let n=-4;n<=4;n++)for(let i=0;i<7;i++){
      if((i+13+n)%3!==j)continue;
      figures.push([1.592*n+.19*r(),3.678-i*2.124+.138*r()]);
    }
    march(s,s.instances.splice(start),figures,1.153+j*.032,j);
  }
}
export async function stockton(s){
  s.light={...night,power:[.51,.892,1.312],sun:[-.59,.257,-1],sky:[.007,.019,.022],
    horizon:[.54,.152,.044],air:[.215,.057,.023],fog:.018,seed:29146,weather:.764,dust:.134};
  s.at(m=>{
    m.like(surface.road,()=>m.box(0x6d6555,cloth,[0,-.192,0],[150,.367,122]));
    for(let i of sides){
      for(let l of [0,1])m.box(alloy,metal,[i*(7.89+l*1.61),.01,0],[.154,.134,89]);
      for(let j=-32;j<28;j++)m.box(iron,worn,[i*8.685,.026,j*1.18],[2.371,.109,.334]);
    }
    gate(m);
  });
  const tank=prop(refinery);
  const stack=prop(m=>flareStack(m,18.33));
  const r=random(90);
  for(let i=0;i<10;i++){
    s.add(tank,[-50+10.811*i+(i<5?-5:6),0,-15.32-r()*11.55],[0,i,0],.66+r());
  }
  for(let [x,z,k] of [[-17.31,-4.61,1.19],[10.03,-24.36,1.415],[22.421,-8.711,.88],
    [12.1,-7.21,.78],[-9.561,-30.817,1.553],[-32.617,-4.232,.681],[31.867,-11.079,1.172]]){
    const y=k*18.713;
    s.add(stack,[x,0,z],[0,r(),0],k);
    for(let i=0;i<5;i++){
      const v=i/4,p=53*r();
      s.smoke(({t})=>plume([x+v*(1.843+.793*sin(p+t*4.8)),y+v*4.52+.42*sin(t*4.6+p),z],
        [1.055-.26*v,1.183+v,.996],[1,.228+.46*(1-v),.051],.961-.471*v,p,8.421-7.017*v));
    }
  }
  smokeStacks(s,733,4,{z:-34,height:31,width:60,y:18,gust:2.94,c:[.022,.018,.015]});
  await battalion(s);
  for(let i of sides){
    flag(s,'shale',[i*12.034,5.94,.914],{width:5.33,height:6.446,yaw:i===1?0:PI,seed:6+i});
    s.lamp(lampAt([i*10.76,4.093,6.2],sodium(51),15,.35,0,.043));
    s.lamp(lampAt([i*9.1,11.35,.27],optical(14),4.6,.37,0,.034));
    s.lamp(lampAt([i*4.613,10.14,3.656],sodium(16),5,.23,1));
  }
  s.lamp(lampAt([0,9.996,3.753],sodium(17),5.89,.33,1));
  s.lamp(lampAt([0,6.61,-4.853],sodium(226),17,.991,1,.07));
  s.lamp(lampAt([-4.027,3.186,11.463],blue(14),12,.6,1));
  s.shot=({u,t})=>({eye:[-7.31+4.818*u,1.186+1.864*u,23.13-3.447*u],aim:[.13,6.13-1.56*u,.246],
    angle:79.461-3.24*u,roll:-.022+.01*u,aperture:.029,flare:.474,bloom:.352,exposure:1.837,crush:1.134,grit:.017});
}

const cabinet=0x283b32,bezel=0x333937,gilt=0xb18d57;
const darkRoom={
  ...night,sun:[-.03,.92,-.341],power:[.038,.078,.047],fill:[.028,.054,.059],
  bounce:[.021,.013,.012],fog:.116,air:[.041,.043,.032],stars:0,weather:0,dust:.041
};
function logic(m){
  const r=random(99);
  m.case(coal,worn,[0,0,-.098],[.681,1.667,.197],.033);
  for(let i of sides){
    m.case(green,worn,[i*.332,0,.01],[.042,1.681,.093],.011);
    for(let j=-8;j<=8;j++)screw(m,i*.331,j*.092,.051,.008);
  }
  for(let j=-5;j<=5;j++){
    const y=j*.145;
    m.case(j%3?alloy:cabinet,metal,[0,y,0],[.611,.14,.04],.007);
    fasten(m,[0,y,.021],.283,.051,.0057);
    m.case(blackIron,rubber,[0,y,.02],[.518,.105,.012],.007);
    for(let i=-7;i<=7;i++){
      const x=i*.032;
      m.box(coal,worn,[x,y,.039],[.029,.055,.023]);
      m.box(r()>.57?0xff6213:0xdff374,r()>.61?glow(3+r()*4):rubber,[x,y+.008,.05],[.017,.012,.004]);
      m.box(r()>.326?steel:red,metal,[x,y-.011,.057],[.013,.009,.012],[r()-.4,0,0]);
    }
  }
}
function spine(m,n=13){
  const rng=random(333);
  m.case(0x363e30,worn,[0,0,-.242],[.952,1.653,.484],.068);
  frame(m,[0,0,.004],.913,1.624,.11,.049,alloy,metal);
  m.case(blackIron,rubber,[0,0,-.034],[.837,1.553,.106],.036);
  for(let j of sides){
    const x=j*.388;
    m.box(iron,worn,[x,0,.043],[.054,1.56,.04]);
    for(let k=-7;k<=7;k++)screw(m,x,.102*k,.066,.013);
    for(let k=-n;k<=n;k++){
      let y=k*.054;
      let color=k%5?iron:red;
      m.case(color,metal,[j*.27,y,.022],[.174,.036,.101],.012);
      m.tube(steel,worn,[j*.213,y,.073],[j*.34,y,.073],.011);
      for(let i=0;i<4;i++)m.box(gilt,rng()>.61?glow(7.1):metal,[j*(.216+.0284*i),y,.085],[.009,.017,.007]);
    }
    for(let k=0;k<7;k++){
      const g=k*.033;
      for(let b of sides){
        const y=.41+g;
        const color=[blackIron,red,green,0x815a28,blackIron,0x423433,blackIron][k];
        m.disc(gilt,metal,[j*.413,b*y,.032],.028,.063);
        m.curve(color,rubber,[[j*.413,b*y,.036],[j*(.55+g),b*(y-.083),.181],[j*(.58+g),b*(y-.236),.19],
          [j*(.441+g),b*(y-.306),.179],[j*.254,b*(.156-g*.39),.159]],.015);
      }
    }
    m.tube(coal,worn,[.402*j,-.248,.186],[j*.402,.284,.186],.029);
    for(let i=0;i<29;i++)m.disc(i%9?blackIron:brass,metal,[.402*j,-.225+.017*i,.186],.033,.0076,upright);
    for(let x of [-.286,.286]){
      m.disc(steel,metal,[x,j*.303,.077],.064,.04);
      m.disc(iron,worn,[x,j*.303,.103],.057,.031);
      m.ring(blackIron,rubber,[x,j*.303,.124],.044,.007);
      m.disc(0xffba5a,glow(3.6),[x,j*.303,.11],.039,.022);
      m.box(iron,metal,[x,j*.303-.012,.124],[.007,.055,.007],[0,0,j*.26]);
    }
  }
  m.case(blackIron,rubber,[0,0,.032],[.45,1.357,.182],.066);
  m.box(0x201e17,worn,[0,.403,.111],[.466,.142,.057]);
  for(let i=-6;i<=6;i++){
    m.box(coal,worn,[i*.033,.404,.145],[.022,.118,.022]);
    m.disc(0xff711a,i%3?glow(2.371):metal,[i*.033,.381,.157],.008,.006);
  }
  frame(m,[0,.403,.142],.464,.137,.013,.009,steel);
  m.case(bezel,worn,[0,-.402,.092],[.451,.199,.134],.029);
  m.at([0,-.43,.161],zero,()=>lattice(m,.31,.077,.012));
  for(let i=-3;i<=3;i++)m.disc(blackIron,metal,[.039*i,-.359,.157],.016,.021);
  m.disc(coal,metal,[0,0,.101],.334,.061);
  m.disc(gilt,bright,[0,0,.14],.305,.061);
  m.ring(blackIron,metal,[0,0,.181],.301,.029);
  m.disc(iron,metal,[0,0,.203],.277,.066);
  m.sign('rotor',[0,0,.241],.434,.434,zero,0xffffff,glow(.84));
  m.ring(blackIron,rubber,[0,0,.247],.221,.016);
  m.ring(chrome,bright,[0,0,.257],.174,.011);
  for(let i=0;i<18;i++){
    const a=i*TAU/18,x=sin(a)*.256,y=cos(a)*.256;
    m.at([x,y,.236],[0,0,-a],()=>{
      m.case(gilt,worn,[0,0,0],[.011,.049,.025],.005);
      m.bolt([0,0,.021],.013,blackIron);
    });
  }
  for(let j of sides){
    m.box(cabinet,metal,[0,j*.566,.111],[.349,.097,.056]);
    m.box(blackIron,rubber,[0,j*.566,.141],[.314,.081,.028]);
    m.at([0,j*.566,.156],zero,()=>lattice(m,.301,.077,.014));
  }
}
function pupil(m){
  m.disc(blackIron,metal,[0,0,.239],.161,.039);
  for(let k=0;k<16;k++){
    const a=k*TAU/16;
    m.case(iron,bright,[.13*cos(a),.13*sin(a),.256],[.046,.05,.022],.007,[0,0,a+.54]);
    m.bolt([.137*cos(a),.137*sin(a),.271],.006,gilt);
  }
  m.ring(0x99220b,metal,[0,0,.277],.108,.007);
  m.disc(0x400d04,metal,[0,0,.271],.102,.029);
  m.ring(0xff4c13,glow(2.747),[0,0,.289],.092,.004);
  m.round(0x610b07,bright,[0,0,.278],[.086,.086,.042]);
  m.ring(0xff3006,glow(3.3),[0,0,.317],.054,.003);
  m.round(0xff3505,glow(11.17),[0,0,.318],[.038,.038,.016]);
  m.round(0xffebb3,glow(19),[-.012,.011,.327],[.011,.012,.007]);
}
export function machine(s){
  s.light=darkRoom;
  const panel=prop(logic);
  for(let j of sides){
    s.add(panel,[j*.814,0,-.249],[0,-j*.168,0]);
    s.add(panel,[j*1.448,0,-.426],[0,-j*.133,0]);
    s.lamp(lampAt([j*.47,.735,.362],j===1?optical(.434):blue(.487),1.16,.065,1));
    s.lamp(lampAt([j*.56,-.231,.529],j===1?sodium(.25):[.048,.309,.19],1.28,.065,1));
  }
  s.at(spine);
  s.at(pupil,({t,u})=>transform(zero,[0,0,-.319*u-.241*smooth((t-.42)*6)-.326*smooth((t-1.651)*4)]));
  for(let i=-3;i<=3;i++){
    const at=(i+3)*.241+.12;
    s.at(m=>m.disc(i<1?0xc7ff82:0xff6112,glow(5.727),[.039*i,-.359,.173],.011,.011),
      ({t})=>transform([0,0,t>at?0:-.04]));
  }
  s.lamp(({t})=>lampAt([0,0,.388],optical(.193+.329*smooth((t-.839)*3.3)),.788,.07,0,.074));
  s.lamp(lampAt([-.18,.1,1.13],[.2,.226,.239],2,.134,1));
  s.shot=({t,u})=>{
    const move=smooth(.058+u*.919);
    return {eye:[-.116+.504*move,.078+.131*move,1.213+1.463*move],aim:[.005+.033*move,.011+.025*move,.298],
      angle:32.11+14.14*move,roll:-.035+.042*move,exposure:1.33,aperture:.034-.014*u,
      focus:.903+1.554*move,bloom:.39,flare:.324,crush:1.047,grit:.014};
  };
}

const tubeWidth=.657,tubeHeight=.39;
function glass(u,v,layer=0){
  const x=(u-.5)*tubeWidth,y=(.5-v)*tubeHeight;
  return [x,y,.011+.029*(1-(x/.34)**2)+.018*(1-(y/.198)**2)+layer];
}
function raster(m,name,start,end,depth,gloss,left=0,right=1){
  m.texture(name,()=>m.like(surface.display,()=>{
    const cursor=m.wrap.length;
    m.grid(0xffffff,gloss,Math.max(5,Math.ceil(62*(right-left))),Math.ceil((end-start)*40),
      (u,v)=>glass(mix(left,right,u),mix(start,end,v),depth));
    for(let k=cursor;k<m.wrap.length;k+=5){
      // Maintain the same phosphor pitch on the sliding blanking layers.
      m.wrap[k]=mix(left,right,m.wrap[k]);
      m.wrap[k+1]=1-end+(end-start)*m.wrap[k+1];
    }
  }));
}
function terminal(m){
  m.case(0x394537,metal,[0,0,-.208],[1.094,.667,.407],.06);
  m.case(blackIron,rubber,[0,0,-.071],[.826,.548,.156],.062);
  m.case(0x655f4c,worn,[0,0,-.036],[.761,.494,.096],.045);
  m.case(0x111817,rubber,[0,0,-.014],[.701,.438,.066],.032);
  frame(m,[0,0,.032],.664,.398,.053,.054,coal,rubber);
  frame(m,[0,0,.021],.718,.449,.026,.021,alloy,metal);
  fasten(m,[0,0,.014],.39,.248,.011);
  for(let i of sides){
    m.box(coal,metal,[i*.451,0,0],[.091,.495,.023]);
    for(let j=-10;j<=10;j++){
      m.box(green,metal,[i*.45,j*.022,.013],[.076,.018,.012]);
      m.box((j+i)%4===3?0xff9338:0x675b37,j>6?glow(2):metal,[i*.451,j*.022,.017],[.059,.004,.009]);
    }
    m.at([i*.348,-.278,.006],zero,()=>selector(m,.029));
    m.at([i*.218,-.278,.006],zero,()=>selector(m,.031));
    m.box(0x150905,metal,[i*.286,.273,.011],[.094,.019,.02]);
    m.box(0xf04f1a,glow(4),[i*.286,.273,.023],[.079,.008,.007]);
  }
  m.box(iron,metal,[0,.273,.011],[.263,.048,.017]);
  for(let i=-4;i<=4;i++)m.box(0xffcf63,glow(2),[i*.026,.273,.018],[.019,.023,.01]);
  raster(m,'mandate',0,1,0,glow(1.931));
}
const cells=[
  [0,1,2,3,4,5,6,8,9,10,11,12,13],
  [0,1,3,4,5,6,7,9,10,11],
  [0,1,2,3,4,5,6,7,8,9,10,11,12,12],
  [0,1,2,3,4,5,6]
];
function line(s,index,at,width){
  const keys=cells[index],count=keys.length-1,glyphs=keys[count];
  const y=[217,341,467,595,748],left=.073;
  // Remove each character's curved mask at its keystroke. A single sliding
  // mesh would cut through the glass when viewed from an angle.
  const typed=f=>{
    const taps=Math.min(count,Math.max(0,1+Math.floor((f.t+1250/24-at)/.047)));
    return keys[taps];
  };
  for(let j=0;j<glyphs;j++){
    const x=left+j*width;
    s.at(m=>raster(m,'idle',y[index]/832,y[index+1]/832,.00051,glow(1.931),x-.001,x+width+.001),
      f=>transform([0,0,typed(f)>j?-.15:0]));
  }
  const cursor=prop(m=>m.box(index===3?0xffb758:0x81f697,glow(3.4),zero,[.024,.006,.001]));
  s.at(cursor,f=>{
    const elapsed=f.t+1250/24-at;
    if(elapsed<-.14||elapsed>(index===3?.647:.66)||((elapsed>.34||elapsed<0)&&sin(elapsed*16)>.47))
      return transform([0,0,-1]);
    const p=glass(left+typed(f)*width+.026,(y[index+1]-18)/832,.0027);
    return transform(p,[-(p[1]*.821),p[0]*.528,0]);
  });
}
export function terms(s){
  s.light={...darkRoom,fog:.039,dust:.021};
  s.at(terminal);
  s.at(m=>m.box(0x11100e,rubber,[0,0,-.533],[4,2,.072]));
  line(s,0,52.21,.0519);
  line(s,1,53.096,.0519);
  line(s,2,53.989,.0519);
  line(s,3,54.813,.0579);
  s.lamp(lampAt([-.69,.368,.28],sodium(.33),1,.24,1));
  s.lamp(lampAt([.56,-.17,.225],[.028,.176,.091],.844,.13,1));
  s.lamp(lampAt([-.663,-.364,.425],blue(.153),1.6,.081,1));
  s.shot=({u,t})=>{
    const d=smooth(u),hit=smooth((t-3.216)*9),w=Math.exp(-14*abs(t-3.39));
    return {eye:[-.216+.259*d,.064-.104*d,.998-.182*d-.068*hit],
      aim:[.004-.041*d-.017*hit,.007-.045*d-.009*hit,.042],
      angle:60.5-7.211*u-.484*hit,roll:-.061+.083*d+w*.011*sin(t*49),
      aperture:.008,exposure:1.192+.176*w,crush:1.169,grit:.013,flare:.131,bloom:.467};
  };
}
