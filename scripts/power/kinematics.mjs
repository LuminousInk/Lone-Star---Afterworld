// Mechanical tests run on the same pose functions used for painting the
// board. Measure pins/bores and the deformed soles in assembled space.
import {Vector3} from '../../vendor/three.module.min.js';
import {powerArmor} from '../../src/render/figures/atelier/power/suit.mjs';
import {profiles} from '../../src/render/figures/atelier/power/castings.mjs';
import {writeFile,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import assert from 'node:assert/strict';

const round=n=>+n.toFixed(6);
const report={units:'cm',suits:{}};
const origin=o=>new Vector3().setFromMatrixPosition(o.matrixWorld);
const axis=o=>new Vector3(0,1,0).transformDirection(o.matrixWorld);
function measure(id,fine){
  const suit=powerArmor(id,undefined,fine);
  const joints=[],links=[],feet=[],parts=[];
  let triangles=0;
  suit.traverse(o=>{
    if(o.userData.pivot)joints.push(o);
    if(o.name.endsWith('.Sleeve')){
      const end=suit.getObjectByName(o.name.replace('.Sleeve','.Slide'));
      assert.ok(end&&o.userData.length>0&&end.userData.length>0);
      links.push({name:o.name.replace('.Sleeve',''),start:o,end});
    }
    if(o.isMesh){
      const g=o.geometry,p=g.attributes.position;
      assert.ok(g.index.count%3===0&&g.index.count>0);
      for(const a of ['position','normal','color','finish']){
        assert.equal(p.count,g.attributes[a].count);
        assert.ok(g.attributes[a].array.every(Number.isFinite));
      }
      assert.ok(g.index.array.every(i=>i<p.count));
      triangles+=g.index.count/3;parts.push(o);
      if(o.parent.name.startsWith('Foot.'))feet.push(o);
    }
  });
  assert.equal(feet.length,2);
  assert.equal(joints.length,fine?29:17);
  assert.equal(links.length,fine?6:0);
  assert.equal(new Set(joints.map(o=>o.name)).size,joints.length);
  const clips={};
  const pose=()=>joints.flatMap(o=>[...o.position.toArray(),...o.quaternion.toArray()]);
  // Support only depends on the lower ring of the boot. Use the actual
  // transformed vertices, independent of the analytic leg solution.
  const steps=fine?144:48,sample=new Vector3();
  for(const [name,period,walk] of [['Watch',4,0],['March',1.2,1]]){
    const readings=Object.fromEntries(links.map(q=>[q.name,{min:Infinity,max:-Infinity,
      overlap:Infinity,travel:Infinity,deviation:0}]));
    let low=Infinity,gap=-Infinity,peak=[0,0],poseDelta=0,minStride=Infinity;
    suit.userData.pose(0,walk);
    const initial=pose();
    for(let i=0;i<=steps;i++){
      suit.userData.pose(i*period/steps,walk);
      const state=pose();assert.ok(state.every(Number.isFinite));
      const change=Math.max(...state.map((n,j)=>Math.abs(n-initial[j])));
      poseDelta=Math.max(poseDelta,change);
      if(i===steps)assert.ok(change<1e-6,'Clip seam in '+id+' '+name+' '+change);
      const levels=[];
      let stride=Infinity;
      for(const [n,shoe] of feet.entries()){
        const p=shoe.geometry.attributes.position;
        let y=Infinity;
        for(let j=0;j<p.count;j++){
          sample.fromBufferAttribute(p,j).applyMatrix4(shoe.matrixWorld);
          y=Math.min(y,sample.y);
          stride=Math.min(stride,(n?1:-1)*sample.x);
        }
        levels.push(y);peak[n]=Math.max(peak[n],y);
      }
      minStride=Math.min(minStride,stride);
      const support=Math.min(...levels);
      low=Math.min(low,support);gap=Math.max(gap,support);
      for(const {name:key,start,end} of links){
        const a=origin(start),b=origin(end),d=a.distanceTo(b),ab=b.clone().sub(a).normalize();
        const r=readings[key];
        r.min=Math.min(r.min,d);r.max=Math.max(r.max,d);
        r.overlap=Math.min(r.overlap,start.userData.length+end.userData.length-d);
        r.travel=Math.min(r.travel,d-Math.max(start.userData.length,end.userData.length));
        r.deviation=Math.max(r.deviation,1-axis(start).dot(ab),1+axis(end).dot(ab));
      }
    }
    assert.ok(low>-.015&&gap<.11,id+' '+name+' false footing '+[low,gap]);
    assert.ok(minStride>0,id+' boot crosses centre by '+(-minStride));
    assert.ok(poseDelta>.01);
    assert.ok(walk?Math.min(...peak)>4:Math.max(...peak)<.11);
    const pistons={};
    for(const [key,r] of Object.entries(readings)){
      assert.ok(r.overlap>1.3&&r.travel>2.7,id+' '+key+' disengaged or jammed '+JSON.stringify(r));
      assert.ok(r.deviation<1e-8,'Ram out of alignment '+key);
      assert.ok(!walk||r.max-r.min>.05,'Static ram in motion '+key);
      pistons[key]={stroke:round(r.max-r.min),overlap:round(r.overlap),clearance:round(r.travel),aligned:true};
    }
    clips[name]={seconds:period,samples:steps+1,lowest:round(low),support:round(gap),lift:peak.map(round),
      centralClearance:round(minStride),loop:true,pistons};
  }
  return {triangles,joints:joints.length,parts:parts.length,clips};
}
for(const id of Object.keys(profiles)){
  const inspection=measure(id,true),map=measure(id,false);
  assert.ok(map.triangles<inspection.triangles*.42);
  report.suits[id]={inspection,map};
  console.log(id,inspection.triangles,map.triangles,inspection.clips.March.pistons['Heel.L']);
}
const dest=process.argv[2];
if(dest){await mkdir(dirname(dest),{recursive:true});await writeFile(dest,JSON.stringify(report,null,2)+'\n')}
