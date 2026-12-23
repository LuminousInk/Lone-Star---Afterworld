// Build all five standalone files with the same game and model portraits.
// Stage first so a failed browser launch cannot leave a half-updated dist.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFile,mkdir,mkdtemp,readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';

const args=process.argv.slice(2);
assert.ok(!args.length||args.length===1&&args[0]==='--check','Usage: node scripts/build-all.mjs [--check]');
const check=args[0]==='--check';
const run=(script,...params)=>execFileSync(process.execPath,['scripts/'+script+'.mjs',...params],{stdio:'inherit'});
await mkdir('.work',{recursive:true});
const temp=await mkdtemp('.work/edition-');
const files=['owb-texas-3d.html','studio.html','models.html','flag-press.html','first-patrols.html'];
const [game,studio,models]=files.map(name=>join(temp,name));
const records='artifacts/phases/p7/models';
try{
  run('build-html',game);
  run('crew/viewer',studio);
  run('register/build',join(records,'portraits'),models,records,game);
  run('opening/press/build',temp,game);
  run('opening/atlas',temp,'',game);
  for(const name of files){
    const body=await readFile(join(temp,name));
    assert.ok(body.length>100000&&body.toString('utf8',0,15).toLowerCase()==='<!doctype html>',name);
    if(check)assert.ok(body.equals(await readFile(join('dist',name))),'Different release bytes for '+name);
    console.log(createHash('sha256').update(body).digest('hex'),name);
  }
  if(check){
    console.log('All five standalone files match the release byte for byte.');
  }else{
    await mkdir('dist',{recursive:true});
    for(const name of files)await copyFile(join(temp,name),join('dist',name));
  }
}finally{await rm(temp,{recursive:true,force:true})}
