// Invoke with Blender's Python module in PYTHONPATH. Give one or more
// nation IDs or "all" to render the entire index.
// Source and output directories are separate.
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {lineup,rear,sittings} from './lineup.mjs';
import assert from 'node:assert/strict';
const [directory='.work/frontier/first-light',out='portraits',resolution='702',samples='12',...ids]=process.argv.slice(2);
const source=process.env.ISSUED||'.work/frontier/finish/issued';
const alternate=process.env.SHOULDER==='far',guest=process.env.SHOULDER==='guest';
const cast=guest?sittings:alternate?rear:lineup;
for(const id of ids[0]==='all'?Object.keys(cast):ids){
  assert.ok(Object.hasOwn(cast,id),'Unknown subject '+id);
  const slot=cast[id][0],aim=cast[id].slice(guest?0:5);
  const file=id+'-'+slot+'.gltf';
  const uniform=guest?join(source,'characters',id+'.glb'):
    join(id==='feast'&&slot===1?join(source,'uniforms'):join(directory,'seals'),file);
  const path=join(directory,out,(guest?'look-':alternate?'far-':'')+id+'.png');
  assert.ok(existsSync(uniform),uniform);
  const outcome=spawnSync(process.env.BLENDER_PYTHON||'python3',
    ['scripts/opening/dispatch.py','--',uniform,path,resolution,samples,...aim.map(String)],{stdio:'inherit'});
  assert.equal(outcome.status,0);
  assert.ok(existsSync(path),path);
  console.log('Rendered',id);
}
