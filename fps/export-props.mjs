// Run from the checkout root after npm ci. Expose internal builders in memory only.
import {build} from 'esbuild';
import {readFileSync} from 'node:fs';
const out=await build({entryPoints:['fps/props-source.mjs'],bundle:true,loader:{'.bin':'binary'},platform:'node',format:'esm',write:false,
 plugins:[{name:'archive',setup(b){
  b.onLoad({filter:/forgework[.]mjs$/},()=>({contents:"export {Sculpt as Foundry} from './figures/sculpt.mjs'"}));
  b.onLoad({filter:/figures\/arms\.mjs$/},a=>({contents:readFileSync(a.path,'utf8')+'\nexport {firearm};'}));
  b.onLoad({filter:/render\/miniatures\.mjs$/},a=>{
    const s=readFileSync(a.path,'utf8'),start=s.indexOf('export class Kit');
    return {contents:"import * as T from '../../vendor/three.module.min.js';\n"+s.slice(s.indexOf('const box='),start).replace('weatheredMetal()','new T.MeshStandardMaterial()')+s.slice(start,s.indexOf('\n}',start)+2)}
  })
 }}]});
await import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'));
