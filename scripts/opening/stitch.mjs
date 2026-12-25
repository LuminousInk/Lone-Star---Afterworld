// Extract the texture and the placement of each band's insignia. Only
// the scene's local file and its own inline resources are needed.
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {join,relative} from 'node:path';
import {inline} from '../bundle.mjs';
import {openBrowser} from '../browser.mjs';
import assert from 'node:assert/strict';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';
import {direction,lineup} from './lineup.mjs';
const [folder='.work/frontier/first-light/seals',uniforms='.work/frontier/finish/issued/uniforms',...subset]=process.argv.slice(2);
await mkdir(folder,{recursive:true});
const doc=join(folder,'marks.html');
await writeFile(doc,'<!doctype html><meta charset=utf-8><script>'+await inline('scripts/opening/emblems.mjs')+'</script>');
const {browser,page,errors,requests}=await openBrowser(doc);
try{
  let sum=0,err=0;
  assert.deepEqual(Object.keys(lineup),FACTIONS);
  const ids=subset.length?[...new Set(subset)]:FACTIONS;
  for(const id of ids){
    assert.ok(FACTIONS.includes(id),'Unknown start '+id);
    const seals=await page.evaluate(request=>window.badges(request),{id,time:21/24,direction});
    for(const {id,image,points,joints,gripError} of seals){
      const copy=JSON.parse(await readFile(join(uniforms,id+'.gltf')));
      // A temporary pose copy references the geometry and maps of the
      // real export. Do not edit the user's playable animation clips.
      const names=Object.keys(joints);
      for(const node of copy.nodes.slice(0,-1)){
        assert.ok(names.includes(node.name),id+' '+node.name);
        Object.assign(node,joints[node.name]);
      }
      delete copy.animations;
      for(const item of [...copy.images,...copy.buffers])item.uri=relative(folder,join(uniforms,item.uri));
      await writeFile(join(folder,id+'.gltf'),JSON.stringify(copy));
      if(gripError>.001)console.warn(id,gripError);
      err=Math.max(err,gripError);
      await writeFile(join(folder,id+'.json'),JSON.stringify(points)+'\n');
      await writeFile(join(folder,id+'.png'),Buffer.from(image.split(',')[1],'base64'));
      sum++;
    }
    assert.equal(seals.length,id==='feast'?1:2);
  }
  console.log('Largest weapon grip error (cm)',err);assert.ok(err<.001);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log(sum,'emblems extracted for',ids.length,'nations');
}finally{await browser.close()}
