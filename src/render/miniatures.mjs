import {reunion,addDetails,localDetails} from './settlements.mjs';
import {plinth} from './approach.mjs';
import {truck} from './truck.mjs';
import {banner} from './banners.mjs';
import {weatheredMetal} from './oxide.mjs';
import * as T from '../../vendor/three.module.min.js';
import {ORIGINS,REGIONS} from '../sim/canon_texas.mjs';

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
export function landmark(k,id){
  if(id==='dallas'){
    reunion(k);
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
export function windmill(){
  const k=new Kit();
  for(let i=0;i<14;i++){
    const a=i*tau/14;
    k.block(i%4===0?rust:bone,.048*Math.sin(a),.048*Math.cos(a),0,.018,.05,.005,[0,.26,-a]);
    k.beam(iron,[0,0,0],[.038*Math.sin(a),.038*Math.cos(a),0],.003);
  }
  const rotor=k.finish();rotor.position.set(.083,.315,.084);rotor.userData.rotor=true;
  return rotor;
}
export function wreckage(k,id){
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
    if(['junction','austin','san_antonio','stockton'].includes(id)&&(i<5||i>10))continue;
    if(i===0||i===n-1)continue;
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
  const depotOpen=!['junction','austin','san_antonio'].includes(id);
  if(depotOpen){
    k.block(sand,-.072,.065,.067,.094,.086,.082);
    for(const j of [-1,1])k.block(rust,-.072+j*.027,.112,.067,.061,.008,.095,[0,0,-j*.37]);
    k.block(dark,-.073,.052,.109,.042,.049,.003);
    k.cylinder(iron,-.096,.122,.044,.009,.105);
    k.cylinder(bone,-.096,.17,.044,.011,.009);
  }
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
  addDetails(k,radius,built.includes('walls'),depotOpen);
  localDetails(k,id);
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
export function squad(faction,convoy,cargo=null){
  let axles;
  const k=new Kit(),color=ORIGINS[faction]?.color||'#f5bc46';
  if(convoy){
    axles=truck(k,Kit,color,cargo);
    flag(k,.043,-.073,.188,faction,.059);
  }else{
    // Laminated steel, a thin strip of faction paint and a broken road
    // shoulder. Keep the centre flat at the common foot contact height.
    k.add(disc,0x242528,0,plinth-.029,0,.093,.044,.093);
    k.add(disc,0x454844,0,plinth-.008,0,.095,.007,.095);
    k.add(disc,color,0,plinth-.0042,0,.092,.004,.092);
    k.add(disc,0x544b3d,0,plinth-.002,0,.086,.004,.086);
    const rand=random(faction.length*371+faction.charCodeAt(0));
    for(let i=0;i<48;i++){
      const a=tau*rand(),r=.054+rand()*.027;
      const size=.0025+.0062*rand()**3;
      k.add(stone,[0x817c70,0x544b3d,brick,dark][i%4],r*Math.sin(a),plinth-.0004,r*Math.cos(a),
        size*(1.+rand()),size*(.36+.65*rand()),size,[rand()*.3,a,rand()*.22]);
    }
    for(let i=0;i<8;i++){
      const a=tau*(i+.5)/8;
      k.add(stone,0x98a191,.089*Math.sin(a),plinth-.002,.089*Math.cos(a),.0026,.0019,.0026);
    }
    flag(k,-.064,-.046,.214,faction,.061);
  }
  const g=convoy?k.finish():new T.Group();
  if(!convoy){g.userData.base=k.finish();g.add(g.userData.base)}
  if(axles){g.userData.axles=axles;g.add(...axles)}
  return g;
}
