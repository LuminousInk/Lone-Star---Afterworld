import {sides,surface,PI,TAU,sin,cos,pow,mix,smooth,clamp,random,prop,blackIron,steel,
  brass,rust,chrome,ivory,metal,worn,enamel,paint,copper,cloth,rubber,leather,bright,glow,
  transform,stack,plume,lampAt} from './soundstage.mjs';
import {screw,fasten,selector,lattice,frame} from './bench.mjs';

const zero=[0,0,0],brown=0x30241f,bakelite=0x48453b,face=0x80705c,rim=0xc4a96e;
const interior={
  sun:[-.42,.29,.395],power:[.37,.23,.11],fill:[.16,.2,.26],bounce:[.072,.041,.025],
  sky:[0,0,0],horizon:[.023,.014,.009],back:[0,0,0],weather:0,fog:.081,air:[.16,.056,.017],
  dust:.016,disc:0,ao:.37
};
function enclosure(m){
  m.case(0x23261f,worn,[0,0,-.113],[.718,.342,.226],.029);
  m.case(brown,leather,[0,0,-.019],[.709,.339,.045],.013);
  m.case(rim,metal,[0,0,-.012],[.699,.332,.044],.009);
  m.case(0x575b51,worn,[0,0,-.005],[.693,.324,.034],.014);
  fasten(m,[0,0,.012],.331,.144,.006);
  // Recessed speaker grille with a separate fabric layer below the metal mesh.
  for(const [x,w] of [[-.273,.106],[.282,.089]]){
    m.case(blackIron,metal,[x,0,.017],[w+.009,.279,.015],.007);
    m.sign('silk',[x,0,.025],w,.265,zero,0x91806c,cloth);
    m.at([x,0,.027],zero,()=>lattice(m,w,.255,.006));
    for(let i=-4;i<5;i++)m.case(face,worn,[x,.028*i,.029],[w+.005,.011,.009],.004);
    frame(m,[x,0,.029],w,.265,.009,.008,0xba9a6a);
  }
  m.case(0x15140d,rubber,[0,.042,.017],[.404,.166,.018],.007);
  m.case(0x614128,metal,[0,.042,.022],[.4,.157,.018],.006);
  m.sign('dial',[0,.051,.032],.379,.095,zero,0xffffff,[.41,.065,.45,.568],surface.display);
  frame(m,[0,.051,.037],.382,.1,.012,.007,brass);
  frame(m,[0,.051,.036],.391,.113,.018,.006,0x2b2116,metal);
  for(const j of sides){
    for(const y of [.109,-.024])screw(m,.19*j,y,.031,.0034);
    m.box(0x1c110a,rubber,[0,.051+j*.052,.041],[.384,.002,.002]);
    m.box(steel,bright,[0,.051+j*.053,.042],[.353,.0008,.0008]);
  }
  m.case(brown,paint,[0,.14,.018],[.218,.031,.009],.004);
  m.sign('dispatch',[0,.14,.023],.187,.029);
  fasten(m,[0,.14,.023],.101,.0055,.0022,brass);
  // Dial bank, two push buttons, volume and the moving VU needle.
  m.case(blackIron,rubber,[0,-.071,.018],[.154,.061,.02],.006);
  m.sign('meter',[0,-.071,.029],.133,.049,zero,0xfff3dc,[.25,.03,.13,.27],surface.display);
  frame(m,[0,-.071,.031],.146,.057,.013,.0054,0x6d5946);
  for(let i=-2;i<=2;i++){
    m.case(0x161611,metal,[i*.03,-.125,.02],[.029,.029,.016],.004);
    m.case(i===-2?0x902a14:0xd29c60,enamel,[i*.03,-.125,.035],[.026,.024,.032],.004,[.06,0,0]);
    m.box(0x45281a,enamel,[i*.03,-.13,.051],[.019,.001,.001]);
  }
  for(const s of sides){
    m.disc(0x2d2822,worn,[.148*s,-.088,.018],.049,.009);
    m.ring(rim,bright,[.148*s,-.088,.022],.047,.0015);
    for(let i=-15;i<16;i++){
      let a=i*.137;
      m.box(0xd2b086,enamel,[.148*s+.043*sin(a),-.088+.043*cos(a),.023],[.001,i%5?.003:.008,.001],[0,0,-a]);
    }
    m.sign(s===-1?'knob0':'knob2',[.148*s,-.146,.014],.057,.014);
    m.disc(blackIron,rubber,[.091*s,-.071,.019],.012,.012);
    m.ring(brass,copper,[.091*s,-.071,.027],.009,.0021);
    m.round(s>0?0xe32b08:0xff760b,glow(s>0?.83:3.3),[.091*s,-.071,.027],.008);
  }
  m.tube(steel,metal,[.21,.171,-.109],[.21,.23,-.109],.023,.016);
  m.tube(blackIron,enamel,[.21,.22,-.109],[.18,.51,-.134],.009,.003);
  for(const j of sides){
    m.case(blackIron,rubber,[.28*j,-.179,-.104],[.055,.047,.18],.009);
    m.case(0x432515,leather,[.235*j,.202,-.104],[.042,.103,.066],.016);
    screw(m,.235*j,.215,-.071,.009);
  }
  m.case(0x3a2921,leather,[0,.243,-.105],[.483,.043,.056],.014);
}
function receive(set,base,onset=false){
  set.at(enclosure,base);
  const change=({u})=>onset?smooth((u-.13)*2.56)*.113-smooth((u-.53)*3.62)*.0076:0;
  const p=prop(m=>selector(m,.0368));
  for(const s of sides)set.at(p,stack(base,f=>transform([.148*s,-.088,.026],[0,0,s<0?.91-18*change(f):1.24])));
  set.at(m=>{
    m.box(0xff3108,glow(1.31),[0,0,0],[.0028,.1,.0013]);
    m.box(0x941207,metal,[.0011,0,.0007],[.00054,.097,.0004]);
    for(const s of sides)m.case(blackIron,worn,[0,.045*s,0],[.009,.01,.004],.002);
  },stack(base,f=>transform([-.1058+(onset?.1054-change(f):0),.051,.038])));
  set.at(m=>{
    m.box(0x401b0b,metal,[0,.026,0],[.0011,.052,.001]);
    m.disc(blackIron,worn,[0,.006,0],.0051,.004);
  },stack(base,({t})=>transform([0,-.1,.032],[0,0,.35+.245*sin(t*34)+.176*sin(t*31)])));
}
function shack(s){
  s.at(m=>{
    for(let j=0;j<9;j++){
      m.like(surface.wood,()=>m.case(j%3?0x4e331e:0x59412e,cloth,[0,-.252,.12*j-.74],[1.82,.092,.117],.006));
    }
    for(let j=-8;j<=9;j++){
      m.like(surface.wood,()=>m.case(0x795438,cloth,[j*.134,.42,-.83],[.128,1.34,.052],.005));
      m.box(0xffb051,glow(4.9),[j*.134+.066,.42,-.91],[.042,1.15,.027]);
    }
    for(let j=-1;j<=1;j++)m.box(0x3b2b21,worn,[j*.4,.51,-.71],[.097,1.66,.129]);
    m.case(0x6b6450,worn,[.39,-.001,-.4],[.55,.39,.455],.025);
    for(let j=0;j<18;j++)m.box(brown,rubber,[.37,-.164+j*.019,-.159],[.46,.007,.012]);
    for(let j=0;j<3;j++)m.disc(0x25252b,enamel,[-.493,.046,-.34+j*.056],.143,.051);
    for(let i=0;i<3;i++){
      m.curve(i?0x302620:0x682b1d,rubber,[[.328,.32,-.6],[.54,.163,-.354],[.485,-.029,-.018],
        [.396+i*.016,-.193,.095],[.351,-.198,.113+i*.021],[.32,-.199,.325]],.009,24,9);
    }
  });
  s.lamp(lampAt([-.307,.294,.267],[.34,.21,.086],1.41,.13,1,.21));
  s.lamp(lampAt([.39,.196,.062],[.095,.102,.154],.97,.096));
  s.lamp(lampAt([-.45,.409,-.48],[1.93,.57,.119],2.1,.175));
  s.smoke(({t})=>plume([-.12+.13*t,.34,-.55],[.98,.49,.39],[.61,.32,.15],.54,16));
}
export function carrier(s){
  s.light=interior;
  shack(s);
  receive(s,transform(),true);
  s.shot=({u,t})=>{
    const a=smooth(u),change=smooth((u-.14)*1.3);
    return {eye:[-.284+.429*a,.123-.112*a+.0022*cos(t*3),.134+u*.21+change*.362],
      aim:[-.113+.125*a,.059-.033*a,.034],angle:46.51+3*change,roll:.064-.093*u,
      focus:0,aperture:.0056+.005*u,
      temperature:-.024,exposure:(.31+smooth(u*11)*.72)*(1-.104*expNotch(t)),
      crush:1.101,bloom:.432,grit:.014,flare:.42};
  };
  s.lamp(({u})=>lampAt([-.07,.11,.118],[.018,.006,.0014].map(a=>a*(1-smooth(u))),.27,.08));
}
function expNotch(t){return Math.pow(Math.abs(Math.sin(t*18)),3)*smooth((1.56-t)*4)}

