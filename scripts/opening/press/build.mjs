// Optional, standalone personalisation tool. Nothing in the release needs
// this file. It makes a separate game without reading or uploading saves.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {basename,dirname,resolve} from 'node:path';
import {inline} from '../../bundle.mjs';
import {terminalSkin} from '../../terminal/resources.mjs';
import {tabIcon} from '../../tab-icon.mjs';

const [folder='.work/press',source='dist/owb-texas-3d.html']=process.argv.slice(2);
const here='scripts/opening/press/';
const game=await readFile(source,'utf8');
const digest=s=>createHash('sha256').update(s).digest('hex');
const loaders=new Set();
const clothes={name:'optional-flag-textures',setup(builder){
  builder.onResolve({filter:/^\.\/standards\.mjs$/},args=>{
    if(dirname(args.importer)!==resolve('src/render'))return;
    loaders.add(basename(args.importer));
    return {path:resolve(here,'ink.mjs')};
  });
}};
const normal=await inline('src/ui/main.mjs');
const code=await inline(here+'boot.mjs',[clothes]);
assert.deepEqual([...loaders].sort(),['banners.mjs','signal-flag.mjs']);
const marker='/CAMPAIGN-FLAGS/';
const entry='<script>'+normal+'</script>';
assert.equal(game.split(entry).length,2,'Build the regular game first');
const variant=game.replace(entry,()=>
  '<script type="application/json" id="personal-colours">'+marker+'</script>\n<script>'+code+'</script>')
  .replace('<title>Afterworld × OWB Texas</title>','<title>Afterworld × OWB Texas · Personal colours</title>');
assert.equal(variant.split(marker).length,2);
const font=async name=>{
  const data=await readFile('vendor/fonts/'+name+'.woff2','base64');
  return '@font-face{font-family:'+name.split('-')[0]+name.split('-').at(-1)+';src:url(data:font/woff2;base64,'+data+')}';
};
const style=(await Promise.all(['anton-400','barlow-condensed-600','ibm-plex-mono-500'].map(font))).join('')+
  await terminalSkin([],['enamel','resin','screw','red','down'])+await readFile(here+'desk.css','utf8');
const desk=await inline(here+'desk.mjs');
const paper=await readFile(here+'desk.html','utf8');
const json=JSON.stringify(variant).replaceAll('<','\\u003c');
const html=paper.replace('<!--ICON-->',()=>tabIcon)
  .replace('<!--STYLE-->',()=>'<style>'+style+'</style>')
  .replace('<!--PROGRAM-->',()=>'<script type="application/json" id="blank">'+json+'</script>\n<script>'+desk+'</script>');
await mkdir(folder,{recursive:true});
const out=resolve(folder,'flag-press.html');
assert.notEqual(out,resolve(source));
await writeFile(out,html);
const note={game:digest(game),press:digest(html),size:Buffer.byteLength(html),printing:[...loaders].sort()};
await writeFile(resolve(folder,'press.json'),JSON.stringify(note,null,2)+'\n');
console.log(note);
