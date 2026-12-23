import {build} from 'esbuild';
export async function inline(entry,plugins=[]) {
  const result=await build({entryPoints:[entry],bundle:true,target:'es2022',format:'iife',
    plugins,charset:'utf8', write:false, minify:true, legalComments:'inline',
    loader:{'.geojson':'json','.bin':'binary','.woff2':'dataurl','.webp':'dataurl','.svg':'text','.css':'text'}});
  return result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
}
