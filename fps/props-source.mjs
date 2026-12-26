import {writeFileSync} from 'node:fs';
import {firearm} from '../src/render/figures/arms.mjs';
import {Sculpt} from '../src/render/figures/sculpt.mjs';
import {vaultWheel} from '../src/render/vault-wheel.mjs';
import {truck} from '../src/render/truck.mjs';
import {Kit} from '../src/render/miniatures.mjs';
import * as T from '../vendor/three.module.min.js';

function save(name,k,scale){
 const chunks=[],bufferViews=[],accessors=[];
 let size=0;
 function attr(data,index=false){
   if(!data.every(Number.isFinite))throw Error(name);
   const values=index?new Uint32Array(data):new Float32Array(data);
   const a={bufferView:chunks.length,componentType:index?5125:5126,count:index?data.length:data.length/3,type:index?'SCALAR':'VEC3'};
   if(!chunks.length){
     const bounds=new T.Box3().setFromArray(values);
     a.min=bounds.min.toArray();a.max=bounds.max.toArray();
   }
   bufferViews.push({buffer:0,byteOffset:size,byteLength:values.byteLength});
   chunks.push(Buffer.from(values.buffer));size+=values.byteLength;
   return accessors.push(a)-1;
 }
 const attributes={POSITION:attr(k.p.map(x=>x*scale)),NORMAL:attr(k.n),COLOR_0:attr(k.c.map(x=>Math.min(1,Math.max(0,x))))};
 const primitive={attributes,indices:attr(k.tri,true),material:0};
 const doc={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name}],meshes:[{primitives:[primitive]}],
 materials:[{pbrMetallicRoughness:{metallicFactor:.38,roughnessFactor:.64}}],accessors,bufferViews,buffers:[{byteLength:size}]};
 const str=JSON.stringify(doc),json=Buffer.from(str.padEnd(Math.ceil(str.length/4)*4));
 const words=(...a)=>Buffer.from(new Uint32Array(a).buffer);
 writeFileSync('fps/props/'+name+'.glb',Buffer.concat([words(0x46546c67,2,28+json.length+size,json.length,0x4e4f534a),json,words(size,0x004e4942),...chunks]));
}
for(const laser of [false,true]){
 const k=new Sculpt();firearm(k,{laser,loaded:true});save(laser?'laser':'scrap',k,.01);
}
const door=new Sculpt();vaultWheel(door);save('vault-25',door,.02);
for(const kind of ['water','ammo','cargo']){
 const k=new Sculpt(),body=new Kit(),wheels=truck(body,Kit,0x827354,kind);
 for(const group of [body.finish(),...wheels]){
  group.updateMatrixWorld();
  for(const mesh of group.children)for(let i=0;i<mesh.count;i++){
   const m=new T.Matrix4(),c=new T.Color();
   mesh.getMatrixAt(i,m);mesh.getColorAt(i,c);
   k.frame.copy(mesh.matrixWorld).multiply(m);k.put(mesh.geometry,c);
  }
 }
 save(kind, k, 32);
}

// Shadows and relief come from runtime shaders. Keep the underlying vertex colors.
import {motorPool} from '../src/render/motorpool.mjs';
import {capitalDome} from '../src/render/rotunda.mjs';
import {airstrip} from '../src/render/airstrip.mjs';
import {chapel} from '../src/render/mission.mjs';
import {regionalOffice} from '../src/render/headquarters.mjs';
import {market} from '../src/render/exchange.mjs';
import {stream} from '../src/render/understory.mjs';
Sculpt.prototype.assemble=function(){this.position=new T.Vector3();return this};
for(const [id,build] of Object.entries({hood:motorPool,austin:capitalDome,dyess:airstrip,alamo:chapel,'fort-worth':regionalOffice,abilene:market})){
 const extra=[];
 build({extra,h:()=>0,lamps:[],moves:[],traffic:[],rock:()=>{},rand:stream(25)});
 const base=extra.pop();
 for(const part of extra){
  const offset=part.position.multiplyScalar(1000).toArray(),start=base.p.length/3;
  part.p.forEach((x,i)=>base.p.push(x+offset[i%3]));
  part.tri.forEach(i=>base.tri.push(i+start));
  for(const attr of ['c','n'])part[attr].forEach(x=>base[attr].push(x));
 }
 save(id,base,.065);
}

import {Forge} from '../src/render/figures/atelier/forge.mjs';
import {coil,terminal} from '../src/render/figures/atelier/companions/ranger-coil.mjs';
import {sixgun} from '../src/render/figures/atelier/companions/sixgun.mjs';
import {shotgun} from '../src/render/figures/atelier/gauntlets.mjs';
for(const [id,build] of Object.entries({coil,terminal,sixgun,shotgun,'short-revolver':(k,p)=>sixgun(k,p,true,true)})){
 const k=new Forge();
 build(k,[0,0,0]);
 save(id,k,.01);
}
