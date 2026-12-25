import test from 'node:test';
import assert from 'node:assert/strict';
import {effect,durations,rate} from '../src/audio/foley.mjs';
import {bed,landscape} from '../src/audio/landscape.mjs';
import {levels} from '../src/audio/desk.mjs';
import {program,stations,stamp} from '../src/audio/program.mjs';
import {press,tracks} from '../scripts/audio/press.mjs';

test('Each radio program plays a complete, verified master and wraps independently',async()=>{
  const body=await press();
  assert.equal((body.match(/type="audio\/mpeg"/g)||[]).length,9);
  assert.deepEqual(stations.flatMap(s=>s.songs),tracks);
  assert.deepEqual(stations.map(s=>s.am),[740,1130]);
  assert.equal(stamp(tracks.reduce((n,t)=>n+t.seconds,0)),'26:10');
  const p=program();
  assert.equal(p.track().title,'Bad Companions');
  for(const [i,station] of stations.entries()){
    p.change(i);
    const visited=[];
    for(const t of station.songs){
      assert.equal(p.track().title,t.title);
      assert(body.includes('id="record-'+t.id+'"'));
      visited.push(p.track().id);
      p.skip(1);
    }
    assert.equal(p.index(),0);
    p.skip(-1);
    assert.equal(p.track().id,visited.at(-1));
  }
});
test('Each frequency remembers its own cut and timestamp, never requests autoplay on reload',()=>{
  const p=program();
  p.change(1,3);p.seek(38.5);
  p.change(0,1);p.seek(65.23);
  p.change(1);
  assert.equal(p.time(),38.5);
  const q=program(JSON.parse(JSON.stringify(p.memory)));
  assert.equal(q.index(),3);
  q.change(0);
  assert.equal(q.index(),1);
  assert.equal(q.time(),65.23);
  q.skip(1);assert.equal(q.time(),0);
  assert.deepEqual(Object.keys(q.memory).sort(),['mix','positions','station']);
});
test('Old or damaged settings are bounded, missing songs and invalid seek offsets reset',()=>{
  const p=program({station:9,mix:{effects:-120,ambience:Infinity,music:'on',film:110},
    positions:[{id:'removed',time:18},{id:stations[1].songs[2].id,time:999}]});
  assert.equal(p.index(),0);assert.equal(p.time(),0);
  assert.deepEqual(p.memory.mix,{effects:0,ambience:48,music:48,film:100});
  p.change(1);assert.equal(p.time(),0);
  p.seek(-1);assert.equal(p.time(),0);
  p.seek(1e7);assert.equal(p.time(),p.track().seconds);
  assert.equal(levels({music:28.54}).music,29);
});
function inspect(samples){
  let sum=0,peak=0;
  for(const a of samples){sum+=a*a;peak=Math.max(peak,Math.abs(a))}
  return {peak,rms:Math.sqrt(sum/samples.length)};
}
test('All acoustic events have a clean tail, headroom and audible pressure variations',()=>{
  for(const [key,time] of Object.entries(durations)){
    const a=effect(key),b=effect(key,1);
    const {peak,rms}=inspect(a);
    assert.equal(a.length,Math.round(rate*time));
    assert(peak<.9&&rms>.005&&rms<.128,key+' peak '+peak+' rms '+rms);
    assert.equal(Math.abs(a.at(-1)),0,key);
    assert(a.some((x,i)=>Math.abs(x-b[i])>.001),key);
  }
});
test('Gusts, dry dust, water and wires have independent stereo beds and weather responses',()=>{
  const empty=landscape(null,'Clear'),sea=landscape({site:'coast'},'Clear');
  assert(sea.wash>empty.wash);
  assert(landscape({river:'Trinity'},'Drought').wash<sea.wash);
  assert(landscape(null,'Rad-storm').wires>empty.wires);
  assert(landscape(null,'Drought').dust>empty.dust);
  assert(landscape(null,'Clear',.4).air<empty.air);
  const periods=new Set();
  for(const name of Object.keys(empty)){
    const a=bed(name,0),b=bed(name,1);
    periods.add(a.length);
    const {rms,peak}=inspect(a);
    assert(peak<1&&rms>.01&&rms<.3,name+' peak '+peak+' rms '+rms);
    assert.equal(a.length,b.length);
    assert(a.some((v,i)=>Math.abs(b[i]-v)>.1));
    assert(Math.abs(a[0]-a.at(-1))<.23,name+' seam');
  }
  assert.equal(periods.size,4);
});
