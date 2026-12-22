// Optional drawing-style glTF. The same joints drive both layers. A second,
// reversed shell gives the contours physical width in a vanilla glTF viewer.
// No part of the model is a photograph or a camera-facing card.
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {makeRose} from '../../src/render/figures/atelier/rose/rig.mjs';
import {reference} from '../../src/render/figures/atelier/rose/illustration.mjs';
import {unit,T} from '../../src/render/figures/atelier/rose/forge.mjs';
import {packer,bind,animation} from './glb.mjs';

const out=process.argv[2]||'.work/crew/drawing';
const model=makeRose(undefined,true);
const pack=packer('Rose • Drawing'),{json}=pack;
const bones=bind(model,pack);
assert.equal(bones.length,22);
delete json.textures;delete json.images;
json.extensionsUsed=['KHR_materials_unlit'];
const mat=(name,color,doubleSided)=>({name,doubleSided,
  pbrMetallicRoughness:{baseColorFactor:color,metallicFactor:0,roughnessFactor:1},
  extensions:{KHR_materials_unlit:{}}});
json.materials.push(mat('Paint',[1,1,1,1],true),mat('Ink',[.01096,.00605,.01298,1],false));

const paint=[],outline=[],skin=[],weight=[],colors=[],faces=[],backs=[];
const normal=new T.Vector3(),p=new T.Vector3(),v=new T.Vector3(),d=new T.Vector3();
const lamp=new T.Vector3(-.62,.71,.31).normalize();
const meter=.01/unit;
const quant=x=>Math.max(0,Math.min(65535,Math.round(x*65535)));
for(const [bone,joint] of bones.entries())for(const m of joint.children){
  if(!m.isMesh)continue;
  const {position:pos,normal:n,color:c}=m.geometry.attributes;
  const origin=joint.userData.pivot,tri=m.geometry.index.array,remap=new Map();
  function vertex(i){
    if(remap.has(i))return remap.get(i);
    const index=paint.length/3;
    remap.set(i,index);
    skin.push(bone,0,0,0);weight.push(255,0,0,0);
    normal.fromBufferAttribute(n,i).normalize();p.fromBufferAttribute(pos,i);
    const x=(p.x+origin[0])*.01,y=(p.y+origin[1])*.01,z=(p.z+origin[2])*.01;
    paint.push(x,y,z);
    // Keep fine lettering and needle tips intact. Give the silhouette
    // just over one pixel of width in the supplied 958 × 1280 frame.
    const off=meter*1.055;
    outline.push(x+normal.x*off,y+normal.y*off,z+normal.z*off-.00024);
    const direct=lamp.dot(normal)*Math.sign(normal.z);
    const light=.951+.028*direct+.048*T.MathUtils.smoothstep(direct,.01,.036)+.015*T.MathUtils.smoothstep(direct,.65,.76);
    colors.push(quant(c.getX(i)*light+.0006),quant(c.getY(i)*light+.0006),quant(c.getZ(i)*light+.0006),65535);
    return index;
  }
  for(let t=0;t<tri.length;t+=3){
    const i=tri[t],j=tri[t+1],k=tri[t+2];
    p.fromBufferAttribute(pos,i);
    const a=v.fromBufferAttribute(pos,j).sub(p),b=d.fromBufferAttribute(pos,k).sub(p);
    if(a.cross(b).lengthSq()<1e-17)continue;
    const row=[vertex(i),vertex(j),vertex(k)];
    faces.push(...row);backs.push(row[2],row[1],row[0]);
  }
}
const attr=(v,kind,normalized=false,bounds=false)=>pack.access(v,kind,{normalized,bounds,target:34962});
const props={JOINTS_0:attr(Uint8Array.from(skin),'VEC4'),WEIGHTS_0:attr(Uint8Array.from(weight),'VEC4',true)};
const idx=a=>pack.access(Uint32Array.from(a),'SCALAR',{target:34963});
const position=v=>attr(Float32Array.from(v),'VEC3',false,true);
const fill={...props,POSITION:position(paint),COLOR_0:attr(Uint16Array.from(colors),'VEC4',true)};
const shell={...props,POSITION:position(outline)};
json.meshes.push({name:model.name,primitives:[
  {material:0,attributes:fill,indices:idx(faces)},
  {material:1,attributes:shell,indices:idx(backs)}
]});
const {x,y,width,height}=reference;
json.cameras=[{name:'Art • 958 × 1280',type:'orthographic',
  orthographic:{xmag:width*.005,ymag:height*.005,znear:.05,zfar:12}}];
json.nodes.push({mesh:0,skin:0,name:'Rose • Paint and ink'},
  {name:'Art • 958 × 1280',camera:0,translation:[x*.01,y*.01,6]});
json.scenes[0].nodes.push(0,bones.length,bones.length+1);
animation(pack,model,bones,'Watch',4,0);animation(pack,model,bones,'March',1.2,1);
const bytes=pack.finish();
const record={file:'rose-ink.glb',vertices:paint.length/3,triangles:faces.length/3,outlineTriangles:backs.length/3,
  joints:bones.length,actions:json.animations.map(o=>o.name),ortho:json.cameras[0].orthographic,
  bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
assert.equal(record.triangles,296634);
await mkdir(out,{recursive:true});
await writeFile(join(out,record.file),bytes);
await writeFile(join(out,'geometry.json'),JSON.stringify(record,null,2)+'\n');
console.log(record);
