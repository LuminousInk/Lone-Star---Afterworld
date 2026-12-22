// Optional editable exports. These aren't required to build or play the HTML.
import {build} from 'esbuild';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {exportFigure} from './crew/glb.mjs';

const dir=resolve(process.argv[2]||'.work/crew');
const temp=await mkdtemp(join(tmpdir(),'field-crew-'));
try{
  await mkdir(dir,{recursive:true});
  const outfile=join(temp,'app.mjs');
  await build({entryPoints:['src/render/figures/atelier/index.mjs'],format:'esm',platform:'node',
    bundle:true,outfile,loader:{'.bin':'binary'}});
  const {makeLook,looks}=await import(pathToFileURL(outfile));
  const records=[];
  for(const look of process.argv.length>3?process.argv.slice(3):Object.keys(looks)){
    const obj=makeLook(look,undefined,true);
    const file=look+'.glb';
    const record=await exportFigure(obj,join(dir,file));
    records.push({file,...record});console.log(record);
  }
  await writeFile(join(dir,'crew.json'),JSON.stringify(records,null,2)+'\n');
}finally{await rm(temp,{force:true,recursive:true})}