export function outbound(s){
  s.light=interior;
  shack(s);
  receive(s,transform([-.286,0,-.093],[0,.139,0]));
  s.at(m=>{
    m.case(0x311e10,leather,[0,0,0],[.306,.433,.023],.024);
    m.case(0xb59b6e,cloth,[0,0,.015],[.281,.402,.01],.003);
    m.sign('book',[0,0,.0203],.278,.39,zero,0xffefca,cloth);
    m.case(0x75684c,metal,[0,.214,.024],[.127,.039,.018],.006);
    for(const x of [-.046,.046])screw(m,x,.207,.034,.005);
    m.tube(brass,bright,[-.068,.204,.036],[.068,.204,.036],.007);
    m.box(blackIron,worn,[0,.192,.029],[.128,.004,.006]);
    m.tube(brown,leather,[.135,.13,.037],[.144,-.163,.037],.0083);
    m.tube(brass,bright,[.139,.015,.037],[.141,-.004,.037],.009);
    m.tube(0xf4c185,cloth,[.144,-.163,.037],[.144,-.181,.037],.0078,.0009);
  },transform([.218,.015,.054],[-.189,-.21,-.104]));
  s.lamp(lampAt([.438,.28,.363],[.35,.175,.063],.731,.18));
  s.shot=({u})=>{
    const k=smooth(.084+u*.97);
    return {eye:[-.19+.435*k,.134-.155*k,.678-.265*k],aim:[.134+.09*k,.132-.215*k,.052],
      roll:-.043+.044*u,angle:44.8,focus:.686-.352*k,aperture:.0075,crush:1.121,
      exposure:.703,bloom:.301,grit:.016,temperature:-.047};
  };
}

