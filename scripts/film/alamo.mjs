import {T,sides,PI,TAU,cos,sin,dim,mix,smooth,clamp,random,transform,stack,prop,surface,
  steel,blackIron,brass,chrome,ivory,worn,paint,metal,cloth,copper,leather,bright,rubber,
  glow,lampAt,plume} from './soundstage.mjs';
import {cast} from './cast.mjs';
import {flag} from './colors.mjs';
import {screw,fasten,frame} from './bench.mjs';
import {night,snag} from './prairie.mjs';
import {skyline,smokeStacks} from './town.mjs';
import {slab,arch,stoneWall,column,barred,watchLamps,antenna,chalk,clay,limestone,ash} from './stone.mjs';

const zero=[0,0,0],red=0x842d1f,gunmetal=0x393f43,handle=0x47291f;
function chapel(m){
  stoneWall(m,14.16,8.28,.329,51,0xc69e75);
  const curves=[[0,11.13],[.561,11.093],[.948,10.997],[1.316,10.845],[1.657,10.619],
    [1.963,10.29],[2.337,9.741],[2.646,9.44],[3.033,9.24],[3.477,9.164],[4.424,9.151],
    [4.451,8.754],[4.628,8.483],[4.961,8.347],[6.718,8.339],[7.047,8.263]];
  slab(m,[[7.051,8.189],[-7.064,8.178],...curves.toReversed().map(([x,y])=>[-x,y]),...curves.slice(1)],limestone,.147);
  for(const side of sides){
    const profile=curves.map(([x,y])=>[side*x,y,.163]);
    m.curve(chalk,cloth,profile,.14,51,9);
    m.curve(clay,cloth,profile.map(([x,y,z])=>[x,y-.151,z]),.091,51,7);
    for(let k=0;k<2;k++){
      const x=side*(2.087+1.547*k);
      column(m,x,.156,.403,.266,4.88);
      column(m,x,5.285,.315,.217,2.907);
      for(let y of [1.34,4.513,7.448])m.box(chalk,cloth,[x,y,.132],[.702,.097,.192]);
      if(k===1)m.box(chalk,cloth,[x,8.309,.245],[.841,.196,.342]);
    }
    m.box(limestone,cloth,[side*4.94,4.142,-.213],[.91,8.287,1.05]);
    m.box(0x856e58,cloth,[side*6.639,3.469,.483],[.974,6.94,1.284],[.063,0,0]);
    for(let y of [1.26,5.793]){
      const x=side*2.902,span=y>4?1.08:1.687;
      m.box(ash,worn,[x,y+span*.5,.132],[.771,span,.174]);
      m.disc(ash,worn,[x,y+span,.124],.39,.188);
      arch(m,x,y+span,.263,.432,.116,chalk,11);
      m.box(chalk,cloth,[x,y,.261],[.964,.249,.386]);
      for(let j of sides)m.box(clay,cloth,[x+j*.429,y+.5*span,.246],[.103,span,.19]);
    }
  }
  for(const [y,d,w] of [[.195,.29,12.521],[5.046,.18,8.692],[5.234,.155,8.39],[8.126,.137,8.892]])
    m.box(chalk,cloth,[0,y,.317],[w,d,.56]);
  m.box(0x211915,rubber,[0,1.56,.192],[2.76,3.11,.46]);
  m.disc(0x231a14,worn,[0,3.103,.212],1.372,.426);
  for(let k=-6;k<=6;k++){
    const x=k*.198,y=Math.sqrt(1.706-x*x)+3;
    m.like(surface.wood,()=>m.box(k%3?0x493222:0x63442f,cloth,[x,.5*y,.441],[.189,y,.124]));
  }
  for(let side of sides){
    m.box(chalk,cloth,[side*1.457,1.573,.52],[.265,3.154,.46]);
    for(let y of [.713,1.956,2.917,3.62]){
      m.box(blackIron,metal,[side*.686,y,.529],[1.172,.133,.05]);
      for(let x=1;x<6;x++)m.bolt([side*.205*x,y,.551],.039);
    }
  }
  arch(m,0,3.077,.551,1.454,.276,chalk,25,.314);
  barred(m,0,5.594,.172,1.756,1.951);
  m.sign('colors-alamo',[0,9.241,.236],2.359,1.474);
  m.sign('chapter',[0,1.946,.577],1.97,.538);
}
function fortWall(m){
  stoneWall(m,34,4.7,.419,198,0x9c7955);
  m.box(clay,cloth,[0,4.697,-.164],[34.7,.189,.863]);
  for(let i=-8;i<=8;i++){
    const x=i*2.042;
    m.box(ash,metal,[x,4.928,.029],[.068,1.127,.068],[.21,0,0]);
    for(let y of [4.92,5.083,5.33])m.box(ash,metal,[0,y,.172],[34,.012,.012]);
    m.box(litBrick(i),cloth,[x,1.711,.065],[.65,3.431,.7],[.109,0,0]);
    if(i%2)barred(m,x+.993,2.451,.037,.352,.613);
  }
}
function litBrick(i){return i%2===0?0x705848:0x795842}

