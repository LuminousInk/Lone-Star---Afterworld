// Kinematic checks for both field roles in every opening. Sample contact
// from transformed vertices on the real weighted lower body.
import {build} from 'esbuild';
import {tmpdir} from 'node:os';
import {mkdtemp,mkdir,rm,writeFile} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {strict as assert} from 'node:assert';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {bandsOf} from '../../src/sim/world.mjs';
import * as T from '../../vendor/three.module.min.js';
const target=process.argv[2]||'.work/crew/ground.json';
const root=await mkdtemp(join(tmpdir(),'walk-cycle-')),file=join(root,'band.mjs');
const result={selections:0,skin:0,doubles:0,samples:0,biotypes:[],min:10,max:-1,birds:[],openings:{}};
const material=new T.MeshBasicMaterial(),point=new T.Vector3();
try{
  await build({entryPoints:['src/render/figures/survivor.mjs'],platform:'node',format:'esm',
    outfile:file,bundle:true,loader:{'.bin':'binary','.svg':'text'}});
  const {survivor}=await import(pathToFileURL(file));
  const tested=new Set();
  for(const owner of FACTIONS){
    const s=newGame(2077,owner);
    for(const b of bandsOf(s)){
      for(const fine of [false,true]){
        const root=survivor(b,material,fine,true);
        const kit=root.userData.style;
        result.selections++;
        if(kit.bird){
          const talons=[];root.traverse(o=>{if(o.name==='Talons')talons.push(o)});
          assert.equal(talons.length,2);
          const n=96,frames=[];
          for(let i=0;i<=n;i++){
            root.userData.pose(i*1.025/n,1);
            root.updateMatrixWorld(true);
            root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
            const levels=talons.map(o=>o.getWorldPosition(point).y+o.geometry.boundingBox.min.y);
            const contact=Math.min(...levels);assert.ok(Math.abs(contact-.009)<.0001);
            frames.push([...levels,...talons.map(o=>o.getWorldPosition(point).z)]);
          }
          const drift=at=>Math.max(...frames[0].map((v,i)=>Math.abs(v-frames[at][i])));
          assert.ok(drift(n/2)>1&&drift(n)<.0001);
          assert.ok(talons.every((_,j)=>frames.some(a=>a[j]>3)));
          result.birds.push({fine,samples:n+1});continue;
        }
        if(fine)result.doubles++;
        let lower;
        root.traverse(o=>{if(o.isSkinnedMesh&&o.name==='Field kit')lower=o});
        assert.ok(lower);result.skin++;
        const {position:p,skinIndex:idx,skinWeight:w}=lower.geometry.attributes;
        assert.equal(idx.count,w.count);assert.equal(w.count,p.count);
        assert.equal(lower.skeleton.bones.length,7);
        const soles=[];
        for(let i=0;i<p.count;i++){
          const weight=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)];
          assert.ok(weight.every(v=>v>=0&&v<=1)&&Math.abs(weight.reduce((a,b)=>a+b)-1)<.00001);
          if(p.getY(i)<3.5)soles.push(i);
        }
        assert.ok(soles.length>30);
        const profile=kit.id+'-'+kit.heavy+'-'+fine;
        const n=tested.has(profile)?12:96;
        tested.add(profile);
        const trace=[];
        let low=100,high=-100;
        for(let i=0;i<=n;i++){
          root.userData.pose(1.2*i/n,1);
          root.updateMatrixWorld(true);lower.skeleton.update();
          let contact=Infinity;
          for(const vertex of soles){
            lower.getVertexPosition(vertex,point);
            const y=point.applyMatrix4(lower.matrixWorld).y;
            contact=Math.min(contact,y);
          }
          root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
          assert.ok(contact>-.032&&contact<.14,b.id+' at '+i+'/'+n+' clearance '+contact);
          trace.push(Array.from(lower.skeleton.boneMatrices));
          low=Math.min(low,contact);high=Math.max(high,contact);
        }
        const drift=at=>Math.max(...trace[0].map((v,i)=>Math.abs(v-trace[at][i])));
        assert.ok(drift(n/2)>5&&drift(n)<.0003);
        result.samples+=n+1;
        result.min=Math.min(result.min,low);result.max=Math.max(result.max,high);
        (result.openings[b.id]??=[]).push([fine?'fine':'map',n+1,+low.toFixed(5),+high.toFixed(5)]);
        lower.skeleton.dispose();
      }
    }
  }
  result.biotypes=[...tested];
  assert.equal(result.skin+result.birds.length,result.selections);
  assert.equal(result.selections,FACTIONS.length*4);
  await mkdir(dirname(target),{recursive:true});
  await writeFile(target,JSON.stringify(result,null,2)+'\n');
  console.log(result.selections,'appearances',result.skin,'leg rigs',result.samples,'samples',result.min,result.max);
}finally{await rm(root,{recursive:true,force:true})}
