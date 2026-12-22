import {banner,weatheredMetal} from './banners.mjs';
import * as T from '../../vendor/three.module.min.js';
import {ORIGINS,REGIONS,isMutant} from '../sim/canon_texas.mjs';
import {height} from './geo.mjs';
import {centers,onLand,worldPoint} from './texas_mesh.mjs';

const box=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,12),
  cone=new T.CylinderGeometry(.045,1,1,10),stone=new T.DodecahedronGeometry(1,0),
  ball=new T.SphereGeometry(1,10,8),disc=new T.CylinderGeometry(1,1,1,32);
export const surface=weatheredMetal();
export const lit=new T.MeshBasicMaterial({toneMapped:false});
const up=new T.Vector3(0,1,0),tmp=new T.Object3D();
const rust=0xa74927,iron=0x424640,sand=0xd4aa6d,bone=0xf4d9a2,dark=0x242528,brick=0x81563c,plate=0x767663;
const tau=2*Math.PI;
function random(seed){let n=seed|0;return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
// Parts of a miniature with shared geometry and finish travel in one draw call.
export class Kit{
  constructor(){this.parts=new Map();this.flags=[]}
  add(geo,color,x,y,z,w,h,d,rot=[0,0,0],emissive=false){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
    if(rot.isQuaternion)tmp.quaternion.copy(rot);else tmp.rotation.set(...rot);
    tmp.updateMatrix();
    const key=geo.uuid+emissive;
    if(!this.parts.has(key))this.parts.set(key,{geo,emissive,parts:[]});
    this.parts.get(key).parts.push([tmp.matrix.clone(),new T.Color(color)]);
  }
  block(...a){this.add(box,...a)}
  cylinder(color,x,y,z,r,h,rot){this.add(tube,color,x,y,z,r,h,r,rot)}
  beam(color,a,b,w){
    const p=new T.Vector3(...a),q=new T.Vector3(...b),m=p.clone().lerp(q,.5);
    const rot=new T.Quaternion().setFromUnitVectors(up,q.clone().sub(p).normalize());
    this.block(color,m.x,m.y,m.z,w,p.distanceTo(q),w,rot);
  }
  finish(shadows=true){
    const g=new T.Group();
    for(const {geo,emissive,parts} of this.parts.values()){
      const mesh=new T.InstancedMesh(geo,emissive?lit:surface,parts.length);
      parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
      mesh.castShadow=shadows&&!emissive;mesh.receiveShadow=shadows&&!emissive;
      g.add(mesh);
    }
    for(const args of this.flags)banner(g,...args);
    return g;
  }
}
function beacon(group,x,y,z){
  const bulb=new T.Mesh(ball,new T.MeshBasicMaterial({color:0xff5315}));
  bulb.position.set(x,y,z);bulb.scale.setScalar(.007);bulb.userData.beacon=true;group.add(bulb);
}
function flag(k,x,z,h,color,w=.085){
  k.cylinder(iron,x,h*.5,z,.0032,h);
  k.add(ball,bone,x,h,z,.005,.005,.005);
  k.flags.push([x,h,z,w,color]);
}
// Town silhouettes are built from the same small kit of meshes, so each
// capital remains identifiable at a distance without a separate model file.
function landmark(k,id){
  if(id==='dallas'){
    // Reunion Tower
    k.cylinder(sand,.043,.18,-.062,.014,.32);
    k.add(ball,0xc88c46,.043,.33,-.062,.05,.052,.05);
    k.cylinder(iron,.043,.33,-.062,.051,.014);
    for(let i=0;i<9;i++){
      const a=tau*i/9;
      k.add(box,0xffdd93,.043+.05*Math.sin(a),.33,-.062+.05*Math.cos(a),.009,.006,.004,[0,a,0],true);
      k.beam(sand,[.043+.05*Math.sin(a),.343,-.062+.05*Math.cos(a)],[.043,.384,-.062],.003);
    }
  }else if(id==='austin'){
    // Rose granite dome and portico
    const stone=0xbd7354;
    k.block(stone,0,.089,-.015,.186,.135,.094);
    k.block(bone,0,.163,-.015,.19,.012,.101);
    for(let j=-3;j<=3;j++)k.cylinder(bone,.022*j,.099,.04,.006,.118);
    k.cylinder(0xba6243,0,.195,-.015,.063,.066);
    k.cylinder(bone,0,.23,-.015,.069,.01);
    k.add(ball,0xc36848,0,.228,-.015,.063,.082,.063);
    k.cylinder(bone,0,.32,-.015,.013,.045);k.add(cone,0x776b50,0,.351,-.015,.014,.022,.014);
    for(let j=0;j<12;j++)k.cylinder(0xf7c38a,.063*Math.sin(tau*j/12),.197,.063*Math.cos(tau*j/12)-.015,.004,.058);
  }else if(id==='san_antonio'){
    // A limestone mission frontage behind the fortified gate
    k.block(0xb9824c,0,.109,.101,.18,.164,.058);
    k.block(bone,0,.186,.101,.184,.015,.065);
    k.block(sand,0,.195,.101,.127,.027,.056);
    k.add(tube,bone,0,.203,.101,.036,.063,.036,[Math.PI/2,0,0]);
    k.block(0x33271a,0,.081,.134,.047,.087,.012);
    k.cylinder(0x392d20,0,.126,.134,.023,.012,[Math.PI/2,0,0]);
    for(const i of [-1,1]){
      k.block(dark,i*.065,.135,.131,.012,.035,.005);
      k.cylinder(bone,i*.038,.109,.14,.008,.155);
      k.block(sand,i*.038,.19,.14,.026,.012,.023);
    }
    k.block(rust,0,.204,.137,.021,.02,.004);
  }else if(id==='stockton'){
    // Vats, insulated pipes and a terminal shed
    for(const x of [-.068,.073]){
      k.cylinder(iron,x,.138,-.016,.059,.217);
      k.cylinder(plate,x,.249,-.016,.067,.015);
      k.add(tube,0x88c33b,x,.258,-.016,.06,.005,.06,[0,0,0],true);
      for(const y of [.071,.125,.21])k.cylinder(0x754c32,x,y,-.016,.062,.012);
      for(let i=-1;i<=1;i++)k.add(box,0xc4e958,x+.016*i,.162,.041,.007,.042,.007,[0,0,0],true);
      k.beam(sand,[x,.298,-.023],[x,.23,-.023],.012);
    }
    k.beam(plate,[-.068,.298,-.023],[.073,.298,-.023],.012);
    k.block(iron,0,.071,.103,.094,.095,.04);
    k.add(box,0xb3f768,0,.086,.125,.064,.035,.004,[0,0,0],true);
  }else if(id==='abilene'){
    for(const x of [.043,.116]){
      k.cylinder(plate,x,.135,-.074,.036,.216);
      k.cylinder(rust,x,.202,-.074,.037,.019);k.add(cone,0xb08d65,x,.26,-.074,.042,.04,.042);
    }
    for(const dx of [-1,1])k.beam(iron,[.083+.036*dx,.02,.048],[.083,.314,.048],.008);
    k.cylinder(plate,.083,.315,.056,.013,.04,[Math.PI/2,0,0]);
  }else if(id==='junction'){
    // A recessed vault entrance and six armored ribs.
    k.add(tube,iron,0,.123,-.013,.108,.141,.098,[Math.PI/2,0,0]);
    for(let i=0;i<6;i++){
      const a=tau*(i+.5)/12-Math.PI*.5;
      k.block(plate,.113*Math.sin(a),.124+.102*Math.cos(a),-.013,.048,.026,.167,[0,0,-a]);
    }
    for(const [c,r,z] of [[iron,.09,.07],[sand,.073,.078],[dark,.065,.088],[plate,.055,.094],[iron,.038,.101]]){
      k.cylinder(c,0,.125,z,r,.019,[Math.PI/2,0,0]);
    }
    for(let i=0;i<8;i++)k.add(ball,bone,.06*Math.sin(i*tau/8),.125+.06*Math.cos(i*tau/8),.104,.006,.006,.006);
    k.block(0x98ad53,0,.124,.113,.01,.056,.005);
    for(const i of [-1,1])k.add(ball,0xccd974,i*.013,.134,.114,.013,.022,.007,[0,0,-.77*i]);
    k.block(iron,0,.039,.108,.12,.03,.074);
    for(const i of [-1,1])k.add(box,0xdbfc81,i*.057,.198,.081,.025,.008,.014,[0,0,0],true);
  }else if(id==='houston'){
    for(const i of [-1,1]){
      const x=i*.05,h=i===1?.297:.242;
      k.block(0x495b5c,x,h/2,-.04,.077,h,.089);
      for(let j=.06;j<h;j+=.027)k.block(0xa99377,x,j,-.04,.082,.01,.093);
      k.block(rust,x,h+.01,-.04,.058,.02,.059);
      k.cylinder(plate,x,h+.034,-.04,.003,.065);
    }
  }
}
function windmill(){
  const k=new Kit();
  for(let i=0;i<14;i++){
    const a=i*tau/14;
    k.block(i%4===0?rust:bone,.048*Math.sin(a),.048*Math.cos(a),0,.018,.05,.005,[0,.26,-a]);
    k.beam(iron,[0,0,0],[.038*Math.sin(a),.038*Math.cos(a),0],.003);
  }
  const rotor=k.finish();rotor.position.set(.083,.315,.084);rotor.userData.rotor=true;
  return rotor;
}
function wreckage(k,id){
  if(id==='waco'){
    // Rail sleepers, two lengths of rusty rail and an overturned freight car.
    for(let i=-8;i<=8;i++)k.block(brick,i*.022,.016,.115,.011,.013,.094);
    for(const z of [.091,.137])k.block(iron,0,.026,z,.38,.009,.009);
    k.block(rust,.077,.067,.115,.132,.059,.074,[.58,.09,.03]);
    for(let i=0;i<8;i++)k.block(iron,.023+.015*i,.077,.148,.003,.061,.004,[.58,.09,.03]);
  }else if(id==='space'){
    // Shuttle-era exhibit with a skeletal service gantry
    const x=.121,z=-.047;
    k.cylinder(bone,x,.168,z,.026,.316);
    for(const y of [.057,.173,.275])k.cylinder(iron,x,y,z,.028,.022);
    k.add(cone,rust,x,.352,z,.026,.054,.026);
    for(const j of [-1,1])k.block(iron,x+.024*j,.061,z,.018,.063,.011,[0,0,j*.26]);
    for(const dx of [-1,1])k.block(rust,-.018+.029*dx,.155,-.092,.006,.31,.006);
    for(let i=0;i<8;i++){
      k.block(sand,-.018,.036*i,-.092,.064,.004,.009);
      k.beam(rust,[-.044,.036*i,-.092],[.012,.036*(i+1),-.092],.004);
    }
  }else if(id==='worth'){
    k.block(iron,-.029,.062,.105,.189,.122,.075,[0,.1,0]);
    k.cylinder(plate,-.024,.063,.147,.061,.021,[Math.PI/2,0,0]);
    for(let j=0;j<10;j++)k.block(sand,-.024+.057*Math.sin(j*tau/10),.063+.057*Math.cos(j*tau/10),.161,.015,.015,.012,[0,0,-j*tau/10]);
    k.cylinder(0x393e3a,-.024,.063,.161,.043,.013,[Math.PI/2,0,0]);
    k.cylinder(0xc17d29,-.024,.063,.17,.026,.007,[Math.PI/2,0,0]);
  }else if(id==='dyess'){
    k.block(plate,.043,.04,.132,.19,.035,.031,[.1,.16,.053]);
    k.block(0x81704b,.045,.043,.132,.071,.009,.202,[.103,.27,.1]);
    k.block(rust,.124,.072,.12,.028,.064,.008,[.13,.19,-.21]);
  }else if(id==='galveston'||id==='hood'){
    for(let j=0;j<3;j++){
      const x=.082*j-.082;
      k.cylinder(iron,x,.047,.1,.039,.092);
      k.cylinder(id==='hood'?0x717449:rust,x,.057,.1,.04,.049);
      k.cylinder(sand,x,.098,.1,.041,.008);
      if(id==='hood')k.block(iron,x,.088,.156,.013,.013,.104);
    }
  }else if(id==='sam'){
    k.block(bone,.014,.087,.116,.16,.124,.047);
    k.block(rust,.014,.092,.143,.068,.017,.005);k.block(rust,.014,.092,.143,.017,.068,.005);
  }
}
export function buildings(id,faction,built) {
  const color=ORIGINS[faction]?.color||'#cae3c4',k=new Kit(),rng=random(id.length*6221+id.charCodeAt(1));
  const capital=!!REGIONS[id].node||id==='stockton'||id==='junction';
  const radius=capital?.235:.173;
  k.add(disc,dark,0,-.003,0,radius,.034,radius);
  k.add(disc,0xb28b51,0,.016,0,radius*.988,.010,radius*.988);
  k.add(disc,brick,0,.022,0,radius*.91,.008,radius*.91);
  // Riveted perimeter, parapets and breaks for the road gates.
  for(let i=0;i<18;i++){
    const a=tau*i/18,x=Math.sin(a)*radius*.93,z=Math.cos(a)*radius*.93;
    if(i%9===0)continue;
    const h=built.includes('walls')?.088:.047;
    k.block(i%3?plate:iron,x,h*.5+.021,z,radius*.338,h,.014,[0,a,0]);
    k.block(i%3?brick:rust,x,h+.021,z,radius*.34,.007,.019,[0,a,0]);
    k.block(sand,x+.01*Math.sin(a),h*.55+.021,z+.01*Math.cos(a),.009,h*1.18,.013,[0,a,0]);
  }
  for(const j of [-1,1]){
    k.block(plate,.05*j,.068,radius*.91,.028,.09,.032);
    k.block(color,.05*j,.116,radius*.91,.039,.011,.043);
  }
  k.block(iron,0,.098,radius*.91,.095,.01,.022);
  const n=capital?13:6;
  for(let i=0;i<n;i++){
    if(id==='junction'&&(i<5||i>10))continue;
    const angle=tau*i/n,rad=radius*(.32+rng()*.42);
    const x=rad*Math.sin(angle),z=rad*Math.cos(angle),w=.032+rng()*.046,d=.038+rng()*.045;
    const h=.033+rng()*(z>0?.045:.118);
    k.block([sand,brick,plate,0x978870][i%4],x,.024+h/2,z,w,h,d);
    k.block(i%2?rust:iron,x,.026+h,z,w+.008,.011,d+.009);
    k.block(iron,x-.002,h+.04,z,.014,.024,.019);
    for(let y=.047;y<h+.012;y+=.023){
      k.block(0x372e25,x,y,z+d/2+.001,w*.7,.009,.002);
      k.add(box,0xffcf75,x+w*.12,y,z+d/2+.003,.008,.006,.002,[0,0,0],true);
    }
  }
  // Gabled workshop and chimney.
  k.block(sand,-.072,.065,.067,.094,.086,.082);
  for(const j of [-1,1])k.block(rust,-.072+j*.027,.112,.067,.061,.008,.095,[0,0,-j*.37]);
  k.block(dark,-.073,.052,.109,.042,.049,.003);
  k.cylinder(iron,-.096,.122,.044,.009,.105);
  k.cylinder(bone,-.096,.17,.044,.011,.009);
  // Stilted water tower with a striped steel tank, braces and conical roof.
  const tx=.099,tz=.057;
  for(const j of [-1,1])for(const l of [-1,1]){
    k.beam(iron,[tx+j*.035,.021,tz+l*.035],[tx+j*.022,.157,tz+l*.022],.006);
    k.beam(plate,[tx+j*.032,.042,tz+l*.032],[tx-j*.024,.135,tz+l*.024],.003);
  }
  k.cylinder(iron,tx,.155,tz,.053,.012);k.cylinder(bone,tx,.184,tz,.043,.057);
  k.cylinder(rust,tx,.181,tz,.045,.015);k.add(cone,0x587270,tx,.224,tz,.05,.026,.05);
  // Radio mast with a triangulated lattice, cross-bars and guy wires.
  const ax=-.057,az=-.101;
  for(const j of [-1,1]){
    k.beam(iron,[ax+j*.027,.022,az],[ax,.369,az],.005);
    k.beam(plate,[ax+j*.094,.026,az+.03],[ax,.285,az],.002);
  }
  for(let i=0;i<7;i++){
    const wid=.021*(1-i*.125);
    k.beam(i%2?bone:rust,[ax-wid,.077+i*.035,az],[ax+wid,.109+i*.035,az],.0035);
  }
  k.block(bone,ax,.317,az,.072,.005,.005);
  k.cylinder(rust,ax,.356,az,.004,.087);
  landmark(k,id);
  if(built.includes('workshop')){
    k.cylinder(iron,-.137,.111,.082,.012,.17);
    for(let j=0;j<3;j++)k.cylinder(rust,-.137,.139+j*.021,.012+.07,.013,.009);
  }
  if(built.includes('cistern'))k.cylinder(0x5896a7,.099,.197,.057,.044,.01);
  if(built.includes('farm'))for(let i=0;i<5;i++)k.block(0x919643,.011,.031,.07+i*.016,.05,.016,.009);
  if(id!=='junction')flag(k,.013,.029,.248,faction,.095);
  const g=k.finish();beacon(g,ax,.404,az);
  if(id==='abilene')g.add(windmill());
  return g;
}
export function ruin(id){
  const k=new Kit();
  for(let i=0;i<3;i++){
    const x=(i-1)*.073,z=(i%2)*.056,h=.112+i*.046;
    k.block(0x6e716a,x,h/2,z,.059,h,.056,[.07,.24,i%2?.13:-.16]);
    for(let j=0;j<4;j++){
      k.block(0x302d27,x+(j-1.5)*.005,.036+j*.03,z+.026,.038,.011,.01,[0,.24,-.08]);
      k.cylinder(rust,x+(j-2)*.012,h+.009,z,.002,.052);
    }
  }
  k.block(iron,-.084,.036,.044,.085,.088,.035);
  k.cylinder(plate,-.084,.044,.065,.035,.015,[Math.PI/2,0,0]);
  k.cylinder(rust,-.084,.044,.075,.015,.006,[Math.PI/2,0,0]);
  k.beam(iron,[.025,0,-.06],[.025,.17,-.06],.01);
  k.add(cone,sand,.02,.18,-.06,.066,.037,.066,[Math.PI-.35,.08,.59]);
  k.beam(rust,[.019,.18,-.06],[.06,.239,-.041],.004);
  wreckage(k,id);
  const rand=random(id.length);
  for(let i=0;i<22;i++)k.add(stone,i%2?plate:brick,rand()*.24-.12,.012,rand()*.18-.078,.025,.02,.026);
  return k.finish();
}
export function squad(faction,convoy,variant,bird=false){
  const k=new Kit(),color=ORIGINS[faction]?.color||'#f5bc46',mutant=isMutant(faction);
  if(convoy){
    k.block(iron,0,.03,0,.091,.03,.187);
    k.block(0xb36a29,0,.072,.044,.088,.074,.066);
    k.block(0x273334,0,.082,.059,.094,.029,.049);
    k.block(color,0,.102,.052,.1,.011,.065);
    k.block(rust,0,.058,.089,.08,.035,.045);
    k.block(plate,0,.066,-.045,.098,.068,.105);
    k.add(tube,0x927b54,0,.092,-.044,.048,.103,.025,[Math.PI/2,0,0]);
    for(const x of [-.05,.05])for(const z of [-.073,-.024,.063]){
      k.cylinder(dark,x,.028,z,.026,.017,[0,0,Math.PI/2]);
      k.cylinder(iron,x*1.22,.028,z,.012,.01,[0,0,Math.PI/2]);
    }
    for(const x of [-.027,.027])k.add(box,0xffecb0,x,.061,.111,.019,.013,.006,[0,0,0],true);
    flag(k,.043,-.073,.174,faction,.059);
  }else{
    k.add(disc,0x242523,0,.01,0,.097,.021,.097);
    k.add(disc,color,0,.022,0,.094,.008,.094);
    k.add(disc,0x5c543e,0,.029,0,.084,.01,.084);
    for(let i=0;i<13;i++){
      const a=i*tau/13;
      k.add(stone,i%2?plate:brick,.07*Math.sin(a),.034,.07*Math.cos(a),.007,.007,.009);
    }
    flag(k,-.068,-.045,.222,faction,.065);
  }
  const g=k.finish();
  if(!convoy&&bird){
    const body=new Kit();
    for(let i=-6;i<=6;i++){
      const a=i*.205,dx=Math.sin(a),dy=Math.cos(a);
      body.add(ball,0x8d5e3c,.04*dx,.106+.04*dy,-.036,.012,.05,.007,[-.35,0,-a]);
      body.add(ball,0xf6d592,.082*dx,.106+.082*dy,-.05,.01,.011,.006);
    }
    for(const i of [-1,1])body.beam(rust,[i*.012,.035,0],[i*.012,.105,0],.008);
    body.add(ball,0x53453c,0,.117,.004,.038,.042,.047);
    body.cylinder(0xb72c25,0,.158,.029,.012,.056);
    body.add(ball,0xc1c3ac,0,.188,.029,.015,.015,.017);
    body.add(cone,color,0,.188,.05,.008,.021,.008,[Math.PI/2,0,0]);
    g.userData.pawn=body.finish();g.add(g.userData.pawn);
  }else if(!convoy){
    const body=new Kit(),suit=mutant?0x7a864f:variant?0x967453:0x78807c;
    for(const j of [-1,1]){
      const x=j*.016;
      body.block(dark,x,.048,j*.008,.017,.031,.029);
      body.cylinder(iron,x,.085,j*.008,.012,.065);
      body.cylinder(suit,x,.063,j*.008,.0129,.035);
      body.cylinder(plate,x,.091,j*.008,.012,.03);
      body.add(ball,suit,j*.026,.148,0,.018,.016,.018);
      body.beam(iron,[j*.026,.148,0],[j*.034,.109,.017],.019);
      body.beam(suit,[j*.034,.109,.017],[j*.014,.124,.033],.016);
    }
    body.add(tube,suit,0,.123,0,.026,.056,.019);
    body.cylinder(iron,0,.103,0,.025,.013);
    body.block(rust,0,.129,-.021,.034,.042,.022);
    body.cylinder(color,0,.158,0,.018,.012);
    body.add(ball,mutant?0xa4ae68:variant?0xb38853:plate,0,.177,0,.017,.021,.018);
    if(variant&&!mutant)body.cylinder(0x735038,0,.187,0,.024,.005);
    body.block(dark,0,.179,.014,.029,.007,.011);
    body.block(color,0,.179,.019,.021,.004,.004);
    body.beam(iron,[-.049,.108,.029],[.055,.154,.033],.009);
    body.beam(rust,[-.019,.12,.029],[.02,.137,.033],.016);
    g.userData.pawn=body.finish();g.add(g.userData.pawn);
  }
  return g;
}
export function scatter(scene){
  const k=new Kit(),rand=random(43573),rock=new T.OctahedronGeometry(1);
  for(let i=0;i<5300;i++){
    const x=rand()*11.2-5.6,z=rand()*10.98-5.49;
    if(!onLand(x,z))continue;
    const y=height(x,z),h=.012+rand()**2*.036;
    if(Object.values(centers).some(([u,v])=>Math.hypot(x-u,z-v)<.23))continue;
    if(x>1.7&&z<2.4&&rand()<.74){
      const color=rand()<.5?0x324535:0x566037;
      k.block(0x553d28,x,y+h*.27,z,h*.093,h*.65,h*.093);
      for(let j=0;j<3;j++)k.add(cone,color,x,y+h*(.47+.33*j),z,h*(.43-j*.07),h*.81,h*(.43-j*.07));
    }else if(rand()<.15){
      k.block(0x6e7736,x,y+h/2,z,.009,h,.009);
      k.block(0x6a6e31,x+.009,y+h*.59,z,.019,.007,.007);
      k.block(0x737f45,x+.015,y+h*.71,z,.006,h*.33,.006);
    }else k.add(rock,rand()<.47?0x998153:0x645740,x,y+h*.17,z,h*.8,h*.62,h,[0,rand()*3,.3]);
  }
  scene.add(k.finish(false));
}
