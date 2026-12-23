// Match the ordering of the Cycles camera takes. This program also
// validates the saved screening records without needing the source films.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {originals,guests,suits,looks} from '../../src/sim/appearances.mjs';
import {LEGENDS} from '../../src/sim/legends.mjs';

export const sequence=[...Object.keys(originals),...Object.keys(guests),...Object.keys(suits)];
export const releases={
  core:{base:'texas-models',ids:Object.keys(originals)},
  trail:{base:'texas-travelers',ids:Object.keys(guests)},
  armor:{base:'texas-armor',ids:Object.keys(suits)},
  complete:{base:'texas-studio',ids:sequence}
};
// A shorter cut for phone previews, using the same frames as the guest reel.
const previews={riders:{base:'texas-riders',ids:['flint','marshal','ribbon']}};
// Two denoised Cycles profiles, calibrated against matching Watch and
// March poses at full output resolution in calibration.mjs.
export function minimumSamples(id){
  assert.ok(sequence.includes(id));
  return id==='flint'||Object.hasOwn(originals,id)?12:6;
}
export const frameRate=24,framesPerShot=96,cut=38;
export const slug=key=>key==='core'?'studio-film':'studio-film-'+key;
export const shot=(key)=>{
  assert(Object.hasOwn(releases,key)||Object.hasOwn(previews,key)||sequence.includes(key));
  const {base,ids}=releases[key]||previews[key]||{base:'texas-'+key,ids:[key]};
  const offset=sequence.indexOf(ids[0]);
  assert.deepEqual(ids,sequence.slice(offset,offset+ids.length));
  const frames=framesPerShot*ids.length;
  return {base,ids,offset,frames,seconds:frames/frameRate};
};
export const caption=id=>{
  const recruit=LEGENDS[id],model=looks[id].toUpperCase();
  // Use the short name where a nickname or the model already identifies them.
  const name=id==='ribbon'?'RITA SOLÍS':recruit?.name.toUpperCase();
  return !name||id==='rose'?model:name+'   /   '+model;
};
const records=async stem=>JSON.parse(await readFile('artifacts/frontier/'+stem+'.json','utf8'));
export async function modelRecords(){
  const base=await records('crew-exports');
  const byId=new Map();
  function add(model,blend,counts=model.counts){
    assert.equal(counts.errors+counts.warnings,0);
    const id=model.file.slice(0,-4);
    assert(!byId.has(id));
    assert.equal(model.name,looks[id]);
    byId.set(id,{joints:model.joints,glb:model.sha256,blend});
  }
  for(const model of base.models)add(model);
  for(const file of ['power-armor','gunslingers','four-travelers']){
    for(const item of (await records(file)).records)add(item.model,item.blend,item.gltf);
  }
  assert.deepEqual(new Set(byId.keys()),new Set(sequence));
  return byId;
}
const checksum=s=>assert.match(s,/^[0-9a-f]{64}$/);
export async function verifyFilm(key,report){
  const {base,ids,offset,frames,seconds}=shot(key);
  const catalog=await modelRecords();
  assert.equal(report.rate,frameRate);
  assert.equal(report.seconds,seconds);
  assert.equal(report.frames,frames);
  assert.equal(report.start,framesPerShot*offset);
  assert.deepEqual(report.cast.map(c=>c.id),ids);
  const scenes=new Set();
  for(const c of report.cast){
    const record=catalog.get(c.id);
    assert.equal(c.name,caption(c.id));
    assert.equal(record.joints,c.bones);
    assert.equal(record.glb,c.glb);
    if(record.blend)assert.equal(record.blend,c.source);
    checksum(c.source);
    checksum(c.take);
    assert(!scenes.has(c.take));
    scenes.add(c.take);
    assert(Number.isInteger(c.samples)&&c.samples>=minimumSamples(c.id));
    assert.match(c.renderer,/^5\./);
    assert.equal(c.fitted,framesPerShot-cut);
    assert.ok(Math.max(...c.cover)>.86&&Math.max(...c.cover)<.93);
    assert.deepEqual(c.poses.map(p=>[p.clip,p.frames]),[['Watch',cut],['March',framesPerShot-cut]]);
    for(const p of c.poses)assert.ok(p.different>=24&&p.different<=p.frames);
  }
  checksum(report.sourceFrames);
  checksum(report.sheet);
  assert.equal(report.videos.length,2);
  for(const [i,m] of report.videos.entries()){
    assert.equal(m.file,base+(i?'':'-hd')+'.mp4');
    assert.equal(m.codec_name,'h264');
    assert.equal(m.pix_fmt,'yuv420p');
    assert.equal(+m.nb_read_frames,frames);
    assert.equal(m.unique,frames);
    assert.equal(m.r_frame_rate,frameRate+'/1');
    assert.equal(+m.duration,seconds);
    assert.equal(m.width,i?480:720);
    assert.equal(m.height,m.width*4/3);
    assert(m.bytes>frames*800);
    if(i)assert.ok(m.bytes<seconds*142000&&m.bytes<(key==='complete'?9100000:4000000));
    checksum(m.sha256);
    checksum(m.decoded);
  }
  assert.notEqual(report.videos[0].decoded,report.videos[1].decoded);
  return report;
}

export async function checkScreenings(){
  const calibration=await records('studio-calibration');
  assert.deepEqual([calibration.samples,calibration.budget],[12,6]);
  assert.equal(calibration.asset.sha256,(await modelRecords()).get('flint').blend);
  assert.deepEqual(calibration.readings.map(r=>r.pose.clip),['Watch','March']);
  for(const r of calibration.readings){
    assert.ok(r.similarity>=.98&&r.similarity<=1&&r.psnr>=35);
    checksum(r.reference);checksum(r.candidate);
    assert.notEqual(r.reference,r.candidate);
  }
  const parts=[];
  for(const key of Object.keys(releases)){
    const report=await verifyFilm(key,await records(slug(key)));
    assert.equal(report.pass,true);
    if(key==='complete')assert.deepEqual(parts,report.cast);
    else parts.push(...report.cast);
  }
  const riders=await verifyFilm('riders',await records(slug('riders')));
  const clip=shot('riders');
  assert.deepEqual(riders.cast,parts.slice(clip.offset,clip.offset+clip.ids.length));
  assert.equal(riders.pass,true);
  console.log('16 animated studio models, 32 camera shots and ten independently decoded H.264 files');
}
