// Rebuild the same meshes as the game, sample both clips and inspect all
// triangles that can touch the ground. Node only, no image comparisons.
import {build} from 'esbuild';
import {strict as assert} from 'node:assert';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import * as T from '../../vendor/three.module.min.js';
const dir=await mkdtemp(join(tmpdir(),'field-poses-'));
const file=join(dir,'rig.mjs');
const report={units:'centimetres',clips:{Watch:{seconds:4,samples:80},March:{seconds:1.2,samples:96}},models:{}};
const round=n=>+n.toFixed(5);
function check(model,name,fine){
  const pieces=[],joints=[];
  let triangles=0;
  model.traverse(m=>{
    if(m.userData.pivot)joints.push(m);
    if(!m.isMesh)return;
    pieces.push(m);
    const g=m.geometry,p=g.attributes.position;
    assert.ok(g.index.count%3===0&&g.index.count>0);
    for(const i of g.index.array)assert.ok(i<p.count);
    for(const attr of ['position','normal','color','finish']){
      const a=g.attributes[attr];
      assert.equal(a.count,p.count);
      assert.ok(a.array.every(Number.isFinite),name+' / '+m.name+' / '+attr);
    }
    triangles+=g.index.count/3;
  });
  assert.equal(new Set(joints.map(o=>o.name)).size,joints.length);
  assert.ok(joints.length>=15);
  if(name==='rose'){
    assert.equal(joints.length,22);
    for(const j of joints)assert.equal(j.quaternion.angleTo(new T.Quaternion()),0);
  }
  const capture=()=>joints.flatMap(o=>[...o.position.toArray(),...o.quaternion.toArray()]);
  const bounds=new T.Box3(),point=new T.Vector3();
  const stats={triangles,joints:joints.length,meshes:pieces.length,clips:{}};
  for(const [clip,{samples,seconds}] of Object.entries(report.clips)){
    const walking=Number(clip==='March');
    model.userData.pose(0,walking);
    const start=capture(),count=fine?samples:12;
    let lowest=Infinity,highest=-Infinity,delta=0;
    for(let i=0;i<=count;i++){
      model.userData.pose(i*seconds/count,walking);
      let ground=Infinity,contact=Infinity;
      for(const piece of pieces){
        bounds.copy(piece.geometry.boundingBox).applyMatrix4(piece.matrixWorld);
        if(bounds.min.y>1.5)continue;
        const p=piece.geometry.attributes.position;
        let y=Infinity;
        for(let j=0;j<p.count;j++)y=Math.min(y,point.fromBufferAttribute(p,j).applyMatrix4(piece.matrixWorld).y);
        if(piece.parent.name.startsWith('Foot.'))contact=Math.min(contact,y);
        ground=Math.min(ground,y);
        assert.ok(y>-.015,name+' / '+clip+' '+i+' / '+piece.name+' overlaps ground by '+(-y)+' cm');
      }
      assert.ok(contact<.11,name+' / '+clip+' '+i+' no planted foot '+contact);
      lowest=Math.min(lowest,ground);highest=Math.max(highest,contact);
      const current=capture();
      assert.ok(current.every(Number.isFinite));
      const d=Math.max(...current.map((v,j)=>Math.abs(start[j]-v)));
      delta=Math.max(d,delta);if(i===count)assert.ok(d<1e-6,'Open seam '+clip);
    }
    assert.ok(delta>.01);
    stats.clips[clip]={tested:count+1,minHeight:round(lowest),maxSupportGap:round(highest),loop:true};
  }
  return stats;
}
try{
  await build({entryPoints:['src/render/figures/atelier/index.mjs'],platform:'node',format:'esm',bundle:true,
    loader:{'.bin':'binary'},outfile:file});
  const {looks,makeLook}=await import(pathToFileURL(file));
  for(const id of process.argv.length>3?process.argv.slice(3):Object.keys(looks)){
    const values={};
    for(const fine of [true,false]){
      const figure=makeLook(id,undefined,fine);
      values[fine?'inspection':'map']=check(figure,id,fine);
    }
    report.models[id]=values;
    console.log(id,JSON.stringify(values));
  }
  if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n');
}finally{await rm(dir,{recursive:true,force:true})}
