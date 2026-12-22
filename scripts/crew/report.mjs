// Merge independently exported models, Khronos validation and real Blender
// re-imports. Supply a local gltf-validator installation as the last argument
// if it's outside the project (it is not a dependency of the game).
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createRequire} from 'node:module';
import {strict as assert} from 'node:assert';
const [root='.work/crew',out='artifacts/frontier/crew-exports.json',local='.']=process.argv.slice(2);
const require=createRequire(resolve(local,'package.json'));
const {validateBytes,version}=require('gltf-validator');
const read=async file=>JSON.parse(await readFile(join(root,file),'utf8'));
const info=await read('glb/crew.json');
const results={validator:'Khronos '+version(),models:[]};
assert.equal(info.length,5);
assert.equal(new Set(info.map(m=>m.file)).size,5);
for(const model of info){
  const bytes=await readFile(join(root,'glb',model.file));
  assert.equal(bytes.length,model.bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),model.sha256);
  const {issues}=await validateBytes(new Uint8Array(bytes),{maxIssues:50});
  const counts={errors:issues.numErrors,warnings:issues.numWarnings,infos:issues.numInfos,hints:issues.numHints};
  assert.equal(counts.errors+counts.warnings,0,JSON.stringify(issues.messages.slice(0,5)));
  const imports=[];
  for(const [folder,app] of [['gallery','Blender 4.3'],['studio','Blender 5.3']]){
    const decoded=await read(join(folder,model.file.replace(/\.glb$/,'.json')));
    const {bones,triangles,images,materials,clips,clip_change_m,restored_error_m}=decoded;
    assert.equal(bones,model.joints);
    assert.equal(triangles,model.triangles);
    assert.equal(materials,model.materials);
    assert.ok(images>0&&clip_change_m>.02&&restored_error_m<.0001);
    assert.ok(['Watch','March'].every(s=>clips.some(c=>c.includes(s))));
    imports.push({app,bones,triangles,images,materials,clips,clip_change_m,restored_error_m});
  }
  console.log(model.name,counts,imports.map(i=>i.restored_error_m));
  results.models.push({...model,counts,imports});
}
await writeFile(out,JSON.stringify(results,null,2)+'\n');
