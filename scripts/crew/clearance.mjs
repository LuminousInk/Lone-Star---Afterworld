// Motion probes for the long hem and the rigid two-handed mace. Measure the
// deformed leg meshes in each panel's local frame, including boot hardware.
import {build} from 'esbuild';
import {strict as assert} from 'node:assert';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import * as T from '../../vendor/three.module.min.js';

const dir=await mkdtemp(join(tmpdir(),'wardrobe-'));
const file=join(dir,'rig.mjs');
const V=T.Vector3;
function shell(node){return node.children.find(c=>c.isMesh)}
const local=(node,ref)=>ref.matrixWorld.clone().invert().multiply(node.matrixWorld);
const round=n=>Number(n.toFixed(4));
const steps=360,levels=151,dy=.4;
const angleIndex=(x,z)=>Math.round(Math.atan2(x,z)*steps/Math.PI);
const height=i=>19+dy*i;
function envelope(panel,s){
  // The first sheet is the 71 x 29 radial surface, followed by the trim.
  const g=shell(panel).geometry.getAttribute('position');
  const table=new Float64Array(levels*(steps+1));
  for(let level=0;level<levels;level++){
    let n=0;
    const off=level*(steps+1),y=height(level)-96;
    for(let i=0;i<=71;i++){
      const j=s<0?i:71-i;
      let a=j,b=j+72;
      while(b<72*29&&g.getY(b)>y){a=b;b+=72}
      const t=Math.min(1,Math.max(0,(y-g.getY(a))/(g.getY(b)-g.getY(a))));
      const x=12+s*(g.getX(a)+(g.getX(b)-g.getX(a))*t);
      const z=g.getZ(a)+(g.getZ(b)-g.getZ(a))*t;
      const r=Math.hypot(x,z),m=angleIndex(x,z),last=table[off+n];
      for(let k=n;k<=m;k++)table[off+k]=i===0||m===n?r:last+(r-last)*(k-n)/(m-n);
      n=m;
    }
  }
  return function clearance(x,y,z){
    const row=Math.round((y+96-19)/dy);
    if(row<0||row>=levels)return Infinity;
    const col=angleIndex(12+s*x,z);
    if(col<0||col>steps)return Infinity;
    const r=table[row*(steps+1)+col];
    return r-Math.hypot(12+s*x,z);
  };
}
function probe(model){
  const {pose}=model.userData;
  const spine=model.getObjectByName('Spine');
  const pairs=['L','R'].map(side=>{
    const sign=side==='L'?1:-1;
    const panel=model.getObjectByName('Habit.'+side);
    return {side,sign,panel,hand:model.getObjectByName('Hand.'+side),clearance:envelope(panel,sign),
      objects:['Thigh','Shin','Foot'].map(part=>shell(model.getObjectByName(part+'.'+side)))};
  });
  const p=new V();
  const stats={};
  for(const [clip,n,d,w] of [['Watch',160,4,0],['March',192,1.2,1]]){
    const byPart={};
    let minimum=Infinity,worst,drift=0,tests=0,lowest=Infinity,lowAt;
    for(let frame=0;frame<=n;frame++){
      pose(frame*d/n,w);
      for(const {objects,panel,side,sign,hand,clearance} of pairs){
        const robe=shell(panel),verts=robe.geometry.getAttribute('position');
        for(let i=0;i<verts.count;i++){
          const h=p.fromBufferAttribute(verts,i).applyMatrix4(robe.matrixWorld).y;
          if(h<lowest){lowest=h;lowAt={side,frame,i}}
        }
        const palm=p.set(-sign*1.81,-8.64,0).applyEuler(new T.Euler(0,Math.PI/2,-Math.PI/2)).applyMatrix4(local(hand,spine));
        drift=Math.max(drift,palm.distanceTo(new V(sign*14.6,113.83-106,27.21)));
        for(const chunk of objects){
          const points=chunk.geometry.getAttribute('position');
          const matrix=local(chunk,panel);
          for(let i=0;i<points.count;i++){
            p.fromBufferAttribute(points,i).applyMatrix4(matrix);
            const gap=clearance(p.x,p.y,p.z);
            if(!Number.isFinite(gap))continue;
            tests++;
            const id=chunk.name.split('.')[0];
            if(!byPart[id]||byPart[id].gap>gap)byPart[id]={gap:round(gap),point:[sign*12+p.x,p.y+96,p.z].map(round),frame,side};
            if(gap<minimum){
              minimum=gap;
              worst={frame,side,mesh:chunk.name,position:[sign*12+p.x,p.y+96,p.z].map(round)};
            }
          }
        }
      }
    }
    stats[clip]={frames:n+1,tests,closest:round(minimum),worst,byPart,hemHeight:round(lowest),lowAt,gripError:round(drift)};
  }
  return stats;
}
try{
  await build({entryPoints:['src/render/figures/atelier/index.mjs'],platform:'node',format:'esm',bundle:true,
    loader:{'.bin':'binary'},outfile:file});
  const {makeLook}=await import(pathToFileURL(file));
  const result={units:'cm',height:[height(0),height(levels-1)],heightIncrement:dy,angleIncrement:180/steps};
  for(const level of ['inspection','map']){
    const model=makeLook('warden',undefined,level==='inspection');
    const stats=probe(model);
    result[level]=stats;
    console.log(level,JSON.stringify(stats));
    for(const item of Object.values(stats)){
      assert(item.tests>50000);
      if(item.hemHeight<.45||item.closest<.35||item.gripError>.01)process.exitCode=1;
    }
  }
  if(!process.exitCode&&process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n');
}finally{await rm(dir,{recursive:true,force:true})}
