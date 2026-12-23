// Compare the same Blender poses at two Cycles settings before encoding.
// FFmpeg compares decoded RGB, including hair, badge edges and fine tread.
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';

const [full,trial,output]=process.argv.slice(2);
assert.ok(output,'Expected the two takes and an output JSON path');
const digest=async path=>createHash('sha256').update(await readFile(path)).digest('hex');
const load=async dir=>JSON.parse(await readFile(join(dir,'flint.json'),'utf8'));
const {samples,poses,...asset}=await load(full);
const {samples:budget,poses:takes,...other}=await load(trial);
assert.deepEqual(asset,other);
assert.deepEqual([asset.file,samples,budget],['flint.blend',12,6]);
assert.deepEqual(takes.map(t=>t.clip),['Watch','March']);
const readings=[];
for(const pose of takes){
  assert.deepEqual(poses.find(p=>p.frame===pose.frame),pose);
  const name=String(pose.frame).padStart(4,'0')+'.png';
  const a=join(full,name),b=join(trial,name);
  const command=spawnSync('ffmpeg',['-nostdin','-hide_banner','-threads','1','-i',a,'-i',b,
    '-filter_complex_threads','1','-filter_complex','[0:v]split[a][b];[1:v]split[c][d];[a][c]ssim;[b][d]psnr','-f','null','-'],{encoding:'utf8'});
  assert.equal(command.status,0,command.stderr);
  const similarity=Number(command.stderr.match(/SSIM R:.*? All:([\d.]+)/)?.[1]);
  const psnr=Number(command.stderr.match(/PSNR r:.*? average:([\d.]+)/)?.[1]);
  assert.ok(similarity>=.98&&psnr>=35,'Check the lower sample profile');
  readings.push({pose,similarity,psnr,reference:await digest(a),candidate:await digest(b)});
  console.log(pose.clip,pose.frame,similarity,psnr);
}
await writeFile(output,JSON.stringify({asset,samples,budget,readings},null,2)+'\n');
