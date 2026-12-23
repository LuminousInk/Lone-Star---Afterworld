// Regenerate the optional-model portraits from the actual 3D gallery.
// The finished WebP atlas ships with the game. No browser is needed at build time.
import {packHeads} from './pack-heads.mjs';
import {inline} from '../bundle.mjs';
import {openBrowser} from '../browser.mjs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {strict as assert} from 'node:assert';
import {looks} from '../../src/sim/appearances.mjs';
const temp=await mkdtemp(join(tmpdir(),'portraits-'));
const out=process.argv[2]||'src/ui/art/outfits.webp';
// 16 heads at 256 pixels fit a 4096-wide mobile texture. Retain
// the 480px originals separately for close visual checks when requested.
const proofs=process.argv[3];
if(proofs)await mkdir(proofs,{recursive:true});
const helper=await inline('scripts/crew/stamps-view.mjs');
const pose={scout:['farther'],mohawk:[],rose:[],halo:['closer'],oracle:[],t51:[],patrol:[],foundry:[],recon:[],
  flint:[],marshal:[],ribbon:[],witch:['closer'],duelist:[],ranger:[],warden:[]};
assert.deepEqual(Object.keys(looks),Object.keys(pose));
const file=join(temp,'stamps.html');
await writeFile(file,`<!doctype html><meta charset="utf-8">
<style>body{margin:0}canvas{width:480px;height:480px;display:block;
background:radial-gradient(ellipse at 55% 42%,#e4a966,#996635 44%,#372212)}</style>
<canvas></canvas><script>${helper}</script>`);
try{
  const {page,browser,errors,warnings,requests}=await openBrowser(file);
  try{
    page.setDefaultTimeout(150000);
    await page.emulateMedia({reducedMotion:'reduce'});
    const images=[];
    for(const [id,commands] of Object.entries(pose)){
      await page.evaluate(([id,commands])=>window.portrait.take(id,commands),[id,commands]);
      await page.waitForFunction(()=>window.portrait.stats().frame>=1);
      const stats=await page.evaluate(()=>window.portrait.stats());
      assert.ok(stats.programsOK&&stats.glError===0&&stats.id===id);
      assert.equal(stats.material,id==='rose'?0:1);
      const bytes=await page.locator('canvas').screenshot({timeout:150000});
      if(proofs)await writeFile(join(proofs,id+'.png'),bytes);
      images.push(bytes.toString('base64'));
      console.log(id,stats.triangles);
    }
    const atlas=await page.evaluate(packHeads,images);
    assert.deepEqual([...requests,...warnings,...errors],[]);
    await mkdir(join(out,'..'),{recursive:true});
    await writeFile(out,Buffer.from(atlas,'base64'));
  }finally{await browser.close()}
}finally{await rm(temp,{recursive:true,force:true})}