export async function mission(s){
  s.light={...night,sun:[.34,.257,-1],sky:[.008,.023,.078],air:[.079,.113,.143],
    power:[1.31,1.6,2.771],horizon:[.207,.276,.391],fill:[.131,.205,.331],
    bounce:[.086,.093,.147],weather:.613,seed:4381,dust:.116,fog:.0098,sunSize:.04};
  const church=prop(chapel),wall=prop(fortWall,false);
  s.add(church,[0,-.07,-16.85]);
  s.at(m=>{
    m.like(surface.earth,()=>m.box(0x7d644a,cloth,[0,-.26,-19.2],[207,.49,181]));
    for(let i=0;i<4;i++)m.box(0x998972,cloth,[0,.044*i-.065,-14.431-.453*i],[6.8-i*.332,.162,.613]);
    m.box(0x403b38,worn,[0,3.633,-26],[13.5,7.27,17.124]);
    m.box(ash,worn,[0,7.554,-26],[13.667,.498,17.648]);
    const r=random(281);
    m.like(surface.rock,()=>{
      for(let i=0;i<233;i++){
        const size=.013+.097*r()*r();
        m.box(0x867568,cloth,[r()*25-12,0,r()*26-16],[size*1.97,size,size*1.101],[r(),r(),r()]);
      }
    });
  });
  for(let j of sides){
    s.add(wall,[j*23.436,0,-17.89],[0,-j*.054,0]);
    s.add(snag(256+j*37,4),[j*11.36,-.146,-13.762],[0,j*.22,.187*j],1.37);
    watchLamps(s,[j*7.625,5.361,-17.148],-.094*j);
    watchLamps(s,[j*2.092,4.411,-15.878],-.146*j,[1.33,.483,.127],3.68);
    s.lamp(lampAt([j*3.707,.692,-14.733],[3.17,1.41,.553],8.43,.546,1,.25));
    s.lamp(lampAt([j*3.14,6.634,-15.226],[.886,.459,.196],5.4,.547));
    s.lamp(lampAt([j*10.963,1.73,-7.398],[1.82,1.193,.364],6.18,.28));
  }
  s.at(m=>antenna(m,11.77),transform([-9.19,4.632,-19]));
  flag(s,'alamo',[8.24,0,-15.611],{width:3.94,height:9.388,power:.79,yaw:.67,seed:156});
  skyline(s,{level:-3,amount:1,tall:.411,z:-149,seed:76,shine:.004,damage:.826});
  smokeStacks(s,48,3,{z:-48,y:1,width:88,height:26,c:[.044,.061,.087]});
  s.lamp(lampAt([.32,8.615,-12.64],[.753,.466,.188],6.58,.778));
  s.lamp(lampAt([-6.651,2.472,1.644],[1.84,.672,.213],7.12,.91));
  s.lamp(lampAt([3.83,2.514,-6.337],[.492,.876,1.717],8.1,.69));
  for(let j=0;j<5;j++)s.smoke(({t})=>plume([cos(j*3.72)*7.86+t*.77,.631+j*.242,-14.58+j*2.774],
    [11.9,1.716,3.421],[.168,.183,.171],.237,116+j*14));
  await cast(s,'patrol',({t})=>transform([-2.471,0,-.26-t*.978],[0,PI-.181,0]),{
    pose:({t})=>[.731+t*.932,1],size:1.136});
  await cast(s,'recon',({t})=>transform([2.62,0,-2.118-t*.951],[0,PI+.163,0]),{
    pose:({t})=>[t*.912,1],size:1.1});
  await cast(s,'alamo',transform([-.911,.107,-13.514],[0,.17,0]),{full:false});
  s.shot=({t,u})=>{
    const rise=smooth(u);
    return {eye:[-2.816+3.318*u,.796+.43*rise,3.747+2.109*u],aim:[-.484+.32*u,2.639+2.534*rise,-13.658],
      angle:59.15+5.58*u,roll:-.043+.061*rise,focus:4.67+14.528*smooth((u-.12)*1.85),aperture:.021,
      crush:1.214,temperature:-.019,grit:.018,exposure:1.09,bloom:.36,flare:.413};
  };
}

