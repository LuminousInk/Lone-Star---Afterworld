// Staging for six economical inserts. World units are metres. Same prop
// receiver, gauntlet, surface lighting and glass as the highway footage.
import {join} from 'node:path';
import {Set3D,PI,TAU,cos,sin,sides,surface,random,dim,prop,cloth,copper,rubber,metal,glow,
  lampAt,plume,transform,blackIron,brass,leather,bright,paint,enamel,steel,worn} from '../soundstage.mjs';
import {receive} from '../radio.mjs';
import {glove,pincher} from '../hands.mjs';
const flat=[-PI/2,0,0],seed=7136;
const paper=[.72,.026,.076,0];
const color=[0x9b1709,0x246461,0xd2933e,0xb32f16,0x8d6429];
const up=(x,z,y=.001)=>[x,y,z];
function cap(m,id){
  const c=color[id%color.length],r=random(id+37),axis=.0135;
  m.tube(0x885335,metal,[0,.00182,0],[0,.00567,0],.01565,.01488,34);
  m.tube(c,enamel,[0,.00341,0],[0,.00604,0],.01536,.01448,43);
  m.ring(0x9d8057,metal,[0,.00571,0],.0141,.00061,flat);
  m.ring(0xf4d498,paint,[0,.006074,0],.0107,.000188,flat);
  for(let i=0;i<21;i++){
    const a=i*TAU/21;
    m.at([0,0,0],[0,a,0],()=>{
      m.case(r()<.13?brass:c,paint,[0,.0024,.01527],[.00292,.00526,.002],.00062,[.31,0,0]);
    });
  }
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    m.at([0,0,0],[0,a,0],()=>{
      m.round(0xffe3a5,paint,[0,.006083,.00399],[.00186,.000093,.00422],[0,0,0],8);
    });
  }
  for(let i=0;i<13;i++){
    const a=TAU*r(),d=axis*r();
    m.round(i%2?steel:0x823814,metal,[d*sin(a),.006164,d*cos(a)],[.00052*r()+.00017,.000082,.000146],[0,r(),0],6);
  }
}
function card(m,name){
  m.case(0xc4aa76,paper,[0,0,0],[.06335,.00053,.08802],.00017);
  m.sign('poker-'+name,[0,.000285,0],.06324,.08795,flat,0xffffff,paper,surface.pristine);
}
function wood(m){
  const r=random(7119);
  m.like(surface.wood,()=>{
    for(let i=-5;i<=5;i++){
      const z=.114*i;
      m.case(dim(0x755036,.88+.4*r()),cloth,[0,-.042,z],[1.867,.084,.1138],.0018);
      for(let j=0;j<8;j++)m.box(dim(0x42251a,.24+2*r()),leather,[.76*(r()-.5),.0001,z+(r()-.5)*.091],[.123*r(),.00027,.00073],[.001,r()*.08-.04,0]);
      for(let j of sides)m.tube(blackIron,metal,[j*.657,-.004,z],[j*.657,.0002,z],.0043);
    }
    for(let j=-8;j<9;j++){
      m.case(j%2?0x47322c:0x624226,cloth,[j*.179,.37,-1.43],[.171,2.34,.075],.0027);
      m.box(0xff9f47,glow(3.96),[j*.179+.091,.496,-1.471],[.042,1.716,.04]);
    }
    for(let i=0;i<8;i++){
      m.case(0x3d3a2e,worn,[1.091,.061+i*.082,-.123],[.038,.063,1.75],.004,[0,0,.191]);
    }
    m.box(0x99bdc5,glow(1.63),[1.257,.379,-.176],[.096,1,1.65]);
    m.box(0x312524,cloth,[0,.34,-1.334],[3.41,.112,.069]);
    m.box(0x302323,cloth,[0,.083,-1.329],[3.41,.078,.104]);
  },1.23);
  m.sign('freight',up(-.032,-.012,.00051),.61,.381,flat,0xfbead4,paper,surface.wood);
  m.box(0xb2915f,cloth,up(-.032,-.012,.00019),[.6101,.00054,.3811]);
  // A blunt grease pencil. The short one in the cup has been sharpened down to its ferrule.
  m.at([-.248,.0071,.041],[0,-.331,0],()=>{
    m.tube(0xc16114,paint,[0,0,-.082],[0,0,.048],.0051,.0051,6);
    m.tube(0xd69851,cloth,[0,0,.048],[0,0,.061],.0051,.00093,9);
    m.tube(0x271a16,metal,[0,0,.061],[0,0,.063],.00114,.00034,7);
    m.tube(0xae732e,metal,[0,0,-.085],[0,0,-.073],.00539);
    m.tube(0xb53227,rubber,[0,0,-.091],[0,0,-.085],.00493);
  });
  for(let i=0;i<4;i++){
    m.case(0x4a2d20,leather,[.429,.0071+.021*i,.005],[.199,.017,.329],.0041,[0,.119*i,0]);
    m.box(0xac8961,cloth,[.426,.016+.021*i,.01],[.195,.0145,.321],[0,.119*i,0]);
  }
  m.sign('book',[.433,.087,.011],.201,.327,[-PI/2,0,.361],0x945632,leather);
}
function mug(m){
  m.tube(0x416b61,enamel,[0,.002,0],[0,.102,0],.047,.052,40);
  m.tube(0x271811,leather,[0,.1021,0],[0,.10225,0],.0497,.0492);
  m.ring(0xdfd6af,worn,[0,.1021,0],.0512,.002,flat);
  m.ring(0x434335,metal,[0,.1,0],.0521,.00152,flat);
  m.ring(0x416b61,enamel,[.049,.05,0],.031,.0051,[0,0,0],[1,1.11,1]);
  m.ring(blackIron,metal,[0,.0026,0],.0461,.002,flat);
  for(const j of sides)for(let i=0;i<4;i++){
    m.case(0x402824,worn,[.046*j,.028+i*.008,.011],[.005,.011,.009],.002);
  }
}
function seat(m){
  const c=0x164e4b;
  m.like(surface.worn,()=>{
    for(const j of sides){
      m.tube(c,metal,[.182*j,-.412,0],[.182*j,.238,-.074],.017);
      m.ring(0x8e5c24,worn,[.182*j,.039,-.05],.018,.002,[-PI/2-.23,0,0]);
    }
    for(let j=-2;j<=2;j++)
      m.tube(c,metal,[.067*j,-.244,.016],[.067*j,.196,-.058],.0096);
    m.case(c,paint,[0,.207,-.071],[.41,.125,.05],.022,[.123,0,0]);
    m.case(0x205552,paint,[0,.213,-.047],[.336,.058,.023],.011,[.123,0,0]);
    for(const j of sides)m.bolt([j*.181,.201,-.039],.006,brass);
    const r=random(122);
    for(let i=0;i<52;i++){
      const x=.36*(r()-.5);
      m.round(i%3===1?0xab7247:0x583321,metal,[x,.24+.022*r(),-.044],[.006*r(),.003*r(),.002],flat,7);
    }
  },.311);
}
function chips(s){
  const pieces=Array.from({length:10},(_,i)=>prop(m=>cap(m,i)));
  const r=random(seed);
  const stack=(x,z,number,offset=0)=>{for(let j=0;j<number;j++){
    const p=up(x+.0021*(r()-.5),z+.0032*(r()-.5),.0014+.0064*j);
    s.add(pieces[(j+offset)%pieces.length],p,[0,r()*6,0]);
  }};
  for(const [i,[x,z,count]] of [[-.164,.11,4],[-.128,.137,1],[-.175,.154,1],
    [.051,-.106,2],[.108,-.114,3],[.082,-.085,1],[.163,.081,3],[.204,.118,1],
    [.224,.081,1],[-.114,-.127,3],[-.09,-.084,2],[-.152,-.113,1],[.208,-.127,1],
    [-.047,.221,2],[-.233,.197,1],[.21,.238,1],[-.052,-.211,8],[.045,-.224,5]].entries())stack(x,z,count,i);
  for(let i=0;i<4;i++){
    const p=up(-.037,-.093,.0017+.00634*i);
    s.at(pieces[i+2],({i:f})=>transform([p[0]-(f<2?.202:0),p[1],p[2]], [0,r()*.05,0]));
  }
}
function cast(s){
  woodStage(s);
  const back=prop(m=>card(m,'back'));
  for(let i=0;i<33;i++)s.add(back,[-.231+sin(i)*.0008,.0011+i*.00056,-.128+.00041*cos(i*.782)],[0,-.232+.0071*i,0]);
  // Two private cards each. No face-up cards before the raise.
  for(const [x,z,a] of [[-.032,.116,.173],[.272,-.056,-1.53],[.008,-.308,3.072],[-.29,.076,1.151]]){
    for(const j of sides)s.at(back,({i})=>transform([x+j*.014*cos(a),i?.00164+j*.00042:-.17,z-j*.014*sin(a)],[0,a-j*.109,0]));
  }
  const across=['6C','9S','4D','5C','2H'];
  for(const [j,id] of across.entries()){
    s.at(m=>card(m,id),({i})=>transform([.0701*(j-2),(i===6?4:i)>=Math.max(3,j+1)?.0011:-.14,.004*sin(j*11.7)],
      [0,.051*cos(j*2.4),0]));
  }
  const gauntlet=prop(m=>{glove(m);for(const j of sides)pincher(m,j)});
  s.at(gauntlet,({i})=>transform([-.055,i===2?-.002:-.72,-.094],[.238,.061,.041],.561));
  chips(s);
}
function woodStage(s){
  s.at(wood);
  s.add(seat,[.041,0,-.798],[0,.211,0]);
  s.add(mug,[.286,.001,-.188],[0,-.161,0]);
  receive(s,transform([-.371,.11,-.322],[0,.22,0],.534),true);
  s.lamp(({i})=>lampAt([-.123,.093,.093],i===2?[.024,.016,.009]:[.002,.001,.0003],.313,.063,1));
  s.lamp(lampAt([-.234,.298,.043],[.146,.079,.032],.746,.092,1));
  s.lamp(lampAt([.371,.311,-.464],[.126,.226,.341],1.131,.224,1));
  s.lamp(lampAt([-.731,.311,-1.042],[1.46,.416,.173],1.323,.283,1));
  s.lamp(lampAt([-.39,.326,-.541],[.151,.067,.033],.767,.084,1));
  s.smoke(plume([-.071+.04,.164,-.614],[.531,.071,.348],[.772,.511,.293],.265,173));
}
const root=process.argv[2]||'.work/film';
const s=new Set3D(join(root,'decals'),7);
s.light={sun:[-.42,.29,.395],power:[.18,.107,.051],fill:[.135,.168,.233],bounce:[.104,.052,.02],
  sky:[0,0,0],horizon:[.023,.014,.009],back:[0,0,0],weather:0,fog:.086,air:[.16,.056,.017],dust:.081,disc:0,ao:.53};
cast(s);
const shots=[
 [[.083,.321,.591],[-.148,.109,-.129],56,.0043,.016],
 [[-.097,.204,.223],[-.032,.001,.115],53,.0034,-.136],
 [[.138,.131,.086],[-.101,.04,-.103],42,.0027,.031],
 [[-.041,.34,.11],[-.056,.0,.0],50,.0029,.063],
 [[-.121,.072,.836],[.026,.123,-.39],39,.0061,.013],
 [[.118,.202,.093],[.127,.002,.002],57,.0033,-.047],
 [[.118,.202,.093],[.127,.002,.002],57,.0033,-.047]
];
s.shot=({i})=>{
 const [eye,aim,angle,aperture,roll]=shots[i];
 return {eye,aim,angle,roll,focus:0,aperture,temperature:.012,exposure:.758,bloom:.137,flare:.103,crush:1.183,grit:.016};
};
s.save(join(root,'table.tx'));
