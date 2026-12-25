import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../vendor/three.module.min.js';
import {actor,model} from '../scripts/film/cast.mjs';
import {makeup} from '../scripts/film/portrait.mjs';

function inspect(indices,weights,count,n){
  assert.equal(indices.length,count*4);
  assert.equal(weights.length,count*4);
  const active=new Set();
  for(let i=0;i<count;i++){
    let total=0;
    for(let j=4*i;j<4*i+4;j++){
      if(weights[j]!==0)active.add(indices[j]);
      assert.ok(weights[j]>=0&&indices[j]<n);
      total+=weights[j];
    }
    assert.ok(Math.abs(total-1)<1e-5);
  }
  assert.equal(active.size,n);
}

test('Shale and the Austin guard keep their eye and jaw bindings at both face resolutions',async()=>{
  for(const id of ['shale','austin'])for(const film of [false,true]){
    const unit=await actor(id,0,true,true,film);
    const head=unit.getObjectByName('Head');
    assert.ok(head.isSkinnedMesh);
    const bones=head.skeleton.bones;
    assert.deepEqual(bones.map(b=>b.name),['Temple','Mandible','Upper lip','Brow','Eyes']);
    const ranges=head.userData.features;
    assert.equal(ranges.eyes.length,2);
    const colors=head.geometry.attributes.color;
    const coords=head.geometry.attributes.position;
    // At this height each of the three narrow incisions crosses one
    // horizontal section of forehead on the anatomical right.
    const row=[];
    for(let i=0;i<ranges.face;i++){
      if(Math.abs(coords.getY(i)-3.45)>.093||coords.getZ(i)<6.4||coords.getX(i)>-.736)continue;
      row.push([coords.getX(i),colors.getX(i)]);
    }
    row.sort((a,b)=>a[0]-b[0]);
    const dark=row.filter(([,value])=>value<.061);
    const tracks=dark.filter(([x],i)=>!i||x-dark[i-1][0]>.58);
    assert.equal(tracks.length,3,JSON.stringify(row));
    const face=model(head);
    if(film)makeup(id==='shale'?'shale':'rescuer')(face,head,unit.userData.style);
    const n=face.p.length/3;
    assert.equal(face.n.length,n*3);assert.equal(face.c.length,n*3);
    assert.equal(face.wrap.length,n*5);assert.equal(face.m.length,n*4);
    assert.ok(face.p.every(Number.isFinite)&&face.n.every(Number.isFinite));
    assert.ok(face.tri.every(index=>index<n));
    inspect(face.skin.indices,face.skin.weights,n,bones.length);
    const pose=(a,b,c,d,e)=>{
      head.userData.expression(a,b,c,d,e);unit.updateMatrixWorld(true);
      return face.skin.frames();
    };
    // Sample the actual worn crowns at the middle and sides of the bite.
    // In both expressions, the mandible has to carry the lower row while
    // the palate stays still. The unit here is a centimetre.
    const rows=(tension)=>{
      pose(tension,tension,tension,0,0);
      head.skeleton.update();
      const teeth=([lo,hi])=>Array.from({length:hi-lo},(_,i)=>head.getVertexPosition(i+lo,new Vector3()));
      const upper=teeth(ranges.upper),lower=teeth(ranges.lower);
      assert(upper.length>0&&lower.length>0);
      return [-3,-2,-1,0,1,2,3].map(x=>{
        const span=row=>row.filter(p=>Math.abs(p.x-x)<.266);
        const a=span(upper),b=span(lower);
        const top=Math.min(...a.map(p=>p.y)),base=Math.max(...b.map(p=>p.y));
        const overhang=Math.max(...a.map(p=>p.z))-Math.max(...b.map(p=>p.z));
        assert(top-base>-.03&&top-base<.1&&overhang>=0&&overhang<.2,
          JSON.stringify({x,top,base,overhang}));
        return {top,base};
      });
    };
    const soft=rows(0),tense=rows(1);
    assert(soft.every((p,i)=>Math.abs(p.top-tense[i].top)<.001&&p.base>tense[i].base+.025));
    const rest=pose(0,0,0,0,0),look=pose(0,0,0,1,-.25),snarl=pose(.76,.88,.53,0,0);
    assert.ok(!look[4].equals(rest[4]));
    for(let j of [1,2,3]){
      assert.ok(rest[j].equals(look[j]));
      assert.ok(!rest[j].equals(snarl[j]));
    }
    assert.ok(snarl[0].equals(rest[0]));
    assert.ok(snarl[4].equals(rest[4]));
  }
});

test('the seven founding mutant heads close every facial channel on both clip boundaries',async()=>{
  for(const [id,slot] of [['shale',0],['austin',0],['austin',1],['crusher',0],['crusher',1],['ironmongers',0],['ironmongers',1]]){
    const body=await actor(id,slot,true);
    const face=body.getObjectByName('Head');
    assert.equal(face.skeleton.bones.length,5,id+' · '+slot);
    const at=(t,w)=>{
      body.userData.pose(t,w);
      return face.skeleton.bones.flatMap(b=>[...b.position.toArray(),...b.quaternion.toArray()]);
    };
    for(const w of [0,1]){
      const period=body.userData.cycle[w?'march':'watch'];
      const a=at(0,w),b=at(period,w),c=at(period*.323,w);
      assert(a.every((n,j)=>Math.abs(n-b[j])<1e-7),id+' '+slot+' boundary');
      assert(a.some((n,j)=>Math.abs(n-c[j])>.001),id+' '+slot+' is animated');
    }
  }
});
