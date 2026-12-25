// Guild haulers. Cab, payload, suspension, axles and tyre contact patches
// occupy separate frames so the cargo can roll independently of the axles.
import {T,prop,surface,transform,stack,value,sides,rad,PI,TAU,sin,cos,mix,smooth,clamp,random,
  blackIron,steel,rust,brass,chrome,ivory,metal,copper,paint,enamel,worn,bright,rubber,
  cloth,glass,leather,glow,lampAt,plume} from './soundstage.mjs';
import {screw,fasten,lattice,frame} from './bench.mjs';
const rubberBlack=0x272322,tar=0x282221,iron=0x564e43,fuel=0x465a4f,cream=0xddd0a4,
  crimson=0x923315,amber=0xff5707,inox=0xa8a48d,pine=0x244d4a,navy=0x273537;
const pivot=[0,0,0];
const motors=[fuel,crimson,navy,0xc38428,0x7d8573,0x363c3d];
const r=.584,offsets=[2.871,-1.99,-3.294],bank=new Map();
function stock(key,make){
  if(!bank.has(key))bank.set(key,prop(make));
  return bank.get(key);
}
function tyre(m){
  for(const q of [-.106,.106])m.ring(rubberBlack,rubber,[0,0,q],.459,.117,undefined,undefined,52);
  m.disc(0x171617,rubber,[0,0,0],.541,.306,pivot,52);
  for(let j=0;j<48;j++){
    const a=j*TAU/48;
    m.at([r*.954*sin(a),r*.954*cos(a),0],[0,0,-a],()=>{
      for(let s of sides)m.box(j%5?0x302b29:0x392f27,rubber,[0,0,s*.086],[.044,.058,.182],[0,s*.213,0]);
    });
  }
  m.ring(0x483830,rubber,[0,0,.201],.446,.014);
  m.ring(0x171515,rubber,[0,0,.179],.388,.011);
  m.disc(iron,worn,[0,0,.109],.349,.143);
  m.ring(inox,metal,[0,0,.19],.323,.029);
  m.disc(tar,worn,[0,0,.184],.287,.014);
  m.disc(0x88765b,metal,[0,0,.199],.245,.027);
  m.disc(0x64422d,metal,[0,0,.207],.141,.138);
  for(let j=0;j<10;j++){
    const a=TAU*j/10,x=sin(a),y=cos(a);
    m.disc(0x1b1716,rubber,[.226*x,.226*y,.217],.041,.01,pivot,12);
    m.disc(blackIron,metal,[.166*x,.166*y,.217],.024,.036,pivot,6);
    m.disc(chrome,bright,[.166*x,.166*y,.244],.011,.023,pivot,6);
  }
  m.disc(0x99876e,bright,[0,0,.274],.087,.057);
  m.ring(brass,copper,[0,0,.298],.081,.009);
}
function chassis(m){
  m.box(iron,metal,[0,.774,-.15],[1.49,.196,7.84]);
  for(const s of sides){
    m.box(tar,worn,[s*.77,.818,-.119],[.206,.341,7.87]);
    for(const y of [.665,.953])m.box(iron,worn,[s*.786,y,-.079],[.247,.058,7.99]);
    for(const z of offsets){
      m.case(0x39342e,rubber,[s*.84,.856,z],[.251,.23,1.01],.062);
      m.tube(iron,metal,[s*.69,.57,z],[s*.69,1.118,z],.079);
    }
    m.tube(iron,worn,[s*.591,.81,-.54],[s*.591,.59,-2.69],.083);
    m.case(iron,metal,[s*.96,.72,.627],[.49,.394,.819],.047);
    for(let j=0;j<3;j++){
      m.case(tar,worn,[s*(1.187-j*.043),.44+j*.218,1.211],[.35,.073,.982],.026);
      m.box(inox,metal,[s*(1.347-j*.043),.446+j*.218,1.211],[.036,.041,.935]);
    }
    m.disc(0x817967,worn,[s*.94,.853,-.717],.331,1.019,undefined,27);
    for(let j of [-1.082,-.377])m.disc(0x40372f,metal,[s*.94,.853,j],.34,.072);
    m.case(tar,metal,[s*1.113,1.25,-2.647],[.611,.096,2.71],.046);
    m.box(blackIron,rubber,[s*1.104,.711,-4.001],[.588,.91,.057],[.14,0,s*.043]);
    for(const z of [-3.79,-1.53,-2.3,-2.9])m.bolt([s*1.377,1.228,z],.015,steel,[0,PI/2,0]);
    m.case(iron,worn,[s*1.125,.914,-4.15],[.341,.47,.353],.024);
    m.case(0x4b3e32,metal,[s*1.081,.963,-4.344],[.459,.253,.055],.027);
    m.tube(inox,worn,[s*.993,1.172,-4.126],[s*.996,1.35,-3.84],.044);
    m.disc(0x201719,worn,[s*1.173,.963,-4.356],.108,.135);
    m.disc(0xe71909,glow(4.0),[s*1.173,.963,-4.432],.085,.022);
    m.box(0x802815,paint,[s*1.1,.511,-4.391],[.148,.041,.029]);
  }
  for(const z of offsets){
    m.tube(blackIron,metal,[-1.13,.576,z],[1.13,.576,z],.153);
    m.round(iron,worn,[0,.601,z],[.292,.247,.246]);
  }
  m.case(0x5e5343,metal,[0,.661,-4.26],[2.653,.243,.209],.061);
  m.sign('plates',[0,.657,-4.369],.434,.183,[0,PI,0]);
}
function nose(m,colour,ignition=false){
  // Long snout, two-piece radiator surround and a zip of chrome teeth.
  m.case(colour,worn,[0,1.541,2.937],[1.466,1.023,1.747],.197,undefined,5);
  m.case(colour,worn,[0,2.01,2.98],[1.432,.179,1.699],.079);
  m.case(0x7a6f5b,copper,[0,2.093,3.001],[.063,.054,1.588],.024);
  m.case(0x171e1e,worn,[0,1.531,3.838],[1.411,1.035,.217],.094);
  m.case(0x8b7a61,metal,[0,1.502,3.921],[1.333,1.06,.159],.071);
  m.case(0x1c1817,rubber,[0,1.496,3.964],[1.226,.954,.127],.052);
  for(let i=-10;i<=10;i++){
    const dx=.0552*i;
    m.case(i%3===0?inox:steel,metal,[dx,1.479,4.039],[.026,.893-.004*abs(i),.05],.012);
    if(i%4===0)m.box(0x261d14,worn,[dx,1.486,4.064],[.011,.812,.004]);
  }
  for(let i=-4;i<=4;i++)m.box(0x72634d,enamel,[0,1.507+.101*i,4.025],[1.182,.011,.017]);
  m.case(0x362d25,metal,[0,1.817,4.081],[.562,.136,.036],.013);
  m.sign('trade',[0,1.816,4.101],.488,.129);
  m.disc(brass,bright,[0,2.063,3.703],.104,.038);
  m.ring(0x973a22,copper,[0,2.063,3.727],.077,.019);
  m.curve(cream,paint,[[-.361,2.172,3.762],[-.29,2.089,3.742],[0,2.081,3.69],[.29,2.089,3.742],[.361,2.172,3.762]],.029);
  for(const s of sides){
    m.case(colour,worn,[s*.967,1.357,2.924],[.701,.277,1.811],.122);
    m.case(colour,worn,[s*.965,1.182,3.668],[.685,.622,.478],.14);
    m.case(colour,worn,[s*.993,1.392,3.635],[.651,.59,.456],.204);
    m.case(colour,metal,[s*.945,1.291,2.069],[.674,.43,.298],.106);
    m.curve(steel,metal,[[s*1.3,1.105,3.677],[s*1.322,1.341,3.402],[s*1.323,1.463,2.956],[s*1.278,1.298,2.203]],.023);
    const x=s*.992;
    m.disc(tar,rubber,[x,1.423,3.892],.249,.202);
    m.ring(steel,metal,[x,1.423,3.99],.203,.032);
    if(ignition){
      m.texture('beam',()=>m.disc(0x61564b,bright,[x,1.423,4.033],.174,.011));
    }else{
      m.disc(0xfeca83,glow(6.3),[x,1.423,4.008],.178,.038);
      m.texture('beam',()=>m.disc(0xffd2a4,glow(6.1),[x,1.423,4.038],.166,.018));
    }
    m.ring(steel,bright,[x,1.423,4.044],.181,.013);
    for(let i of [-1,0,1])m.tube(0x372b24,metal,[x-.172,1.423+i*.09,4.055],[x+.172,1.423+i*.09,4.055],.009);
    m.disc(0x39271f,metal,[s*1.164,1.105,3.902],.087,.083);
    m.disc(amber,glow(1.63),[s*1.164,1.105,3.957],.064,.038);
    for(let i=0;i<10;i++){
      m.box(0x28231e,rubber,[s*.738,1.816,2.62+i*.081],[.032,.253,.055],[.11,0,0]);
      m.box(0x8c7151,metal,[s*.754,1.81,2.633+i*.081],[.021,.267,.03],[.11,.18*s,0]);
    }
    m.box(cream,paint,[s*.734,1.598,2.891],[.013,.051,1.471]);
    m.box(cream,paint,[s*1.284,1.105,1.852],[.043,.156,.254]);
    m.disc(0x39302b,worn,[s*.91,1.771,2.339],.163,.651,[PI/2,0,0]);
    m.disc(0xa08c70,metal,[s*.91,2.087,2.339],.189,.091,[PI/2,0,0]);
    m.tube(tar,rubber,[s*.91,2.118,2.339],[s*.91,2.337,2.339],.084);
    m.disc(iron,metal,[s*.91,2.371,2.339],.128,.072,[PI/2,0,0]);
  }
  // Welded impact cage and two tow eyes.
  m.case(iron,metal,[0,.791,4.149],[2.79,.369,.239],.056);
  m.case(blackIron,worn,[0,.902,4.291],[2.79,.071,.116],.026);
  for(const s of sides){
    m.case(steel,metal,[s*.722,1.155,4.315],[.157,1.314,.209],.047,[-.166,0,0]);
    m.ring(0xae6029,metal,[s*.721,.623,4.471],.078,.025,[0,.74*s,0]);
    for(let j=0;j<5;j++)m.bolt([s*(.31+.218*j),.795,4.28],.036,steel);
  }
  for(const y of [1.054,1.409,1.737])m.tube(0x463b2e,metal,[-.767,y,4.46-.16*(y-1)],[.767,y,4.46-.16*(y-1)],.032);
  m.sign('plates',[0,.767,4.289],.454,.182);
}
const {abs}=Math;

