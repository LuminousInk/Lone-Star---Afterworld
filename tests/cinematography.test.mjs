import test from 'node:test';
import assert from 'node:assert/strict';
import {subtitles,closedCaptions} from '../scripts/film/captions.mjs';
import {reel,fps,end,subs} from '../scripts/film/reel.mjs';
import {Set3D,T,value} from '../scripts/film/soundstage.mjs';
import {tumble,torn} from '../scripts/film/charm.mjs';
import {gift} from '../scripts/film/hands.mjs';
import {flag} from '../scripts/film/colors.mjs';

test('the dispatch cuts and captions fit the printmaster without a gap or overlap',()=>{
  assert.equal(fps,24);
  assert.equal(reel.length,24);
  assert.equal(new Set(reel.map(shot=>shot.id)).size,reel.length);
  let count=0;
  for(const shot of reel){
    assert.equal(shot.start,count);
    assert(Number.isInteger(shot.frames)&&shot.frames>0);
    count+=shot.frames;
  }
  assert.equal(count,end);
  assert.equal(count,1865);
  let last=0;
  for(const [a,b,text] of closedCaptions){
    assert(a>=last&&b>a&&b<=end/fps);
    assert(text.length&&text.length<=90);
    last=b;
  }
  assert(subtitles.every(([start,end,line])=>closedCaptions.some(([a,b,words])=>
    a===start&&b===end&&words.endsWith(line))));
  const transcript=subs.map(x=>x[2]).join(' ');
  assert.equal(subtitles.map(x=>x[2]).join(' ').replace(/\s+/g,' '),transcript);
});

test('the flag holds to the halyard and keeps its length as the wind changes',()=>{
  const stage=new Set3D('',48);
  flag(stage,'tex_bos',[0,0,0],{width:2,rags:0});
  const cloth=[...stage.models.keys()].find(g=>g.skin);
  assert(cloth&&cloth.skin.joints>150);
  const point=i=>new T.Vector3().fromArray(cloth.p,i*3);
  let last=null;
  for(let frame of [0,9,17,36,47]){
    for(const update of stage.crew)update({t:frame/24});
    const current=cloth.skin.frames().map((a,k)=>point(k).applyMatrix4(a));
    assert.equal(current.length,cloth.p.length/3);
    let length=0;
    for(let j=0;j<current.length;j++){
      const rest=point(j);
      if(rest.x===0)assert(current[j].distanceTo(rest)<1e-5);
      else if(rest.y===0)length+=current[j].distanceTo(current[j-1]);
    }
    assert(Math.abs(length-2)<.00001);
    if(last)assert(current.at(-1).distanceTo(last)>.01);
    last=current.at(-1);
  }
});

test('every shot has a stage and the last two rigs start on staggered ignitions',async()=>{
  for(const {book,id} of reel){
    const stage=await import('../scripts/film/'+book+'.mjs');
    assert.equal(typeof stage[id],'function',id);
  }
  const {awaken}=await import('../scripts/film/road.mjs');
  const dawn=new Set3D('',121);
  await awaken(dawn);
  const beams=t=>dawn.sources.map(src=>typeof src==='function'?src({t,u:t/5}):src)
    .filter(beam=>beam[9]>.4).length;
  assert.deepEqual([beams(0),beams(1),beams(2.5)],[0,2,4]);
  const roll=dawn.instances.filter(([i])=>[...dawn.models.keys()][i].tri.length>3);
  assert(roll.length>1200);
});

test('the dispatch bridges the two eyes and stays silent through the rescue',()=>{
  const time=id=>reel.find(s=>s.id===id).start/fps;
  for(const [from,until] of [[time('fallen'),time('eyes')],[time('rush'),time('awaken')]])
    for(const [a,b] of subtitles)assert(b<=from||a>=until);
  assert(subtitles.some(([a,b])=>a>time('eyes')&&a<time('machine')&&b>time('machine')));
  assert(time('sights')<time('rescue')&&time('rescue')<time('lower'));
  assert(time('lower')<time('gift')&&time('gift')<time('back'));
});

test('the star hits on the Foley contact, settles and keeps its broken knot',()=>{
  const {start,frames}=reel.find(s=>s.id==='fallen');
  const {hits,out}=tumble(frames,60);
  assert(hits.length>=2);
  assert(Math.abs(start/fps+hits[0].time*60/fps-22.42)<1/fps);
  assert(out[0].p.y>.46&&out.at(-1).p.y<.01);
  assert(out.at(-1).p.distanceTo(out.at(-2).p)<.001);
  for(const {p,q} of out){
    assert(p.y>0&&Math.abs(q.length()-1)<.000001);
  }
  const mark=new Set3D('',1);
  const metal=mark.at(torn);
  assert(Math.max(...metal.p.filter((_,j)=>j%3===1))>.063);
});

test('the guard offers the star and the knight takes its weight before the hands separate',()=>{
  const {frames,start}=reel.find(s=>s.id==='gift');
  const s=new Set3D('',frames,fps);gift(s);
  const obj=i=>[...s.models.keys()][s.instances[i][0]];
  for(let i=0;i<s.instances.length;i++){
    const prop=obj(i);
    assert(prop.p.every(Number.isFinite));
    assert(prop.n.every(Number.isFinite));
    assert(prop.c.every(Number.isFinite));
  }
  const turn=i=>({i,t:i/fps,u:i/(frames-1)});
  const matrix=(k,i)=>value(s.instances[k][1],turn(i));
  const fixed=(a,b,i)=>matrix(a,i).invert().multiply(matrix(b,i));
  const same=(a,b)=>a.elements.every((x,i)=>Math.abs(x-b.elements[i])<1e-5);
  const transfer=Math.round(59.51*fps-start);
  const palm=0,star=1,thumb=4;
  const base=fixed(palm,star,0),held=fixed(thumb,star,frames-1);
  assert(!same(held,fixed(thumb,star,transfer-7)));
  assert(!same(base,fixed(palm,star,frames-1)));
  let prev=null;
  for(let i=0;i<frames;i++){
    if(i<=transfer)assert(same(base,fixed(palm,star,i)));
    if(i>transfer)assert(same(held,fixed(thumb,star,i)));
    const p=new T.Vector3().setFromMatrixPosition(matrix(star,i));
    if(prev)assert(prev.distanceTo(p)<.019);
    prev=p;
  }
});
