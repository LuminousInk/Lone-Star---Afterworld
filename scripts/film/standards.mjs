// Paint the game's actual faction insignia at material scale. Use solid
// cloth here. Frayed hems and folds come from the geometry of each flag.
import {launch} from '../browser.mjs';
import {build} from 'esbuild';
import {writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';

const [root='.work/film/decals',...ids]=process.argv.slice(2);
const manifest=await build({entryPoints:['src/render/standards.mjs'],bundle:true,
  write:false,globalName:'campaign',format:'iife',loader:{'.svg':'text'}});
await mkdir(root,{recursive:true});
const chromium=await launch('chromium');
try{
  const page=await chromium.newPage({offline:true});
  await page.addScriptTag({content:manifest.outputFiles[0].text});
  const names=await page.evaluate(()=>Object.keys(campaign.standards));
  for(const id of ids.length?ids:names){
    if(!names.includes(id))throw Error('Unknown standard '+id);
    const image=await page.evaluate(id=>{
      const cloth=document.createElement('canvas');cloth.width=1280;cloth.height=800;
      const g=cloth.getContext('2d');campaign.drawStandard(g,id,cloth.width);
      return cloth.toDataURL().split(',')[1];
    },id);
    await writeFile(join(root,'colors-'+id+'.png'),Buffer.from(image,'base64'));
  }
}finally{await chromium.close()}
