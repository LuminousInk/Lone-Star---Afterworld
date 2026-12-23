// Produce individual, self-contained GLBs for the 16 detailed models and
// one shared material library for the 78 opening uniforms. The standard
// GLBs and the ink version of Rose are never replaced. In library mode,
// the sixteen champions get glTF files with one common texture folder.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {sequence,modelRecords} from '../reels.mjs';
import {looks} from '../../../src/sim/appearances.mjs';
import {loadMaps,readModel,refinish,digest,meshFingerprint} from './model.mjs';

const [sources,nations,tiles,folder,validator='.',mode='all']=process.argv.slice(2);
if(!folder)throw Error('Supply character, uniform, texture and output folders and the offline validator directory');
assert.ok(['cast','uniforms','all','library'].includes(mode));
assert.notEqual(resolve(sources),resolve(folder));assert.notEqual(resolve(nations),resolve(folder));
const {version,validateBytes}=createRequire(resolve(validator,'package.json'))('gltf-validator');
const root='artifacts/frontier/';
const cast=await modelRecords(),maps=await loadMaps(tiles);
const {models}=JSON.parse(await readFile(root+'nation-exports.json'));
const work=[];
if(mode!=='uniforms')for(const id of sequence){
  const {glb,joints}=cast.get(id);
  work.push({id,file:id+'.glb',name:looks[id],joints,sha256:glb});
}
if(mode==='uniforms'||mode==='all')for(const {file,band,nation,sha256,joints} of models){
  work.push({id:file.slice(0,-4),file,name:band,nation,sha256,joints});
}
const book={version:version(),errors:0,warnings:0,models:[]};
async function lint(buf,file,root){
  const issues=(await validateBytes(buf,{uri:file,maxIssues:2000,externalResourceFunction:async uri=>{
    assert.match(uri,/^(textures\/[a-z]+-[a-z]+\.png|[a-z0-9_-]+\.bin)$/);
    return readFile(join(root,uri));
  }})).issues;
  book.errors+=issues.numErrors;book.warnings+=issues.numWarnings;
  assert.equal(issues.numErrors+issues.numWarnings,0,
    file+' '+JSON.stringify(issues.messages.filter(m=>m.severity<2).slice(0,4)));
  return issues.numInfos;
}
const shared=join(folder,mode==='library'?'library':'uniforms'),heroes=join(folder,'characters');
await mkdir(heroes,{recursive:true});await mkdir(join(shared,'textures'),{recursive:true});
for(const [file,bytes] of maps)await writeFile(join(shared,'textures',file),bytes);
for(const [i,s] of work.entries()){
  const {id,name,nation}=s;
  const bytes=await readFile(join(nation?nations:sources,s.file));
  assert.equal(s.sha256,digest(bytes),s.file);
  const source=readModel(bytes),joints=source.root.skins[0].joints.length;
  assert.equal(joints,s.joints);
  const record={id,name,nation,joints,source:s.sha256,mesh:meshFingerprint(source)};
  if(!nation&&mode!=='library'){
    const file=s.file,art=refinish(bytes,maps);
    const tuned=readModel(art);
    assert.equal(record.mesh,meshFingerprint(tuned));
    const info=await lint(art,file,heroes);
    await writeFile(join(heroes,file),art);
    record.pbr={file,bytes:art.length,sha256:digest(art),images:tuned.root.images.length,info};
  }else{
    const file=id+'.gltf',data=id+'.bin';
    const {root,bin}=refinish(bytes,maps,data);
    const art=Buffer.from(JSON.stringify(root));
    await writeFile(join(shared,data),bin);await writeFile(join(shared,file),art);
    const info=await lint(art,file,shared);
    record.pbr={file,bytes:art.length,sha256:digest(art),images:root.images.length,info,
      data:{file:data,bytes:bin.length,sha256:digest(bin)}};
  }
  book.models.push(record);
  console.log('Rebuilt',i+1,'of',work.length,id,'with',record.pbr.images,'maps');
}
await writeFile(join(folder,'validation-'+mode+'.json'),JSON.stringify(book,null,2)+'\n');
console.log(book.models.length,'models passed Khronos',book.version,book.errors,'errors and',book.warnings,'warnings');
