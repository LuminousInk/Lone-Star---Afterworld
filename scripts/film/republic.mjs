import {T,prop,transform,stack,sides,PI,TAU,cos,sin,dim,smooth,random,mix,surface,
  ivory,brass,blackIron,steel,worn,cloth,copper,leather,rubber,bright,metal,glow,lampAt,plume} from './soundstage.mjs';
import {evening,morning,night} from './prairie.mjs';
import {parapet,reunion,skyline,smokeStacks} from './town.mjs';
import {cast} from './cast.mjs';
import {flag} from './colors.mjs';

export async function rusk(s){
  const place=transform([-.23,0,0],[0,.396,0]);
  await cast(s,'t51',place,{
    pose:({t})=>[1.334+t,0],
    beat:(a,{u,t})=>{
      const glance=smooth((u-.127)*1.82);
      a.getObjectByName('Head').rotation.set(.142-.184*glance+.03*sin(1+t*1.52),
        -.413+.862*glance,.073-.071*glance);
      a.getObjectByName('Spine').rotation.y=-.07+.135*smooth((u-.062)*1.23);
    }
  });
  s.light={...evening,sun:[.355,.126,-1],power:[8.1,2.8,.75],horizon:[.71,.297,.08],
    sky:[.018,.047,.081],air:[.61,.27,.095],fill:[.251,.32,.48],
    bounce:[.195,.107,.07],weather:.77,seed:8345,fog:.017,stars:.28,dust:.65};
  s.shot=({u})=>({eye:[-.832+u*1.193,1.193+u*.127,2.77-u*.427],
    aim:[.082,1.68-u*.059,0],angle:42-2.03*u,aperture:.0083,focus:2.733-u*.531,
    exposure:.842,crush:1.118,bloom:.307,temperature:-.043,grit:.019,flare:.51});
  s.lamp(lampAt([.27,2.07,1.85],[1.31,1.13,1.09],3.5,.35));
  s.lamp(lampAt([-1.9,1.6,-.55],[1.92,2.6,3.3],4,.67));
  s.smoke(({t})=>plume([3-t*.42,1.7,-6],[4.5,2,3.3],[.696,.42,.203],1.51,833));
  s.at(m=>parapet(m,28));
  skyline(s,{z:-123,level:-35,seed:72,amount:1,shine:.064,tall:.724});
  reunion(s,[29,-43,-127],.437);
  flag(s,'tex_bos',[1.428,0,-5.712],{width:2.268,height:3.087,yaw:.41,rags:.74,speed:1.074});
}
function docket(m){
  // Broad planks of a dispatch table and a red-gusset document wallet.
  for(let j=-2;j<=2;j++)m.like(surface.wood,()=>m.case(j%2?0x483126:0x4a3827,cloth,[0,.917,j*.293],
    [2.266,.071,.289],.008));
  for(let x of sides){
    m.box(steel,worn,[x*1.031,.9,0],[.084,.125,1.497]);
    for(let j=-2;j<=2;j++)m.bolt([x*1.031,.967,j*.293],.013,blackIron,[PI/2,0,0]);
    for(let z of sides)m.box(blackIron,worn,[x*.941,.46,z*.511],[.127,.963,.149]);
  }
  m.at([0,.962,-.131],[0,.129,0],()=>{
    m.case(0x401c15,leather,[0,0,0],[.764,.021,.521],.007);
    for(const side of sides){
      m.box(0xddcda7,cloth,[side*.179,.016,0],[.333,.017,.476]);
      m.sign(side<0?'charter':'articles',[side*.179,.025,0],.331,.47,[-PI/2,0,0]);
    }
    for(let i=-3;i<=3;i++)m.ring(brass,copper,[0,.026,i*.061],.0129,.00143);
  });
  m.at([.113,.958,.351],[0,-.12,0],()=>{
    m.box(0xaf8a58,cloth,[0,0,0],[.761,.009,.472]);
    m.sign('chart',[0,.006,0],.746,.463,[-PI/2,0,0]);
    for(const [x,z] of [[-.21,.021],[.011,-.039],[.19,-.061],[.263,.091],[.043,.146]]){
      m.tube(x<.16?0xb57d31:0x7d4030,copper,[x,.009,z],[x,.076,z],.021,.009);
      m.round(0xd2b559,bright,[x,.071,z],.014);
    }
  });
  for(let j=-1;j<=1;j++){
    m.disc(j===1?brass:steel,metal,[-.719+j*.059,.96,-.019+j*.032],.026,.014,[-PI/2,0,0]);
  }
  for(let side of sides){
    const x=side*.473,z=-.172;
    m.tube(0x322921,copper,[x,.962,z-.177],[x,.962,z+.177],.007);
    for(let j of [-.149,.123,.131])m.tube(brass,bright,[x,.962,z+j],[x,.962,z+j+.005],.008);
    m.tube(steel,metal,[x,.962,z+.177],[x,.962,z+.216],.008,.001);
  }
}
function wind(s,c=[.721,.418,.247]){
  for(let j=0;j<5;j++)s.smoke(({t})=>plume([t*.61-6+12*cos(j*2.91),2.046+sin(j*4.32),-3.78-3.271*j],
    [8.163,2.25,5.31],c,.32,j*33.193));
}
export async function parley(s){
  s.light={...evening,sun:[-.18,.094,-1],power:[5.38,2.21,.96],horizon:[.875,.393,.152],
    sky:[.019,.084,.176],air:[.67,.279,.087],fill:[.246,.371,.511],
    bounce:[.21,.15,.095],weather:.62,seed:8345,fog:.0112,stars:.28,dust:.591};
  s.at(m=>parapet(m));
  s.at(docket,transform([0,0,-.24]));
  const blink=({u})=>smooth((u-.18)*2.27);
  await cast(s,'t51',transform([-1.224,0,-1.694],[0,.82,0]),{
    pose:({t})=>[t+1.2,0],
    beat:(a,f)=>{
      const g=blink(f);
      a.getObjectByName('Head').rotation.set(.29-.354*g,.049+.51*g,.014-.07*g);
      a.getObjectByName('Spine').rotation.x=.071-.063*g;
    }
  });
  await cast(s,'marshal',transform([1.086,0,-1.688],[0,-.946,0]),{
    pose:({t})=>[t+.5,0],
    beat:(a,f)=>{
      const g=blink(f);
      a.getObjectByName('Head').rotation.set(.023+.23*sin(f.u*PI),-.42+.16*g,.08-.127*g);
      a.getObjectByName('Spine').rotation.y=-.08-.083*g;
    }
  });
  flag(s,'tex_bos',[-3.971,0,-4.717],{width:2.723,height:3.163,yaw:.53,seed:53});
  flag(s,'lon_star',[1.744,0,-5.59],{width:2.59,height:3.056,yaw:-.67,seed:91});
  skyline(s,{level:-29,seed:486,amount:1,shine:.043,z:-141,tall:.739});
  wind(s);
  s.lamp(lampAt([.019,1.67,.77],[1.2,.884,.572],4.413,.69));
  s.lamp(lampAt([2.616,2.43,-.026],[.74,1.12,1.639],3.5,.55));
  s.lamp(lampAt([-.971,1.569,-.59],[.434,.192,.05],1.33,.29));
  s.shot=({u})=>{
    const q=smooth(u*1.133);
    return {eye:[-.734+.996*u,1.316+.136*sin(u*3.32),.817+2.19*q+.143*u],
      aim:[.171-.11*q,1.028+.46*q,-.498-.982*q],
      angle:56.11-1.43*u,roll:-.02+.019*q,aperture:.013,
      focus:1.416+3.234*smooth((u-.003)*1.594),
      temperature:-.091,grit:.018,bloom:.275,flare:.47,crush:1.182,exposure:.733};
  };
}

