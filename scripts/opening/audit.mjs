// Re-check the packaged pictures and interaction evidence in a fresh
// clone. The browser is only needed to generate the original records.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {FACTIONS,ORIGINS} from '../../src/sim/canon_texas.mjs';
import {portraits} from '../terminal/resources.mjs';
import {lineup} from './lineup.mjs';
import {handbook} from './handbook.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {stateHash} from '../../src/sim/hash.mjs';
import {bandsOf} from '../../src/sim/world.mjs';
import {equipmentStyle} from '../../src/render/figures/kit.mjs';
const sum=data=>createHash('sha256').update(data).digest('hex');
const root='artifacts/phases/p7/opening/';
const read=async name=>JSON.parse(await readFile(root+name+'.json','utf8'));
const checksum=x=>assert.match(x,/^[a-f0-9]{64}$/);
const exact=(record,hash,engine)=>{
  assert.equal(record.game??record.sha256,hash,'Opening verification is stale');
  if(engine)assert.equal(record.engine,engine);
  assert.deepEqual([record.errors,record.warnings,record.requests],[[],[],[]]);
};
export function checkReceiver(record,hash,engine){
  exact(record,hash,engine);
  assert.ok(record.shortcut);
  assert.equal(record.scope,engine==='chromium'?'all':'physical');
  if(record.scope==='all'){
    assert.deepEqual(record.assets.map(row=>row.id),FACTIONS);
    const designs=new Set();
    for(const {flag,id,images,front} of record.assets){
      checksum(flag);designs.add(flag);
      assert.equal(front,lineup[id][0]);
      assert.deepEqual(images.map(x=>x.id),['far-'+id,id]);
      assert.ok(images.every(({width,height})=>width>400&&height>360));
    }
    assert.equal(designs.size,FACTIONS.length);
  }
  const sizes=['1366x768','390x844'];
  if(engine==='firefox'){
    assert.deepEqual(record.touch.map(r=>r.size),sizes);
    for(const item of record.touch){
      assert.equal(item.next,FACTIONS[(FACTIONS.indexOf(item.start)+1)%FACTIONS.length]);
      assert.equal(item.selected,'eden');
    }
  }
  for(const size of sizes){
    const [w,h]=size.split('x').map(Number);
    for(const tag of ['cover','receiver','both','uniform','second','detail','lawmen','list','garden','selected']){
      const name=size+'-'+tag,info=record.checks.find(c=>c.name===name);
      assert(info&&info.controls>0);
      assert.deepEqual(info.scroll,[w,h]);
      assert.ok(record.photos[name].colors>70);
      checksum(record.photos[name].sha256);
    }
    const rig=tag=>record.rigs[size+'-'+tag];
    for(const tag of ['both','uniform','second','detail','paired-again','first-again','lawmen']){
      const v=rig(tag),pair=['both','paired-again','lawmen'].includes(tag);
      const origin=tag==='lawmen'?'lon_star':'tex_bos';
      assert.equal(v.visible,pair?2:1);
      assert(v.model.startsWith(origin+'/')&&v.partner.startsWith(origin+'/'));
      assert.notEqual(v.model,v.partner);
      assert.equal(v.zoom,pair?0:tag==='detail'?2:1);
      assert(v.triangles>10000);
      if(pair)assert(Math.min(...v.counts)>75&&Math.min(...v.tones)>24);
      assert(v.counts[0]+v.counts[1]>275&&Math.max(...v.tones)>64);
      checksum(v.still);
    }
    assert.equal(rig('uniform').model,rig('second').partner);
    assert.equal(rig('second').model,rig('first-again').partner);
    assert.notEqual(rig('uniform').still,rig('second').still);
  }
}
// A mobile weapon has its own pivot. The Feast opens with an
// articulated bird (11 joints and pivots) alongside a human band.
export function liveRig(bands){
  let bones=0,skins=0;
  for(const band of bands){
    const style=equipmentStyle(band);
    if(style.bird){bones+=11;continue}
    bones+=16+Number(style.armed);
    skins+=2;
  }
  return {bones,skins};
}
export function checkCompanies(report,hash){
  exact(report,hash,'chromium');
  assert.deepEqual(report.positions.map(p=>p.id),FACTIONS);
  assert.equal(new Set(report.positions.map(p=>p.sha256)).size,FACTIONS.length);
  let frame=0;
  for(const p of report.positions){
    const {id,keys,width,height,views}=p;
    checksum(p.sha256);
    const roster=bandsOf(newGame(2077,id));
    assert.deepEqual(keys,roster.map(b=>equipmentStyle(b).key));
    assert.deepEqual({skins:p.skins,bones:p.bones},liveRig(roster));
    assert.notEqual(keys[0],keys[1]);
    assert.equal(views.length,2);
    assert.ok(p.triangles>10000&&p.frame>frame);
    frame=p.frame;
    assert.ok(width>200&&height>200);
    for(const v of views){
      assert.ok(v.pixels>width*height*.012&&v.tones>150);
      assert.ok(v.south-v.north>height*.33&&v.north>1);
      assert.ok(v.west>1&&v.east<width-2);
    }
  }
}
export async function auditPress(hash){
  const {press,trial}=await read('flag-press-chromium');
  for(const record of [press,trial])exact(record,hash,'chromium');
  checksum(press.press);checksum(press.personal);
  const unmarked=await readFile('dist/flag-press.html');
  assert.equal(unmarked.length,press.size);
  assert.equal(sum(unmarked),press.press,'Changed offline flag press');
  assert.notEqual(press.personal,hash);
  assert.equal(press.personal,trial.edition);
  assert.equal(press.unique,FACTIONS.length);
  assert.deepEqual(Object.keys(press.sizes),['1366x768','1024x600','768x1024','568x320','390x844','320x568']);
  for(const size of Object.values(press.sizes)){
    assert.equal(size.exceeds,0);assert.deepEqual(size.missing,[]);assert.equal(size.keys,9);
  }
  assert.equal(trial.hash,stateHash(newGame(2077,'tex_bos')));
  assert.ok(trial.receiver>0&&trial.map>0);
  assert.ok(trial.renderer.programsOK&&trial.renderer.triangles>10000);
  assert.equal(trial.renderer.glError,0);
  for(const width of [768,256]){
    assert.deepEqual(trial.textures.find(t=>t.width===width&&t.mark[0]===22),
      {width,height:width*5/8,mark:[22,81,87,255]});
  }
}
export async function auditOpening(hash){
  await auditPress(hash);
  checkCompanies(await read('pairs'),hash);
  assert.equal(await readFile('docs/NATIONS.md','utf8'),await handbook());
  const paths=await read('flags');
  assert.deepEqual(paths.map(f=>f.id),FACTIONS);
  for(const k of ['field','receiver']){
    const values=paths.map(r=>r[k]);values.forEach(checksum);
    assert.equal(new Set(values).size,FACTIONS.length);
  }
  const bytes=await Promise.all(portraits.map(id=>readFile('src/ui/art/cast/'+id+'.webp')));
  assert.equal(new Set(bytes.map(sum)).size,96);
  let tests=0,positions=0;
  for(const engine of ['chromium','webkit','firefox']){
    const report=await read('receiver-'+engine);
    checkReceiver(report,hash,engine);
    tests+=report.checks.length;
    const layout=await read('layout-'+engine);
    exact(layout,hash,engine);
    assert.equal(layout.failures,0);
    assert(layout.screens['1366x768']&&layout.screens['320x568']&&layout.screens['390x844']);
    let count=0,controls=0;
    for(const screen of Object.values(layout.screens)){
      assert.deepEqual(screen.failures,[]);
      assert.equal(screen.fixtures,FACTIONS.length*4+3);
      assert.equal(screen.maxX,0);
      assert(screen.maxY<=1);
      count+=screen.fixtures;
      controls+=screen.controls;
    }
    assert.equal(layout.probes,count);assert.equal(layout.controls,controls);
    assert.ok(count>=1590);positions+=count;
  }
  const reel=await read('pocket');
  exact(reel,hash);checksum(reel.audio);
  assert.deepEqual([reel.width,reel.height,reel.scale,reel.hold],[390,844,2,2]);
  assert.deepEqual(reel.stops.map(s=>s.id),FACTIONS);
  assert.equal(new Set(reel.stops.map(s=>s.jpg)).size,FACTIONS.length);
  for(const [i,s] of reel.stops.entries()){
    assert.equal(s.n,i+1);assert.equal(s.name,ORIGINS[s.id].name);
    assert(s.controls>4&&s.cues.length>0&&s.cues.every(n=>n>500));
    checksum(s.jpg);
    assert(s.error>=0&&s.error<6&&s.error<s.other,s.name+' image mismatch');
  }
  const movie=reel.movie;checksum(movie.sha256);
  assert.deepEqual([movie.width,movie.height,movie.rate],[390,844,12]);
  assert.equal(movie.chapters,FACTIONS.length);
  assert.equal(movie.seconds,movie.chapters*reel.hold);
  const video=await read('dial');
  exact(video,hash);
  assert.equal(video.cut,'dial');
  assert.deepEqual(video.stations,['tex_bos','tex_bos','tex_bos','lon_star','lon_star','alamo','austin','shale','eden']);
  assert.ok(video.bursts.length>=5&&video.frames>=160);
  assert.equal(video.frames,video.movie.seconds*video.rate);
  checksum(video.movie.sha256);
  console.log('Confirmed 39 paired starts, all flags,',tests,'interactive views and',positions,'opening layouts.');
}
