import * as T from '../../vendor/three.module.min.js';
import {ambient,surfaceTile} from './paint.mjs';
import {strict as assert} from 'node:assert';
import {writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const types=new Map([[Float32Array,5126],[Uint32Array,5125],[Uint16Array,5123],[Uint8Array,5121]]);
const width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
const le=(...ns)=>{const b=Buffer.alloc(ns.length*4);ns.forEach((n,i)=>b.writeUInt32LE(n,i*4));return b};
export function packer(name){
  const json={asset:{version:'2.0',generator:'Texas • Field crew'},scenes:[{name,nodes:[]}],scene:0,
    nodes:[],meshes:[],materials:[],skins:[],animations:[],textures:[],images:[],accessors:[],bufferViews:[],buffers:[]};
  const parts=[];let pos=0;
  const pad=n=>(4-n%4)%4;
  function data(buffer,target){
    const byteLength=buffer.byteLength,n=pad(byteLength);
    const view=json.bufferViews.push({buffer:0,byteOffset:pos,byteLength,target})-1;
    parts.push(Buffer.from(buffer.buffer,buffer.byteOffset,byteLength),Buffer.alloc(n));pos+=byteLength+n;
    return view;
  }
  function access(buf,type,options={}){
    const {target,normalized,bounds}=options;
    const w=width[type],count=buf.length/w;
    assert.ok(Number.isInteger(count)&&count>0);
    const entry={bufferView:data(buf,target),count,type,componentType:types.get(buf.constructor),normalized};
    if(bounds){
      entry.min=Array(w).fill(Infinity);entry.max=Array(w).fill(-Infinity);
      for(let i=0;i<buf.length;i++){
        assert.ok(Number.isFinite(buf[i]));
        const j=i%w;entry.min[j]=Math.min(entry.min[j],buf[i]);entry.max[j]=Math.max(entry.max[j],buf[i]);
      }
    }
    return json.accessors.push(entry)-1;
  }
  function texture(bytes,name){
    const source=json.images.push({name,bufferView:data(bytes),mimeType:'image/png'})-1;
    return json.textures.push({source,name})-1;
  }
  function finish(){
    json.buffers.push({byteLength:pos});
    const text=Buffer.from(JSON.stringify(json)),tail=Buffer.alloc(pad(text.length),32),n=text.length+tail.length;
    return Buffer.concat([le(0x46546c67,2,28+n+pos),le(n,0x4e4f534a),text,tail,le(pos,0x004e4942),...parts]);
  }
  return {json,access,texture,finish};
}
const uvAxes=[[1,2],[2,0],[0,1]];
function assembly(mode,paint,metal,emit){
  return {points:[],normals:[],tangents:[],uv:[],weights:[],joints:[],colors:[],indices:[],mode,paint,metal,emit,dict:new Map()};
}
// A detailed outfit uses a rigid pivot per part. A campaign uniform
// also has two weighted sections. Remap their local skeleton indices
// when both sections share a single glTF skin.
function appendWeights(q,geometry,index,fallback,mapping){
  if(!mapping){q.joints.push(fallback,0,0,0);q.weights.push(255,0,0,0);return}
  const {skinIndex,skinWeight}=geometry.attributes;
  const offset=index*4;
  let total=0,largest=0;
  const bytes=[];
  for(let j=0;j<4;j++){
    const n=Math.round(skinWeight.array[offset+j]*255);
    if(n>bytes[largest])largest=j;
    bytes.push(n);total+=n;
  }
  bytes[largest]+=255-total;
  for(let j=0;j<4;j++){
    const n=bytes[j];
    const b=n?mapping[skinIndex.array[offset+j]]:0;
    assert.ok(b>=0&&b<256&&n>=0&&n<=255);
    q.joints.push(b);q.weights.push(n);
  }
}
function extract(bones,worldSpace){
  const batches=new Map(),v=new T.Vector3(),d=new T.Vector3();
  for(const [bone,joint] of bones.entries())for(const m of joint.children){
    if(!m.isMesh)continue;
    const g=worldSpace?m.geometry.clone().applyMatrix4(m.matrixWorld):m.geometry;
    const {position:p,normal:n,color:c,finish:f}=g.attributes,tri=g.index.array;
    const origin=worldSpace?[0,0,0]:joint.userData.pivot;
    const ao=m.geometry.userData.ao;
    const mapping=m.isSkinnedMesh?m.skeleton.bones.map(j=>bones.indexOf(j)):null;
    for(const a of batches.values())a.dict.clear();
    for(let t=0;t<tri.length;t+=3){
      const i=tri[t],j=tri[t+1],k=tri[t+2];
      const mode=+f.getX(i).toFixed(3),metal=+f.getY(i).toFixed(3),paint=+f.getZ(i).toFixed(3),glow=+f.getW(i).toFixed(3);
      const emit=glow?[c.getX(i),c.getY(i),c.getZ(i)].map(x=>Math.min(1,+((x*glow).toFixed(3)))):null;
      const key=[mode,metal,paint,...(emit||[])].join('-');
      const a=v.fromBufferAttribute(p,j).sub(d.fromBufferAttribute(p,i)).clone();
      const b=v.fromBufferAttribute(p,k).sub(d.fromBufferAttribute(p,i));
      const cross=a.cross(b);
      if(cross.lengthSq()<1e-17)continue;
      const nx=Math.abs(cross.x),ny=Math.abs(cross.y),nz=Math.abs(cross.z);
      const side=nx>=Math.max(ny,nz)?0:ny>=nz?1:2;
      if(!batches.has(key))batches.set(key,assembly(mode,paint,metal,emit));
      const q=batches.get(key),[u,w]=uvAxes[side];
      for(const index of [i,j,k]){
        const code=index*3+side;
        let ix=q.dict.get(code);
        if(ix===undefined){
          ix=q.points.length/3;q.dict.set(code,ix);
          const xyz=v.fromBufferAttribute(p,index).toArray().map((x,i)=>x+origin[i]);
          q.points.push(...xyz.map(x=>.01*x));q.uv.push(xyz[u]/19,xyz[w]/19);
          d.fromBufferAttribute(n,index);
          if(d.lengthSq()<.00001)d.copy(cross);
          d.normalize();q.normals.push(d.x,d.y,d.z);
          v.set(0,0,0).setComponent(u,1);
          if(Math.abs(v.dot(d))>.999)v.set(0,0,0).setComponent(w,1);
          v.addScaledVector(d,-d.dot(v)).normalize();
          q.tangents.push(v.x,v.y,v.z,d.getComponent(side)>=0?1:-1);
          appendWeights(q,g,index,bone,mapping);
          const tone=q.emit?1.05:Math.min(1.26,ao[index]*1.16);
          const col=[c.getX(index),c.getY(index),c.getZ(index)];
          q.colors.push(...col.map(x=>Math.max(0,Math.min(255,Math.round(255*x*tone)))),255);
        }
        q.indices.push(ix);
      }
    }
  }
  return [...batches.values()];
}

function physical(q,pack,tiles,index){
  const {mode,paint,metal,emit}=q;
  const matName=emit?'Light':metal>.52?'Brushed alloy':metal>.25?'Enamel':mode>.8?'Woven cloth':paint>.25?'Leather':'Portrait';
  const images=tiles[metal>.22?'iron':'cloth'];
  const mat={name:matName+' '+(index+1),doubleSided:true,
    pbrMetallicRoughness:{metallicFactor:metal,roughnessFactor:mode,baseColorTexture:{index:images.paint}},
    normalTexture:{index:images.normal,scale:Math.max(.07,.85*paint)}};
  if(emit)mat.emissiveFactor=emit;
  return pack.json.materials.push(mat)-1;
}
function geometry(q,pack,material){
  const attr=(buf,type,normalized,bounds)=>pack.access(buf,type,{normalized,bounds,target:34962});
  const count=q.points.length/3;
  const attributes={POSITION:attr(Float32Array.from(q.points),'VEC3',false,true),
    NORMAL:attr(Float32Array.from(q.normals),'VEC3'),TANGENT:attr(Float32Array.from(q.tangents),'VEC4'),
    COLOR_0:attr(Uint8Array.from(q.colors),'VEC4',true),TEXCOORD_0:attr(Float32Array.from(q.uv),'VEC2'),
    JOINTS_0:attr(Uint8Array.from(q.joints),'VEC4'),WEIGHTS_0:attr(Uint8Array.from(q.weights),'VEC4',true)};
  const idx=count<65535?Uint16Array.from(q.indices):Uint32Array.from(q.indices);
  return {attributes,indices:pack.access(idx,'SCALAR',{target:34963}),material};
}
const meters=p=>p.toArray().map(x=>x*.01);
export function animation(pack,model,bones,name,duration,walking){
  const n=Math.ceil(duration*30),channels=[],samplers=[];
  const times=Float32Array.from({length:n+1},(_,i)=>duration*i/n);
  const input=pack.access(times,'SCALAR',{bounds:true});
  const tracks=bones.map(()=>({translation:[],rotation:[]}));
  for(let i=0;i<=n;i++){
    model.userData.pose(duration*i/n,walking);
    for(const [j,b] of bones.entries()){
      tracks[j].translation.push(...meters(b.position));
      tracks[j].rotation.push(...b.quaternion.toArray());
    }
  }
  for(const [node,track] of tracks.entries())for(const path of Object.keys(track)){
    const values=track[path],step=path==='rotation'?4:3;
    // An editor can leave a channel from the previous action active
    // when a second clip omits a constant transform. Key every joint in
    // both clips, including the static rests on a lifted foot or a grip.
    for(let i=0;i<step;i++)assert.ok(Math.abs(values[i]-values[values.length-step+i])<1e-6,'Clip seam at '+bones[node].name);
    const output=pack.access(Float32Array.from(values),'VEC'+step);
    const sampler=samplers.push({input,output,interpolation:'LINEAR'})-1;
    channels.push({sampler,target:{node,path}});
  }
  pack.json.animations.push({channels,samplers,name});
}
export function bind(model,pack){
  const {json}=pack;
  const bones=[];
  model.traverse(o=>{if(o.userData.pivot)bones.push(o)});
  assert.ok(bones.length>10&&bones.length<255);
  const inverse=[];
  for(const b of bones){
    const children=b.children.filter(o=>o.userData.pivot).map(o=>bones.indexOf(o));
    json.nodes.push({name:b.name,translation:meters(b.position),rotation:b.quaternion.toArray(),
      children:children.length?children:undefined});
    const m=new T.Matrix4().makeTranslation(...b.userData.pivot.map(x=>-.01*x));
    inverse.push(...m.toArray());
  }
  json.skins.push({name:model.name+' • rig',skeleton:0,joints:bones.map((b,i)=>i),
    inverseBindMatrices:pack.access(Float32Array.from(inverse),'MAT4')});
  return bones;
}
export async function exportFigure(model,file,skin=null){
  const pack=packer(model.name),{json}=pack;
  model.userData.pose(0,0);ambient(model);
  const bones=skin?skin(model,pack):bind(model,pack);
  const tiles={};
  for(const name of ['iron','cloth']){
    const {normal,paint}=surfaceTile(name);
    tiles[name]={normal:pack.texture(normal,name+' • detail'),paint:pack.texture(paint,name+' • wear')};
  }
  const groups=extract(bones,!!skin);
  let vertices=0,triangles=0;
  const primitives=groups.map((q,i)=>{
    vertices+=q.points.length/3;triangles+=q.indices.length/3;
    return geometry(q,pack,physical(q,pack,tiles,i));
  });
  json.meshes.push({name:model.name,primitives});
  json.nodes.push({name:model.name+' • costume',mesh:0,skin:0});
  json.scenes[0].nodes.push(0,bones.length);
  animation(pack,model,bones,'Watch',4,0);animation(pack,model,bones,'March',model.userData.cycle?.march??1.2,1);
  const bytes=pack.finish();await writeFile(file,bytes);
  return {name:model.name,vertices,triangles,joints:bones.length,materials:primitives.length,
    bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
}
