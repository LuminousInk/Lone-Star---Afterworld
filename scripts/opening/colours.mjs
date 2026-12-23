// Print an offline inspection sheet from the same paths as the live
// standards. No font, script or image is requested by the document.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {openBrowser} from '../browser.mjs';
import {ORIGINS} from '../../src/sim/canon_texas.mjs';
import {join} from 'node:path';
const [out='.work/standards',mode='']=process.argv.slice(2);
assert.ok(mode===''||mode==='--export');
await mkdir(out,{recursive:true});
const body=`
import {standards,drawStandard} from './src/render/standards.mjs';
import {FACTIONS,ORIGINS} from './src/sim/canon_texas.mjs';
const table=document.createElement('canvas');table.width=1305;table.height=2096;
const g=table.getContext('2d',{willReadFrequently:true});g.fillStyle='#111513';g.fillRect(0,0,table.width,table.height);
g.fillStyle='#efdbab';g.font='32px Label';g.fillText('TEXAS   /   CAMPAIGN STANDARDS',30,45);
g.font='20px Label';g.fillStyle='#f6ca78';g.textAlign='right';g.fillText('39 NATIONS',1272,44);
window.inspect=async()=>{
 const result=[];
 for(const [i,id] of FACTIONS.entries()){
   const raw=document.createElement('canvas');raw.width=512;raw.height=320;
   const ink=raw.getContext('2d',{willReadFrequently:true});
   drawStandard(ink,id,512);
   const normal=raw.toDataURL();
   ink.clearRect(0,0,512,320);
   drawStandard(ink,id,512,true);
   const distressed=raw.toDataURL();
   ink.clearRect(0,0,512,320);
   drawStandard(ink,id,512,true);
   const finish=raw.toDataURL();
   const x=24+253*(i%5),y=81+251*Math.floor(i/5);
   g.drawImage(raw,x,y,246,154);
   g.textAlign='left';g.font='19px Label';g.fillStyle='#dbaf65';
   g.fillText(ORIGINS[id].tag,x+2,y+183);
   g.font='21px Label';g.fillStyle='#e4e6db';
   g.fillText(ORIGINS[id].name,x+2,y+208,237);
   result.push({id,normal,distressed,reproduced:distressed===finish});
 }
 return {list:result,canvas:table.toDataURL(),roster:Object.keys(standards)};
};`;
// The title is drawn only after the bundled type is ready.
const script=(await build({stdin:{contents:body,resolveDir:process.cwd()},write:false,platform:'browser',bundle:true,format:'iife',loader:{'.svg':'text'}})).outputFiles[0].text;
const font=(await readFile('vendor/fonts/barlow-condensed-600.woff2')).toString('base64');
const file=join(out,'proof.html');
await writeFile(file,'<!doctype html><meta charset=utf-8><style>@font-face{font-family:Label;src:url(data:font/woff2;base64,'+font+') format("woff2")}</style><body><script>document.fonts.load("20px Label").then(()=>{'+script+'})</script>');
const {browser,page,errors,warnings,requests}=await openBrowser(file);
try{
 await page.waitForFunction(()=>!!window.inspect);
 const {canvas,list,roster}=await page.evaluate(()=>window.inspect());
 assert.deepEqual(roster,list.map(item=>item.id));
 const bytes=url=>Buffer.from(url.split(',')[1],'base64');
 const hash=url=>createHash('sha256').update(bytes(url)).digest('hex');
 const proof=list.map(({id,normal,distressed,reproduced})=>{
    assert.ok(reproduced,id);assert.notEqual(normal,distressed);
    return {id,field:hash(normal),receiver:hash(distressed)};
 });
 assert.equal(new Set(proof.map(v=>v.field)).size,39);
 assert.equal(new Set(proof.map(v=>v.receiver)).size,39);
 assert.deepEqual([...errors,...warnings,...requests],[]);
 if(mode==='--export'){
   // Keep the three-letter names used by the optional personal flag press.
   // Raw canvas PNGs retain the alpha channel along the damaged fly.
   const tags=list.map(({id})=>ORIGINS[id].tag);
   assert.equal(new Set(tags).size,list.length);
   for(const [folder,key] of [['clean','normal'],['worn','distressed']]){
     const target=join(out,folder);await mkdir(target,{recursive:true});
     for(const [i,row] of list.entries()){
       assert.match(tags[i],/^[A-Z0-9]{3}$/);
       await writeFile(join(target,tags[i]+'.png'),bytes(row[key]));
     }
   }
 }
 await writeFile(join(out,'flags.png'),bytes(canvas));
 await writeFile(join(out,'flags.json'),JSON.stringify(proof,null,2)+'\n');
 console.log(proof.length,'distinct, reproducible campaign flags');
}finally{await browser.close()}
