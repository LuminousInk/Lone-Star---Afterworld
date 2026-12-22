// Offline, optional artist step. Rebuild only if a fixed sculpt changes.
// Run with node scripts/crew/prepare-shadows.mjs
import {build} from 'esbuild';
import {mkdtemp,writeFile,rm,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
import {strict as assert} from 'node:assert';
import {MeshStandardMaterial} from '../../vendor/three.module.min.js';
import {bakeFigureShadow} from '../../src/render/figures/occlusion.mjs';
import {castings,packedLayout,unpackShadows} from '../../src/render/figures/shadow-cache.mjs';

function compress(data){
  const bytes=[];
  for(let i=0;i<data.length;i+=2)bytes.push((Math.round(data[i]/17)<<4)|Math.round((data[i+1]||0)/17));
  const result=[];
  function run(i){
    let j=1;
    while(j<130&&bytes[i]===bytes[i+j])j++;
    return j;
  }
  for(let i=0;i<bytes.length;){
    const repeats=run(i);
    if(repeats>=3){
      result.push(repeats+125,bytes[i]);i+=repeats;
    }else{
      const first=i++;
      while(i<bytes.length&&i-first<128&&run(i)<3)i++;
      result.push(i-first-1,...bytes.slice(first,i));
    }
  }
  return Buffer.from(result);
}
const dir=await mkdtemp(join(tmpdir(),'static-casts-')),file=join(dir,'outfit.mjs');
const out='vendor/survivor-shadows.bin',check=process.argv.includes('--check');
const archive=[],material=new MeshStandardMaterial();
try{
  await build({entryPoints:['src/render/figures/atelier/index.mjs'],platform:'node',format:'esm',
    bundle:true,outfile:file,loader:{'.svg':'text','.bin':'binary'}});
  const {makeLook,looks}=await import(pathToFileURL(file));
  for(const id of Object.keys(looks)){
    const figure=bakeFigureShadow(makeLook(id,material,true)),meshes=castings(figure);
    const [n,key]=packedLayout(meshes);
    const data=Buffer.concat(meshes.map(g=>Buffer.from(g.attributes.cavity.array)));
    const zipped=compress(data),decoded=unpackShadows(zipped,n);
    assert.equal(n,data.length);
    assert.ok(data.every((x,i)=>Math.abs(x-decoded[i])<=8));
    const header=Buffer.alloc(13+id.length);
    header.writeUInt8(id.length,0);header.write(id,1,'ascii');
    header.writeUInt32LE(n,id.length+1);header.writeUInt32LE(key,id.length+5);header.writeUInt32LE(zipped.length,id.length+9);
    archive.push(header,zipped);console.log(id,n,zipped.length);
  }
  const content=Buffer.concat(archive);
  if(check)assert.ok(content.equals(await readFile(out)),'Rebuild '+out);
  else await writeFile(out,content);
  console.log(check?'Matched':'Wrote',out,content.length,'bytes');
}finally{await rm(dir,{recursive:true,force:true})}
