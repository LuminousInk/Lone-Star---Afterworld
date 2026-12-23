// Exercise the optional camera tools and longer field orders on the release.
// Run individually with e.g. "node scripts/verify-fieldplay.mjs council field".
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,readFile,rename,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

import {fieldTrials} from './check-fieldplay.mjs';
const trials=Object.keys(fieldTrials);
const selected=process.argv.length>2?process.argv.slice(2):trials;
for(const name of selected)assert.ok(trials.includes(name),'Valid trials: '+trials.join(', '));
const game='dist/owb-texas-3d.html';
const fingerprint=async file=>createHash('sha256').update(await readFile(file)).digest('hex');
const sha256=await fingerprint(game);
const proofs='artifacts/phases/p7/field';
await mkdir(proofs,{recursive:true});
for(const name of selected){
  const dir=join('.work','frontier','verify',name);
  await mkdir(dir,{recursive:true});
  const market=name==='markets';
  const test=name==='portrait'?'scripts/crew/portrait.mjs':'scripts/verify-'+name+'.mjs';
  const path=join(dir,market?'results.json':'report.json');
  // A successful run must create fresh evidence, even on retry.
  await rm(path,{force:true});
  console.log('Checking',name,sha256);
  execFileSync(process.execPath,[test,...(market?[dir,game]:[game,dir])],{stdio:'inherit'});
  const data=JSON.parse(await readFile(path,'utf8'));
  for(const k of ['errors','warnings','requests'])assert.deepEqual(data[k],[],name+' '+k);
  assert.equal(await fingerprint(game),sha256);
  if('pass' in data)assert.equal(data.pass,true);
  assert.ok(data.checks?.length||data.frames?.length||data.photos?.length);
  if(name==='photography')for(const photo of data.pictures){
    assert.equal(await fingerprint(join(dir,photo.mode+'.jpg')),photo.sha256);
  }
  fieldTrials[name](data);
  const temp=join(dir,'.verified-'+process.pid);
  await writeFile(temp,JSON.stringify({...data,sha256},null,2)+'\n');
  await rename(temp,join(proofs,name+'.json'));
  console.log('Passed',name);
}