export async function dallas(s){
  s.light={...evening,sun:[.182,.145,-1],power:[7.96,3.02,.78],horizon:[.811,.312,.08],
    sky:[.012,.062,.127],air:[.747,.276,.093],fill:[.173,.24,.39],bounce:[.231,.124,.07],
    fog:.0034,seed:645,weather:.686,dust:.81,sunSize:.061};
  s.at(m=>parapet(m,36));
  // The roof sits forty metres above a continuous city floor.
  s.at(m=>{
    m.box(0x624d3d,cloth,[0,-57,-245],[2200,34,900]);
    const r=random(521);
    for(let i=0;i<191;i++){
      const h=5+r()*24;
      m.box([0x756657,0x493d35,0x483632][i%3],worn,[184*r()-92,-42+.5*h,-68-r()*191],
        [6+14*r(),h,8+9*r()],[0,r()*.48,0]);
    }
  });
  skyline(s,{z:-296,level:-39,seed:311,amount:2,shine:.047,tall:1.05,damage:.61});
  skyline(s,{z:-159,level:-34,seed:9,amount:2,shine:.027,tall:.517});
  reunion(s,[10,-40,-168],.471);
  smokeStacks(s,637,8,{z:-159,y:-34,width:291,height:74,c:[.191,.147,.092]});
  flag(s,'tex_bos',[-3.971,0,-7.417],{width:2.723,height:3.163,yaw:.53,seed:53});
  flag(s,'lon_star',[1.744,0,-8.29],{width:2.59,height:3.056,yaw:-.67,seed:91});
  wind(s);
  s.shot=({u})=>({eye:[-.17+.764*u,1.771+2.343*u,-1.931-4.112*u],aim:[.346,2.237+3.234*u,-16.88],
    angle:70.83+1.19*u,aperture:.014,focus:6.393+78.29*smooth((u-.14)*1.217),roll:.011-.014*u,
    temperature:-.078,grit:.014,bloom:.27,flare:.431,crush:1.189,exposure:.717});
}