import {T} from './soundstage.mjs';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
function dies(points,w,h,y){
  const path=new T.ShapePath();
  for(let outline of points){
    for(let j=0;j<outline.length;j++){
      const [x,v]=outline[j];
      path[j?'lineTo':'moveTo'](w*x,h*v+y);
    }
    path.currentPath.closePath();
  }
  return path.toShapes();
}
export function wordmark(s){
  const asset=join(s.folder,'title.json');
  if(!existsSync(asset))execFileSync('python3',['scripts/film/letters.py',s.folder]);
  const [main,legend]=JSON.parse(readFileSync(asset,'utf8'));
  const top=dies(main,1.991,.336,.079);
  const bottom=dies(legend,.956,.103,-.232);
  const end=bottom.at(-1);
  if(top.length!==10||bottom.length!==8||!end)throw Error('Could not cast the title lettering');
  function letters(m,shapes,depth,bevel,c,finish,z=0){
    const g=new T.ExtrudeGeometry(shapes,{depth,bevelThickness:bevel*1.262,bevelSize:bevel,bevelSegments:3});
    m.put(g,c,finish,[0,0,z]);
  }
  return prop(m=>{
    m.like(surface.worn,()=>{
      letters(m,top,.024,.008,0xaa7045,[.271,.73,1.19,0]);
      letters(m,top,.029,.0021,0xf2e1b7,[.348,.42,1.26,0],.008);
      letters(m,bottom,.024,.00176,0xf49839,[.296,.63,.83,.12]);
      for(let j of sides){
        const star=new T.Shape();
        for(let k=0;k<10;k++){
          const r=k%2?.0311:.081,a=k*TAU/10;
          star[k?'lineTo':'moveTo'](j*.591+sin(a)*r,-.238+cos(a)*r);
        }
        star.closePath();
        letters(m,[star],.026,.0031,0xd68539,[.254,.742,.69,.016]);
        for(let k=0;k<3;k++){
          const len=.291-k*.063;
          m.case(k===1?0x9a4b22:brass,copper,[j*(.683+len*.5),-.207-.0236*k,.014],[len,.012,.028],.003);
        }
      }
    },.58);
  });
}
export function title(s){
  s.light={...interior,fill:[.097,.142,.181],bounce:[.075,.042,.032],power:[.15,.151,.109],
    sun:[-.517,.497,.382],fog:.019,dust:.426,air:[.196,.059,.016],ao:.814};
  s.at(m=>{
    m.box(0x1d1714,worn,[0,0,-.167],[4.919,2.017,.158]);
    m.case(0x241f1c,worn,[0,0,-.072],[3.727,1.463,.121],.06);
    for(let j of sides){
      for(let k of sides)screw(m,j*1.276,k*.437,-.009,.019);
    }
  });
  s.at(wordmark(s),({t})=>{
    const fall=pow(1-smooth(t/.246),3);
    return transform([0,-.012*fall,.482*fall],[.112*fall,0,-.011*fall]);
  });
  for(let i of sides){
    s.lamp(lampAt([i*1.191,.34*i,.851],i>0?[.55,.27,.082]:[.184,.353,.382],2.3,.176,1));
  }
  s.lamp(lampAt([.186,.377,1.731],[1.628,1.079,.678],4.17,.247,1));
  s.lamp(({t,u})=>{
    const x=mix(-1.746,1.883,smooth(t/3.64));
    return lampAt([x,.153-.203*u,.443],[1.237,.56,.147],1.18,.223,1,.002);
  });
  s.lamp(({t})=>lampAt([.026,-.29,.42],[.489,.187,.027],1.86,.137,1));
  for(let j=0;j<6;j++)s.smoke(({t})=>plume([-.936+.41*j+.117*t,-.71+.18*cos(1.721*j)+.066*t,.187],
    [.44,.22,.129],[.389,.128,.041],.432,j*187.103,.13));
  s.shot=({t,u})=>{
    const punch=Math.exp(-t*9);
    return {eye:[-.153+.251*u,-.119+.15*u,2.069+.364*u+.248*punch],
      aim:[0,-.021+punch*.015*cos(86*t),.032],angle:60.92,
      roll:.034*punch*sin(67*t),aperture:.028,
      exposure:1.113+1.23*punch,crush:1.218,grit:.014,flare:.122,bloom:.311};
  };
}
