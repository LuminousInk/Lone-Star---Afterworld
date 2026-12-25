// A single skinned draw for a street or a distant marker. The pieces below
// share the full characters' centimetre scale, hand constraints and heel roll.
// Pose all roots in their common bind space before moving them along paths.
import * as T from '../../../vendor/three.module.min.js';
import {Sculpt,metal,cloth,leather,rubber,paint,skin,lens,v,PI,sin,cos} from './sculpt.mjs';
import {fitArms} from './carry.mjs';
import {distantScars} from './scarred.mjs';
import {plant} from './atelier/stride.mjs';

const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.17,roughness:.72});
material.userData.keep=true;
const ball=new T.SphereGeometry(1,7,5),steel=0x86877f,iron=0x434742,black=0x222522;
const hide=0x694128,sole=0x372923,cream=0xf4d499;
const side=[-1,1];

function costume(k,kit,bind){
  const {linen,scarf,paintwork,skinTone,armed,mutant,heavy,cover,color,hood,medic}=kit;
  const breadth=mutant?1.18:heavy?1.13:kit.female?.9:1;
  const shell=heavy?paintwork:linen;
  const oval=(c,f,p,r)=>k.put(ball,c,f,p,undefined,r);
  const span=draw=>{const first=k.p.length/3;draw();return [first,k.p.length/3]};
  const root=bind(null,'Root',v([0,0,0]));
  const belt=span(()=>{
    oval(linen,cloth,[0,88,0],[19,11,13]);
    k.tube(hide,leather,[0,90,0],[0,98,0],20,19);
    for(const s of side)k.box(s<0?hide:sole,leather,[s*12,91,13],[10,11,6]);
    k.box(steel,metal,[0,94,18],[6,6,2]);
  });
  const hips=bind(root,'Pelvis',v([0,92,0]),[belt]),legs=[];
  for(const s of side){
    const tag=s<0?'.R':'.L';
    const a=[s*10,90,0],b=[s*14,50,4],c=[s*15,10,0];
    const thigh=bind(hips,'Hip'+tag,v([s*10,-2,0]),[span(()=>{
      k.tube(linen,cloth,a,b,12,8,7);
      k.box(heavy?shell:hide,leather,[s*20,73,2],[7,15,13]);
      oval(heavy?steel:iron,metal,b,[9,9,10]);
    })]);
    const shin=bind(thigh,'Knee'+tag,v([s*4,-40,4]),[span(()=>{
      k.tube(heavy?iron:sole,leather,b,c,8.5,7,7);
      k.tube(heavy?shell:hide,paint,[s*14,43,4],[s*14.6,23,1],9.3,8.2,7);
    })]);
    const ankle=bind(shin,'Ankle'+tag,v([s,-40,-4]),[span(()=>{
      k.box(black,rubber,[s*15,2,4.5],[16,4,29]);
      oval(heavy?iron:sole,leather,[s*15,9,2],[8.7,8.7,15.7]);
    })]);
    legs.push({s,thigh,shin,ankle,support:a=>10*cos(a)+(a>0?19:-10)*sin(a)});
  }
  const vest=span(()=>{
    k.form(linen,cloth,[[94,17,13],[118,18,14],[139,22,15],[148,21,12],[152,10,8]],.79,null,8);
    if(heavy||mutant)k.form(paintwork,paint,[[115,19,15],[136,24,19],[147,21,15]],.67,null,8);
    k.edge(hide,leather,[-17,103,14],[16,146,16],6,4);
    k.box(heavy?iron:hide,leather,[0,125,-17],[31,39,13]);
    k.tube(medic?cream:linen,cloth,[-19,145,-17],[19,145,-17],6.6,6.6,7);
    if(medic)for(const size of [[5,18,1],[19,5,1]])k.box(0xa83225,paint,[0,125,-24],size);
    k.box(color,paint,[9,133,heavy?19:15],[11,8,2]);
    k.tube(heavy?iron:scarf,heavy?metal:cloth,[0,147,2],[0,157,2],17,12);
  });
  const spine=bind(root,'Chest',v([0,100,0]),[vest]);
  const neck=bind(spine,'Neck',v([0,53,0]),[span(()=>{
    // The smallest helmets keep the brow, breathing ports and two swept
    // tubes. This remains one draw per group at less than 1,800 faces each.
    if(heavy){
      const pale=kit.armor==='t51';
      const face=pale?0xc7ba99:shell;
      oval(shell,metal,[0,169,1],[14,16,14]);
      k.form(face,metal,[[151,6,5,14],[156,11,8,11],[165,12,7,9],[173,13,5,9]],.74,null,9);
      k.box(black,metal,[0,167,15],[23,3.37,6]);
      k.tube(steel,metal,[0,155,18],[0,155,23],4.6,4.6,7);
      k.tube(0xc99244,lens,[pale?-6:0,178,10],[pale?-6:0,178,15],2.71,2.71,6);
      for(const j of side){
        k.tube(iron,metal,[j*3,155,19],[j*16,155,12],2.6,2.7,5);
        k.tube(iron,metal,[j*16,155,12],[j*13,160,0],2.7,2.48,5);
      }
      return;
    }
    const raised=mutant&&cover==='welding';
    const mask=(cover==='welding'&&!raised)||cover==='pressure';
    const brim=kit.cowboy&&!cover||cover==='derby';
    const cap=cover==='cap'||cover==='beret';
    const hat=cover==='hardhat'?0xc98530:cap||brim?hide:shell;
    if(mutant&&!mask)k.at([0,169.271,3.314],[0,0,0],()=>distantScars(k,kit),[1.119,1.074,1.103]);
    else oval(mask?iron:skinTone,skin,[0,166,4],[12,14.5,12]);
    if(hood||mask||cover==='wrap'){
      oval(hat,cloth,[0,169,-1],[14,16,13]);
      k.tube(scarf,cloth,[0,154.5,5],[0,163,6],11,12);
    }else if(!mutant||cover)oval(hat,cloth,[0,175,2],[13.4,8.9,13]);
    if(brim||cap||cover==='hardhat'){
      const r=brim?22:14;
      k.tube(hat,leather,[0,172,cap?8:2],[0,174,cap?8:2],r,r,8);
    }
    if(raised){
      k.box(0x914226,paint,[0,189,5],[28,7,28],[-.156,0,0]);
      k.box(black,metal,[0,193,4],[20,4,9],[-.156,0,0]);
      k.box(0xe36225,lens,[0,195.41,4],[17,1,3.6],[-.156,0,0]);
    }
    if(mask||(!kit.worker&&!mutant)){
      k.box(black,metal,[0,168,14],[23,7,7]);
      for(const s of side)k.box(color,lens,[s*5.7,168,18],[8,3.5,1]);
    }
    if(cover==='receiver'||cover==='broadcast'){
      k.tube(steel,metal,[13,165,0],[15,190,0],1.5,1,5);
      for(const s of side)oval(iron,metal,[s*13,168,2],[4,7,7]);
    }
  })]);
  const origin=[-14,116,26],sides=[];
  for(const j of side){
    const shoulder=[(heavy?29:22)*j,142,1.6],elbow=armed?[j*(heavy?35:31),113,4]:[j*(heavy?34:28),112,-3];
    const wrist=armed?(j>0?[19,121,22]:[-15,109,22]):[j*24,89,8];
    const upper=span(()=>{
      k.tube(linen,cloth,shoulder,elbow,9.5,6.9,6);
      if(!heavy)oval(j===1&&!kit.worker?paintwork:linen,paint,shoulder,[10.5,10,11]);
      else{
        k.at([j*34,145,1],[0,0,-j*.35],()=>{
          k.form(paintwork,metal,[[-12,17,18],[-9,20,19],[6,17,17],[15,9,10],[17,2,2]],.82,null,8);
          k.tube(0xb97d2c,lens,[-j*4,-5,15],[-j*4,-5,20],4,4,6);
        });
      }
    });
    const fore=span(()=>{
      oval(iron,metal,elbow,[7.7,7.5,7]);
      k.tube(heavy?iron:hide,leather,elbow,wrist,8,5.8,6);
    });
    const glove=span(()=>oval(kit.worker?skinTone:sole,leather,wrist,[7,7.2,6]));
    sides.push({j,shoulder,elbow,wrist,upper:[upper],fore,glove});
  }
  const gun=!armed?null:span(()=>{
    k.at(origin,[0,0,.36],()=>{
      k.box(black,metal,[19,0,0],[94,5,5]);
      k.box(kit.laser?iron:hide,paint,[14,0,0],[48,10,9]);
      k.box(sole,leather,[-22,0,0],[21,11,7]);
      k.box(steel,metal,[65,0,0],[8,7,7]);
      k.box(iron,metal,[12,-9,0],[8,13,6],[0,0,.19]);
      k.box(kit.laser?0xdc5134:steel,paint,[9,6.5,0],[18,5,5]);
    });
  });
  const move=fitArms({origin,sides,gun},kit,spine,bind);
  const amplitude=heavy?.74:.94;
  function pose(time=0,w=0){
    const a=time*2*PI/1.2,b=time*PI/2,s=w*sin(a),idle=(1-w)*sin(b);
    hips.position.set(-w*1.4*cos(a),92,0);
    hips.rotation.set(0,-.086*s,-.032*s);
    if(w)plant(hips,legs,a,w,amplitude,heavy);
    else for(const {thigh,shin,ankle} of legs){
      thigh.quaternion.identity();shin.quaternion.identity();ankle.quaternion.identity();
    }
    spine.position.copy(hips.position);spine.position.y+=8;
    spine.rotation.set(.018+.016*idle+.062*w,-.073+.026*idle+.12*s,-.014+.031*s);
    neck.rotation.set(-.027+.025*(1-w)*cos(b),.21+.128*idle-.097*s,.038-.013*s);
    move(time,w);
  }
  return {root,pose,breadth,amplitude};
}