function cab(m,colour){
  m.case(colour,worn,[0,1.648,1.267],[2.378,1.289,1.86],.191);
  m.case(colour,worn,[0,2.535,.49],[2.379,1.194,.311],.139);
  m.case(colour,worn,[0,3.064,1.263],[2.443,.329,1.853],.146);
  m.case(iron,worn,[0,3.031,1.51],[2.488,.131,1.759],.064);
  m.case(cream,worn,[0,2.952,2.187],[2.497,.104,.398],.042,[-.128,0,0]);
  for(let j=-2;j<=2;j++){
    m.disc(blackIron,worn,[j*.397,3.148,2.07],.062,.221);
    m.disc(amber,glow(4.66),[j*.397,3.148,2.19],.052,.047);
  }
  m.box(0x281e14,rubber,[0,2.192,1.844],[2.339,.18,.485]);
  // Two inclined panes. The driver sits on the right in a head-on shot.
  for(const s of sides){
    m.at([s*.552,2.567,2.124],[-.19,s*.076,0],()=>{
      m.like(surface.window,()=>m.box(0x334e4a,glass,[0,0,0],[1.022,.719,.009]));
      frame(m,pivot,1.054,.73,.073,.068,colourseal,metal);
      frame(m,[0,0,.028],1.071,.748,.042,.035,colour);
      m.tube(tar,metal,[-.398,-.317,.068],[.209,-.18,.068],.016);
      m.tube(blackIron,rubber,[-.098,-.211,.078],[.397,-.168,.078],.018);
    });
    m.case(colour,worn,[s*1.131,2.613,2.042],[.133,.886,.147],.051,[-.16,s*.064,0]);
    m.case(cream,metal,[s*1.132,2.637,.841],[.126,1.04,.23],.056);
    m.like(surface.window,()=>m.box(0x374044,glass,[s*1.152,2.532,1.393],[.012,.707,1.123]));
    m.at([s*1.196,1.617,1.315],[0,PI*.5*s,0],()=>{
      m.case(0x22211e,rubber,[0,0,0],[1.336,1.094,.026],.012);
      m.case(colour,worn,[0,0,.013],[1.31,1.052,.036],.017);
      m.box(cream,worn,[0,.201,.041],[1.315,.081,.024]);
      m.sign('trade',[0,-.125,.045],.721,.394);
      m.case(steel,metal,[.397,.413,.089],[.278,.064,.064],.03);
      for(let i of [-1,1])m.case(blackIron,metal,[-.619,.328*i,.049],[.117,.151,.056],.012);
    });
    m.case(0x352a21,leather,[s*.545,2.36,1.09],[.62,.877,.218],.08);
    m.round(0x1e1816,leather,[s*.551,2.64,1.11],[.25,.228,.148]);
    m.curve(steel,metal,[[s*1.139,2.882,1.998],[s*1.548,2.776,1.993],[s*1.558,2.249,1.954],[s*1.183,2.042,1.954]],.022);
    m.curve(iron,metal,[[s*1.117,2.945,1.746],[s*1.556,2.831,1.939],[s*1.561,2.448,1.982]],.019);
    m.case(iron,worn,[s*1.543,2.585,1.979],[.243,.456,.067],.032,[0,.23*s,0]);
    m.case(steel,bright,[s*1.548,2.593,1.949],[.188,.388,.04],.014,[0,.23*s,0]);
    m.disc(blackIron,metal,[s*1.529,2.21,1.998],.109,.088);
    m.disc(steel,metal,[s*1.529,2.21,1.946],.088,.025);
    // Heat shields on twin exhaust stacks.
    m.tube(iron,worn,[s*1.138,1.037,.142],[s*1.138,3.399,.142],.093);
    m.tube(inox,metal,[s*1.138,1.139,.142],[s*1.138,2.741,.142],.134);
    for(let k=0;k<=10;k++){
      const y=1.142+k*.157;
      m.tube(k%5?0x766951:tar,worn,[s*1.138,y,.142],[s*1.138,y+.042,.142],.14);
    }
    m.curve(iron,metal,[[s*1.138,3.349,.142],[s*1.138,3.554,.112],[s*1.138,3.638,-.091]],.096,9,19);
    m.disc(0x181719,rubber,[s*1.138,3.646,-.091],.09,.021,[.29,0,0]);
    m.box(cream,worn,[s*1.132,1.826,.433],[.141,.096,.435]);
    for(const x of [.799,.923]){
      m.tube(brass,bright,[s*x,3.268,1.375],[s*x,3.268,1.863],.021,.037);
      m.tube(steel,bright,[s*x,3.268,1.854],[s*x,3.268,2.051],.033,.086);
      m.disc(0x31291f,rubber,[s*x,3.268,2.05],.072,.019);
    }
  }
  m.tube(0x20170f,metal,[0,2.112,2.256],[0,2.974,2.1],.05,.041);
  m.ring(blackIron,leather,[.553,2.316,1.793],.255,.019,[-.87,0,0]);
  m.round(0x4a301e,leather,[.541,2.368,1.394],[.351,.32,.214]);
  m.round(0xb37c51,leather,[.541,2.616,1.406],[.108,.137,.118]);
  m.disc(0x422815,leather,[.53,2.674,1.423],.198,.026,[PI/2-.092,0,-.12]);
  m.round(0x432b1d,leather,[.539,2.73,1.389],[.133,.087,.124]);
  for(let s of sides)m.curve(brownLeather,leather,[[.542+s*.281,2.396,1.388],[.557+s*.291,2.208,1.553],[.534+s*.204,2.363,1.817]],.065);
  for(let j=0;j<11;j++)m.box(j%2?0x1ae58c:amber,glow(1.5),[-.695+j*.081,2.284,1.915],[.044,.017,.141]);
}
const colourseal=0x242529,brownLeather=0x543326;
function tank(m){
  const y=2.219,z=-2.129,span=3.646,a=.987;
  m.disc(cream,worn,[0,y,z],a,span,pivot,72);
  for(const s of sides){
    m.round(0xaca48d,worn,[0,y,z+span*.5*s],[a,a,.416],pivot,40);
    for(const j of [.47,1.397,1.795]){
      m.ring(iron,metal,[0,y,z+s*j],a,.046,pivot,undefined,54);
      m.ring(steel,worn,[0,y,z+s*j+.026],a+.031,.01);
    }
    // Conformal painted trade banner on both sides.
    m.texture('tanker',()=>m.grid(0xffffff,worn,30,16,(u,v)=>{
      const t=.1+(.5-v)*.784;
      return [s*cos(t)*(a+.007),y+sin(t)*(a+.007),z+s*(.5-u)*2.568];
    }));
    for(const t of [-.472,.592]){
      m.texture(null,()=>m.grid(pine,enamel,4,4,(u,v)=>[s*cos(t+v*.073)*(a+.007),y+sin(t+v*.073)*(a+.007),z+(.5-u)*span]));
    }
    m.tube(iron,metal,[s*.72,1.154,-4.53],[s*.72,2.876,-4.238],.041);
    for(let j=0;j<8;j++)m.tube(steel,metal,[s*.43,1.27+.192*j,-4.52+.032*j],[s*.748,1.27+.192*j,-4.52+.032*j],.018);
    m.curve(steel,metal,[[s*.443,1.129,-4.389],[s*.432,2.824,-4.27],[s*.433,3.129,-3.784],[s*.432,3.452,-3.623],[s*.432,3.408,-.612],[s*.432,3.028,-.503]],.028,38);
    for(const c of [-1.1,-2.342,-3.008])m.tube(iron,metal,[.432*s,3.014,c],[.432*s,3.45,c],.023);
  }
  m.disc(steel,metal,[0,3.212,z],.336,.128,[PI*.5,0,0]);
  m.disc(0x5e331d,paint,[0,3.281,z],.285,.087,[PI*.5,0,0]);
  m.case(blackIron,worn,[0,y,-4.416],[.812,.323,.131],.036);
  m.sign('flammable',[0,y,-4.493],.773,.287,[0,PI,0]);
  m.tube(iron,metal,[0,1.699,-4.233],[0,1.699,-4.55],.112);
  m.ring(crimson,enamel,[0,1.699,-4.589],.126,.014);
}
function freight(m){
  m.case(0x6f6b50,worn,[0,1.73,-2.128],[2.41,1.158,4.42],.091);
  m.case(0x746649,cloth,[0,2.63,-2.128],[2.29,1.51,4.371],.378);
  for(const s of sides){
    for(let j=0;j<4;j++)m.like(surface.wood,()=>m.box(0x765034,cloth,[s*1.221,1.177+.271*j,-2.131],[.098,.238,4.432]));
    for(let j=0;j<6;j++){
      const z=.014-j*.85;
      m.box(iron,worn,[s*1.286,1.594,z],[.105,1.27,.125]);
      m.curve(tar,leather,[[s*1.304,2.09,z],[s*1.112,3.142,z],[s*.755,3.375,z],[0,3.399,z]],.032);
    }
    m.sign('trade',[s*1.279,1.619,-2.096],.739,.387,[0,s*PI*.5,0]);
  }
  m.sign('tanker',[0,1.749,-4.349],1.972,.711,[0,PI,0]);
}
function platform(position,yaw,velocity){
  if(typeof position==='function')return position;
  return ({t})=>transform([position[0]+sin(yaw)*velocity*t,position[1],position[2]+cos(yaw)*velocity*t],[0,yaw,0]);
}
export function hauler(s,pos,{type=0,speed=0,yaw=0,lamps=0,dust=0,phase=0,trail=1,haze=0,ignition=false,distance=null}={}){
  const anchor=platform(pos,yaw,speed);
  const cabFrame=stack(anchor,({t})=>{
    const q=phase+t*(3+.96*speed);
    const weight=speed===0?.1:1;
    return transform([0,(sin(q)*.014+cos(q*.28)*.017)*weight,0],[.007*sin(.9*q)*weight,0,.009*cos(.63*q)*weight]);
  });
  s.at(stock('chassis',chassis),anchor);
  s.at(stock((ignition?'starter':'cab')+type,m=>{nose(m,motors[type],ignition);cab(m,motors[type])}),cabFrame);
  if(ignition){
    const filaments=stock('hot',m=>{
      for(let side of sides){
        m.texture('beam',()=>m.disc(0xffde98,glow(7.41),[side*.992,1.423,4.042],.167,.003));
      }
    });
    s.at(filaments,stack(cabFrame,f=>transform([0,0,value(lamps,f)>.054?0:-.096])));
  }
  s.at(type%2?stock('load',freight):stock('tank',tank),cabFrame);
  const place=(coords,f)=>new T.Vector3(...coords).applyMatrix4(value(anchor,f)).toArray();
  for(const side of sides){
    for(const z of offsets)s.at(stock('tyre',tyre),stack(anchor,f=>
      transform([side*1.12,.578,z],[0,side*PI*.5,side*((distance?distance(f):f.t*speed)/r+.13*phase)])));
    if(lamps)s.lamp(f=>{
      const l=value(lamps,f);
      const p=place([side*.992,1.427,4.168],f);
      return lampAt(p,[1.76*l,1.05*l,.413*l],3.91,.238,1,1.16*l);
    });
    if(dust){
      for(let j=0;j<trail;j++)s.smoke(f=>{
        let k=j+f.t*.826;
        const p=place([side*(.96+j*.69)+.31*cos(k),.48+j*.32,-4.15-j*3.14],f);
        return plume(p,[1.42+j*.65,.76+.42*j,2.15+1.11*j],[.732,.437,.212],dust*(1.21-.165*j),phase+423*j+side*.7);
      });
      s.smoke(f=>plume(place([side*1.164,3.744,-.746],f),[.259,.26,1.39],[.126,.096,.078],.574*dust,13.76*phase+side));
    }
    if(haze)s.smoke(f=>plume(place([side*.989,1.237,5.621],f),[.449,.379,2.381],[1.03,.619,.263],value(haze,f),13.845+side,.33));
  }
  return {anchor,cabFrame,place};
}