import {model} from './cast.mjs';
import {Forge} from '../../src/render/figures/atelier/forge.mjs';
import {profiles} from '../../src/render/figures/atelier/power/castings.mjs';
import {segment,glove} from '../../src/render/figures/atelier/power/arms.mjs';

function piston(m,n){
  const ink=n%2?0xb28b3b:0xb65727;
  m.tube(steel,bright,[0,0,-.179],[0,0,.183],.027);
  m.disc(0x322b1d,metal,[0,0,-.052],.064,.243);
  for(let j=0;j<27;j++)m.disc(j%3===0?chrome:steel,metal,[0,0,-.107+.0059*j],.068,.0027);
  for(let z of [-.143,.054]){
    m.disc(ink,worn,[0,0,z],.071,.049);
    m.disc(0x655747,rubber,[0,0,z+.021],.073,.009);
    for(let j=0;j<9;j++){
      const phi=j*TAU/9,x=.053*cos(phi),y=.053*sin(phi);
      m.bolt([x,y,z+.027],.006);
    }
  }
  for(let j of sides){
    m.tube(brass,copper,[j*.054,.047,-.159],[j*.054,.047,.054],.0067);
    m.curve(red,rubber,[[j*.044,.024,-.139],[j*.069,.058,-.193],[j*.077,.012,-.058],
      [j*.046,.024,.163],[j*.042,.057,.124],[j*.039,.047,.074]],.004,33);
    m.ring(chrome,bright,[0,0,.126+j*.029],.029,.005);
  }
  m.box(0x624b27,metal,[0,.07,-.017],[.071,.014,.041]);
  m.sign('part',[0,.0777,-.017],.068,.035,[-PI*.5,0,0]);
  m.disc(ink,paint,[0,0,.182],.047,.021);
  for(let j=0;j<6;j++)m.disc(blackIron,rubber,[.03*cos(j*PI/3),.03*sin(j*PI/3),.193],.008,.012);
  m.disc(0x9d572f,glow(1.6),[0,0,.197],.013,.009);
}
const boxColor=0x334345;
function bin(m){
  m.case(gunmetal,metal,[0,.096,0],[1.03,.184,.598],.017);
  m.case(0x211b16,rubber,[0,.166,0],[.979,.137,.581],.061);
  for(let j of sides){
    m.case(boxColor,worn,[0,.155,j*.284],[1.031,.308,.033],.012);
    m.case(boxColor,worn,[j*.499,.155,0],[.033,.307,.557],.012);
    for(let y of [.03,.256]){
      m.case(0x665647,worn,[0,y,j*.297],[1.035,.034,.012],.004);
      m.case(0x735f45,worn,[j*.516,y,0],[.015,.041,.603],.004);
    }
    for(let k of sides){
      m.case(0x60574e,worn,[j*.46,.148,k*.298],[.082,.296,.037],.014);
      m.case(0x8a6d4c,worn,[j*.49,.069,k*.271],[.073,.139,.084],.011);
      for(let y of [.048,.223,.268])screw(m,.465*j,y,.318,.008);
    }
    for(let y of [.066,.207])m.tube(steel,metal,[j*.504,y,-.196],[j*.504,y,.211],.017);
    m.case(ash,worn,[j*.351,.24,.311],[.141,.137,.044],.01);
    m.case(0x725a38,worn,[j*.351,.229,.335],[.15,.064,.029],.006);
    fasten(m,[j*.351,.231,.351],.056,.018,.004);
  }
  m.case(0x161918,rubber,[0,.135,.306],[.593,.154,.016],.011);
  m.sign('crate',[0,.135,.316],.568,.143);
  fasten(m,[0,.138,.318],.279,.062,.005);
  for(let j=-2;j<=2;j++)m.at([.183*j,.25,0],[0,0,j*.017],()=>piston(m,j));
  m.tube(brass,copper,[-.5,.305,-.289],[.505,.305,-.289],.024);
  for(let i=-2;i<=2;i++)m.tube(steel,worn,[.206*i-.056,.305,-.289],[.206*i+.059,.305,-.289],.028);
}
function lid(m){
  m.case(boxColor,worn,[0,.083,.29],[1.054,.063,.622],.017);
  for(let j of sides){
    m.case(boxColor,worn,[0,.052,.288+j*.302],[1.057,.103,.032],.009);
    m.case(0x866643,worn,[0,.019,.288+j*.314],[1.068,.017,.014],.005);
    m.case(boxColor,worn,[j*.507,.058,.29],[.034,.111,.581],.013);
    m.case(0x5d5648,worn,[j*.456,.064,.301],[.073,.126,.658],.014);
    m.tube(steel,metal,[j*.411,.073,.607],[j*.297,.073,.607],.027);
    m.box(0x9c9066,worn,[j*.351,.048,.615],[.081,.088,.02]);
    for(let x of [-.038,.038])screw(m,.351*j+x,.088,.632,.007);
    for(let z of [.098,.533])m.tube(0x444039,rubber,[-.43,.052,z],[.429,.052,z],.018);
  }
  m.sign('armory',[0,.046,.276],.761,.13,[PI/2,0,0]);
  m.sign('colors-alamo',[-.31,.116,.32],.214,.134,[-PI/2,0,0]);
  m.sign('shut',[0,.068,.608],.254,.071);
  fasten(m,[0,.069,.61],.127,.034,.005);
}
function keeper(m,side){
  m.case(0x453a32,metal,[side*.351,.018,.063],[.075,.223,.024],.009);
  m.case(0x9f3d1e,metal,[side*.351,.018,.079],[.053,.163,.017],.007);
  for(let y of [-.048,.085])screw(m,side*.351,y,.089,.006);
  for(let x of [-.033,.033])m.tube(steel,bright,[side*.351+x,.133,-.009],[side*.351+x,-.011,.075],.006);
  m.tube(steel,worn,[side*.351-.043,.135,-.015],[side*.351+.044,.135,-.015],.009);
}
function closeHand(){
  // The shot is a mechanical insert. Reuse the actual articulated patrol
  // castings on the lid and extend only the arm beyond the edge of frame.
  const k=new Forge(true),p=profiles.patrol;
  glove(k,p,1,[0,0,0]);segment(k,p,1,[0,36,0],[0,0,0],true);
  k.tube(blackIron,rubber,[0,36,0],[0,74,-6],6.9,7.8);
  k.oval(steel,metal,[0,36,0],[9.61,8.7,9.52]);
  return model(k.bake(new T.MeshStandardMaterial(),'Armory insert'));
}
export function lock(s){
  s.light={sun:[-.26,.711,.33],power:[.026,.026,.026],sky:[.003,.007,.009],
    horizon:[.006,.011,.019],fill:[.054,.086,.141],bounce:[.035,.021,.014],weather:0,
    fog:.077,air:[.086,.089,.093],dust:.023,ao:.311};
  s.at(m=>{
    for(let j=-6;j<=5;j++)m.like(surface.wood,()=>m.case(j%3?0x58402b:0x443931,cloth,
      [0,-.037,j*.17],[3.19,.076,.169],.004));
    for(let i=-2;i<=2;i++){
      m.case(0x4a5349,worn,[i*.84,.415,-1.006],[.814,2.218,.526],.039);
      m.case(0x363839,worn,[i*.84,.57,-.723],[.713,1.794,.068],.02);
      m.sign('chapter',[i*.84,.438,-.687],.331,.095);
      for(let j=0;j<11;j++)m.box(blackIron,metal,[i*.84,.673+j*.036,-.681],[.47,.018,.015]);
    }
    for(let j of sides){
      m.tube(blackIron,metal,[.746*j,-.076,-.391],[.746*j,.93,-.391],.017);
      m.box(0xc98248,glow(4.12),[.746*j,.511,-.391],[.027,.391,.042]);
      m.tube(steel,metal,[j*.623,.074,-.236],[j*.623,.074,.128],.067);
      m.tube(brass,copper,[j*.623,.074,.126],[j*.623,.074,.217],.033);
      m.disc(0x351e12,worn,[j*.623,.074,.224],.036,.017);
    }
  });
  s.at(bin);
  // The hinge falls under acceleration, bounces, then both catches pull
  // the seal home. Bottoms at 37.67 s on the slam in the sound print.
  const jolt=f=>Math.max(0,f.t-2.833);
  const drop=f=>smooth((f.t-2.083)*1.334);
  const hinge=f=>transform([0,.306,-.289],
    [-1.347*(1-Math.pow(drop(f),2))-.066*Math.abs(sin(39*jolt(f)))*Math.exp(-12*jolt(f)),0,0]);
  s.at(lid,hinge);
  s.at(closeHand(),stack(hinge,f=>transform([.213,.286+.43*smooth((f.t-3.111)*1.93),
    .443-.112*smooth((f.t-3.14)*1.87)],[-.231,-.92,-.1],.01)));
  for(const j of sides){
    const a=prop(m=>keeper(m,j));
    s.at(a,({t})=>transform([0,.221,.331],[-.986*(1-smooth((t-3.13-j*.053)*2.669)),0,0]));
  }
  s.lamp(lampAt([-.546,.756,.394],[.786,1.47,1.893],1.71,.21));
  s.lamp(lampAt([.672,.84,-.271],[2.34,1.009,.32],2.51,.37));
  s.lamp(lampAt([.091,.579,.77],[.719,.45,.207],1.61,.29));
  s.lamp(lampAt([-.731,.588,-.328],[1.296,.497,.17],.91,.129,0,.3));
  s.shot=f=>{
    const {u,t}=f;
    const shake=sin(121*jolt(f))*.023*Math.exp(-10.3*jolt(f));
    const k=smooth(u*.756+.098),reserve=smooth((t-2.539)*1.27);
    return {eye:[-.481+.942*k+.071*reserve,.792-.296*k-.107*reserve+shake,1.169+.134*k-.213*reserve],
      aim:[.064-.131*u,.395+.061*cos(3*u)-reserve*.095,.093+reserve*.184],
      angle:52.716+2.653*k+4.92*reserve,focus:1.234+.015*u-.401*reserve,roll:.077-.097*u+shake,
      aperture:.0041,temperature:-.096,exposure:1.34,crush:1.131,bloom:.197,flare:.197,grit:.018};
  };
}