export function people(styles){
  const k=new Sculpt(false),bones=[],spans=[],roots=[];
  const actors=styles.map((kit,i)=>costume(k,kit,(parent,name,offset,parts=[])=>{
    const joint=new T.Bone();
    joint.name=(styles.length===1?'':i+'/')+name;
    joint.position.copy(offset);
    if(parent)parent.add(joint);else roots.push(joint);
    for(const [first,last] of parts)spans.push({first,last,index:bones.length});
    bones.push(joint);
    return joint;
  }));
  const geometry=k.bake(material).geometry;
  geometry.deleteAttribute('finish');
  const count=geometry.attributes.position.count;
  const index=new Uint16Array(count*4),weight=new Float32Array(count*4);
  for(const part of spans)for(let i=part.first;i<part.last;i++){
    index[4*i]=part.index;weight[4*i]=1;
  }
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(index,4));
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4));
  const mesh=new T.SkinnedMesh(geometry,material);
  mesh.name=styles.length===1?'Field figure':'Street traffic';
  mesh.userData.owned=true;mesh.userData.actors=actors;
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.add(...roots);mesh.bind(new T.Skeleton(bones));
  for(const a of actors){a.root.scale.x=a.breadth;a.pose()}
  mesh.userData.pose=actors[0].pose;
  mesh.userData.style=styles[0];
  mesh.boundingSphere=new T.Sphere(v([0,92,0]),135);
  return mesh;
}
