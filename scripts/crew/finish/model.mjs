// Upgrade the PBR materials of the Texas rigid and field rigs. Preserve each
// accessor, joint and animation channel. Inputs are the game's own exports.
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {levels,size} from './surfaces.mjs';

export const digest=b=>createHash('sha256').update(b).digest('hex');
const padded=(buf,c=0)=>Buffer.concat([buf,Buffer.alloc((4-buf.length%4)%4,c)]);
const words=(...args)=>{
  const arr=Buffer.alloc(4*args.length);
  args.forEach((n,i)=>arr.writeUInt32LE(n,i*4));return arr;
};
export function readModel(bytes){
  const len=bytes.readUInt32LE(12);
  assert.deepEqual(bytes.subarray(0,20),words(0x46546c67,2,bytes.length,len,0x4e4f534a));
  assert.deepEqual(bytes.subarray(20+len,28+len),words(bytes.length-28-len,0x004e4942));
  const root=JSON.parse(bytes.subarray(20,20+len)),bin=bytes.subarray(28+len);
  assert.equal(root.buffers.length,1);assert.equal(root.buffers[0].byteLength,bin.length);
  assert(!root.buffers[0].uri);
  return {root,bin};
}
function encode({root,bin}){
  const json=padded(Buffer.from(JSON.stringify(root)),32);
  return Buffer.concat([words(0x46546c67,2,28+json.length+bin.length,json.length,0x4e4f534a),
    json,words(bin.length,0x004e4942),bin]);
}
const data=(buffer,view)=>buffer.subarray(view.byteOffset||0,(view.byteOffset||0)+view.byteLength);
export function meshFingerprint({root,bin}){
  // Every data block read by a transform, weight, triangle or animation.
  const {accessors,animations,meshes,skins,nodes,scenes,scene}=root;
  const h=createHash('sha256');
  h.update(JSON.stringify({accessors,animations,meshes,skins,nodes,scenes,scene}));
  for(const i of new Set(accessors.map(a=>a.bufferView))){
    const view=root.bufferViews[i];h.update(data(bin,view));
  }
  return h.digest('hex');
}
export async function loadMaps(path){
  const report=JSON.parse(await readFile(join(path,'maps.json'),'utf8'));
  assert.equal(report.width,size);assert.equal(report.height,size);
  const result=new Map();
  for(const row of Object.values(report.materials))for(const {file,sha256} of Object.values(row.images)){
    assert.match(file,/^(iron|canvas|hide)-(color|orm|normal)\.png$/);
    const b=await readFile(join(path,file));
    assert.equal(digest(b),sha256);assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size);
    result.set(file,b);
  }
  assert.equal(result.size,9);
  return result;
}
export function substrate(m){
  if(m.emissiveFactor||m.name.startsWith('Portrait '))return null;
  const metal=m.pbrMetallicRoughness.metallicFactor;
  if(metal>.22){
    // Clear lenses and signal lights should stay readable.
    return m.normalTexture.scale<.16?null:'iron';
  }
  return m.name.startsWith('Woven ')?'canvas':'hide';
}
export function refinish(input,maps,external=''){
  const origin=readModel(input),{root,bin}=origin;
  const before=meshFingerprint(origin);
  assert.deepEqual(root.images.map(i=>i.name),['iron • detail','iron • wear','cloth • detail','cloth • wear']);
  assert.deepEqual(root.animations.map(a=>a.name),['Watch','March']);
  assert.equal(root.meshes.length,1);
  const old=new Set(root.images.map(m=>m.bufferView));
  for(const a of root.accessors)assert(!old.has(a.bufferView));
  const chunks=[],images=[],textures=[],index=new Map();
  let offset=0;
  const append=(bytes,view={})=>{
    const copy=padded(bytes);
    view.byteOffset=offset;view.byteLength=bytes.length;view.buffer=0;
    chunks.push(copy);offset+=copy.length;
    return view;
  };
  // Keep the original accessors in place for embedded GLBs. A shared
  // collection uses a separate .bin and a single copy of all nine maps.
  let views=[];
  const remap=new Map();
  root.bufferViews.forEach((view,i)=>{
    if(old.has(i)){if(!external)views.push(null);return}
    remap.set(i,views.length);
    views.push(append(data(bin,view),{...view}));
  });
  const free=[...old].sort((a,b)=>a-b);
  const use=(kind,part)=>{
    const file=kind+'-'+part+'.png';
    if(index.has(file))return index.get(file);
    const bytes=maps.get(file);assert.ok(bytes);
    const entry={name:kind+' • '+part,mimeType:'image/png'};
    if(external)entry.uri='textures/'+file;
    else{
      entry.bufferView=free.shift()??views.length;
      views[entry.bufferView]=append(bytes);
    }
    images.push(entry);textures.push({name:entry.name,source:images.length-1});
    index.set(file,images.length-1);
    return index.get(file);
  };
  for(const m of root.materials){
    const type=substrate(m),p=m.pbrMetallicRoughness;
    if(!type){
      delete p.baseColorTexture;delete m.normalTexture;
      continue;
    }
    const gain=levels[type];
    p.baseColorTexture={index:use(type,'color')};
    p.metallicRoughnessTexture={index:use(type,'orm')};
    p.metallicFactor=Math.min(1,p.metallicFactor/gain.metal);
    p.roughnessFactor=Math.min(1,p.roughnessFactor/gain.rough);
    m.normalTexture={index:use(type,'normal'),scale:Math.max(.21,Math.min(1.12,m.normalTexture.scale*1.28))};
  }
  assert.ok(views.every(Boolean));assert(images.length>=6);
  Object.assign(root,{images,textures,bufferViews:views,buffers:[{byteLength:offset}]});
  const baked=Buffer.concat(chunks);
  if(external){
    assert.match(external,/^[a-z0-9_-]+\.bin$/);root.buffers[0].uri=external;
    for(const a of root.accessors)a.bufferView=remap.get(a.bufferView);
    // The view numbering differs, but every accessor must still point
    // to the exact same bytes in the external buffer.
    const base=readModel(input);
    for(const [i,a] of root.accessors.entries()){
      const oldView=base.root.bufferViews[base.root.accessors[i].bufferView];
      assert.deepEqual(data(baked,views[a.bufferView]),data(bin,oldView));
    }
    return {root,bin:baked};
  }
  const bytes=encode({root,bin:baked});
  assert.equal(meshFingerprint(readModel(bytes)),before);
  return bytes;
}
