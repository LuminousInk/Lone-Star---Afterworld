// Run the extra offline release trials serially. Preserve each successful
// report separately so a failed run never replaces the previous evidence.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,readFile,rename,writeFile} from 'node:fs/promises';
import {join,sep} from 'node:path';
import assert from 'node:assert/strict';

const files=new Map([
  ['layout','layout'],['small-screens','touch-layout'],
  ['quiet','quiet'],['first-move','first-move'],['vote','vote'],['bands','bands'],
  ['rig-preview','rig-preview'],['touch','touch'],['moments','moments'],
  ['needs','conditions'],['vault','vault']
]);
const names=process.argv.slice(2);
if(names.length===0)names.push(...files.keys());
for(const name of names)assert.ok(files.has(name),'Choose checks from '+[...files.keys()].join(', '));
const p7='artifacts/phases/p7';
const digest=async()=>createHash('sha256').update(await readFile('dist/owb-texas-3d.html')).digest('hex');
const start=await digest();
console.log('Testing',start);
await mkdir(p7,{recursive:true});
for(const name of names){
  const task=files.get(name),directory=join('.work','frontier','verify',task);
  const source=join(directory,name==='layout'?'layout.json':'results.json');
  const output=join(p7,name+'.json');
  console.log('Running',name,'in',directory);
  await mkdir(directory,{recursive:true});
  execFileSync(process.execPath,['scripts/verify-'+task+'.mjs',directory+sep],{stdio:'inherit'});
  const bytes=await readFile(source),report=JSON.parse(bytes);
  assert.equal(report.sha256,start,name+' tested a different bundle');
  assert.equal(await digest(),start,'Game changed during playback');
  for(const record of report.routes??[report]){
    for(const field of ['errors','warnings','requests'])assert.deepEqual(record[field],[],name+' '+field);
    if(!['layout','small-screens'].includes(name))assert.equal(record.pass,true,name);
  }
  if(name==='layout')assert.deepEqual(report.failures,[]);
  if(name==='small-screens'){
    assert.equal(report.checked,6*report.fixtures);
    for(const view of Object.values(report.viewports))assert.deepEqual(view.failures,[]);
  }
  const temp=join(directory,'.verified-'+process.pid);
  await writeFile(temp,bytes);
  await rename(temp,output);
  console.log('Passed',name,'and saved',output);
}
