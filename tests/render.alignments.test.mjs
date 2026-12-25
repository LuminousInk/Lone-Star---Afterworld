import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {centerLine,highwaySurvey} from '../src/render/alignments.mjs';
import {HIGHWAYS,REGIONS} from '../src/sim/canon_texas.mjs';

const {outputFiles}=await build({entryPoints:['src/render/geo.mjs'],bundle:true,format:'esm',write:false,
  loader:{'.bin':'binary','.geojson':'json'}});
const {centers,townScale}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
const paths=[...Object.values(HIGHWAYS),'waco dallas denton'];
const links=paths.flatMap(path=>path.split(' ').flatMap((to,i,list)=>i?[[list[i-1],to]]:[]));
test('through traffic clears intermediate cities, mills, pumping stations and elevators',()=>{
  for(const [a,b] of links){
    const pts=Array.from({length:193},(_,i)=>centerLine(a,b,centers[a],centers[b],i/192));
    for(const [id,[x,z]] of Object.entries(centers)){
      if(id===a||id===b)continue;
      const nearest=Math.min(...pts.map(([u,v])=>Math.hypot(u-x,v-z)));
      const clearance=(REGIONS[id].site?.098:.149)*townScale[id]+.038;
      assert.ok(nearest>=clearance,a+' to '+b+' overlaps '+id+' by '+(clearance-nearest));
    }
  }
});
test('forward, reverse, and physical shoulder surveys use the same centreline',()=>{
  const at=highwaySurvey(new Map(Object.entries(centers).map(([id,p])=>[p,id])));
  for(const [a,b] of links){
    const p=centers[a],q=centers[b],length=Math.hypot(q[0]-p[0],q[1]-p[1]);
    for(let i=0;i<=160;i++){
      const u=i/160;
      const [x,z]=centerLine(a,b,p,q,u),other=centerLine(b,a,q,p,1-u);
      const [sx,sz,heading]=at(p,q,length*u,.06);
      assert.ok(Math.hypot(x-other[0],z-other[1])<1e-8);
      assert.ok(Math.abs(Math.hypot(x-sx,z-sz)-.06)<1e-8);
      assert.ok(Math.abs((sx-x)*Math.sin(heading)+(sz-z)*Math.cos(heading))<1e-8);
      assert.ok(Number.isFinite(heading));
    }
  }
});
