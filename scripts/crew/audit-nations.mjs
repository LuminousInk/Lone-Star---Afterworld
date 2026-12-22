// Match every exported band to an actual import, and lint the bytes again.
// Usage and the optional offline production tools are in scripts/crew/README.md.
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createRequire} from 'node:module';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';

const [dir,report,out,local='.']=process.argv.slice(2);
const require=createRequire(resolve(local,'package.json'));
const {validateBytes,version}=require('gltf-validator');
const load=async name=>JSON.parse(await readFile(name,'utf8'));
const imports=await load(report);
const {nations,clips,seed}=await load(join(dir,'index.json'));
const blender=new Map(imports.models.map(m=>[m.file,m]));
const result={seed,nations:FACTIONS.length,validator:'Khronos '+version(),blender:imports.blender,
  samplesPerClip:9,framesPerSecond:30,errors:0,warnings:0,models:[]};
assert.deepEqual(clips,['Watch','March']);
assert.equal(blender.size,FACTIONS.length*2);
assert.equal(imports.models.length,blender.size);
for(const id of FACTIONS){
  const {nation,bands}=nations[id];
  assert.equal(bands.length,2);
  for(const model of bands){
    const {file,band,triangles,joints,sha256}=model;
    const bytes=await readFile(join(dir,file));
    assert.equal(bytes.length,model.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256);
    const {issues}=await validateBytes(new Uint8Array(bytes),{maxIssues:50});
    result.errors+=issues.numErrors;
    result.warnings+=issues.numWarnings;
    assert.equal(issues.numErrors+issues.numWarnings,0,JSON.stringify(issues.messages.slice(0,5)));
    const imported=blender.get(file);
    assert.equal(imported.bones,joints);
    const actions={};
    for(const key of clips){
      const {start,end,change,seam,low,high}=imported.clips[key];
      const seconds=key==='Watch'?4:file==='feast-1.glb'?1.025:1.2;
      assert.ok(Math.abs(end-start-seconds*result.framesPerSecond)<.0001);
      assert.ok(change>.002&&seam<.0002&&low>-.055&&low<.06&&high>1.35&&high<2.5);
      actions[key]={seconds,motion:+change.toFixed(6),seamError:+seam.toPrecision(5)};
    }
    result.models.push({nation,band,file,triangles,joints,sha256,actions});
    blender.delete(file);
  }
}
assert.equal(blender.size,0);
await writeFile(out,JSON.stringify(result,null,2)+'\n');
console.log(result.models.length,'models and',result.models.length*clips.length,'clips passed');
