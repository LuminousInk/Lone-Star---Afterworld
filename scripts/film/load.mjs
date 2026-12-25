import {join} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {Set3D} from './soundstage.mjs';
import {reel,fps} from './reel.mjs';
const [root,...ids]=process.argv.slice(2);
if(!root)throw Error('Expected a local output directory and one or more shot names.');
await mkdir(root,{recursive:true});
for(const id of ids.length?ids:reel.map(o=>o.id)){
  const cue=reel.find(o=>o.id===id);
  if(!cue)throw Error('Unknown shot '+id);
  const stage=new Set3D(join(root,'decals'),cue.frames,fps);
  const plate=await import('./'+cue.book+'.mjs');
  await plate[id](stage);
  stage.save(join(root,id+'.tx'));
}
