// Optional editor assets for the starting nations. These GLBs sit outside
// the one-file game. They reuse its actual sculpt, skin weights and poses.
import {build} from 'esbuild';
import {tmpdir} from 'node:os';
import {mkdtemp,mkdir,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {strict as assert} from 'node:assert';
import {FACTIONS,ORIGINS} from '../../src/sim/canon_texas.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {bandsOf} from '../../src/sim/world.mjs';
import * as T from '../../vendor/three.module.min.js';
import {exportFigure} from './glb.mjs';

function bindField(model,pack){
  const {json}=pack,bones=[],inverse=[];
  model.updateMatrixWorld(true);
  model.traverse(m=>{if(m===model||m.isBone||m.isSkinnedMesh)bones.push(m)});
  assert.ok(bones.length>=12&&bones.length<255);
  for(const b of bones){
    const children=b.children.map(m=>bones.indexOf(m)).filter(i=>i>=0);
    // The two mesh transforms are fixed frames for the different torso
    // and leg widths. Preserve those scales for narrow and mutant bodies.
    json.nodes.push({name:b.name,translation:b.position.toArray().map(x=>x*.01),
      rotation:b.quaternion.toArray(),scale:b.scale.toArray(),children:children.length?children:undefined});
    const world=b.matrixWorld.clone();
    for(const k of [12,13,14])world.elements[k]*=.01;
    inverse.push(...world.invert().toArray());
  }
  json.skins.push({name:model.name+' • armature',skeleton:0,joints:bones.map((_,i)=>i),
    inverseBindMatrices:pack.access(Float32Array.from(inverse),'MAT4')});
  return bones;
}

const [out='.work/crew/nations',...nations]=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'texas-nations-')),entry=join(dir,'survivor.mjs');
const report={seed:2077,clips:['Watch','March'],nations:{}};
try{
  await mkdir(out,{recursive:true});
  await build({entryPoints:['src/render/figures/survivor.mjs'],platform:'node',format:'esm',
    outfile:entry,bundle:true,loader:{'.bin':'binary','.svg':'text'}});
  const {survivor}=await import(pathToFileURL(entry));
  const mat=new T.MeshStandardMaterial();
  for(const id of nations.length?nations:FACTIONS){
    assert.ok(FACTIONS.includes(id));
    const s=newGame(report.seed,id),cast=report.nations[id]={nation:ORIGINS[id].name,bands:[]};
    for(const band of bandsOf(s)){
      const model=survivor(band,mat,true),file=band.id+'.glb';
      const data=await exportFigure(model,join(out,file),bindField);
      cast.bands.push({band:band.name,leader:band.prominentLeader.name,file,...data});
      console.log(id,band.name,data.joints,'joints',data.triangles,'triangles',data.bytes,'bytes');
      model.traverse(o=>{o.skeleton?.dispose();o.geometry?.dispose()});
    }
    assert.equal(cast.bands.length,2);
    await writeFile(join(out,'index.json'),JSON.stringify(report,null,2)+'\n');
  }
}finally{await rm(dir,{recursive:true,force:true})}
