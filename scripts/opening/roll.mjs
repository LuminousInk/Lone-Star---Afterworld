// Make a single zoomable contact sheet from the alpha-tested WebGL views.
import {openBrowser} from '../browser.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {FACTIONS,ORIGINS} from '../../src/sim/canon_texas.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {bandsOf} from '../../src/sim/world.mjs';
import {checkCompanies} from './audit.mjs';

const [folder='.work/live-pairs',game='dist/owb-texas-3d.html',sample]=process.argv.slice(2);
const src=name=>join(folder,name);
const sum=b=>createHash('sha256').update(b).digest('hex');
const paint=(await build({stdin:{contents:"import {drawStandard} from './src/render/standards.mjs';window.flag=drawStandard",resolveDir:process.cwd()},
  write:false,platform:'browser',bundle:true,format:'iife',loader:{'.svg':'text'}})).outputFiles[0].text;
const fonts=['anton-400','barlow-condensed-600','ibm-plex-mono-500'];
const font=await Promise.all(fonts.map(async(name,i)=>{
  const f=await readFile('vendor/fonts/'+name+'.woff2');
  return '@font-face{font-family:F'+i+';src:url(data:font/woff2;base64,'+f.toString('base64')+')}';
}));
const info=sample?null:JSON.parse(await readFile(src('pairs.json')));
if(!sample)checkCompanies(info,sum(await readFile(game)));
await writeFile(src('press.html'),'<!doctype html><meta charset=utf-8><style>'+font.join('')+'</style><body><script>'+paint+'</script>');
const {browser,page,errors,warnings,requests}=await openBrowser(src('press.html'));
const ids=sample?FACTIONS.slice(0,+sample):FACTIONS;
try{
  await page.evaluate(async count=>{
    await Promise.all([...document.fonts].map(f=>f.load()));
    const c=document.createElement('canvas');window.paper=c;
    c.width=1650;c.height=144+486*Math.ceil(count/3);
    const g=c.getContext('2d',{willReadFrequently:true});
    g.fillStyle='#121711';g.fillRect(0,0,c.width,c.height);
    g.fillStyle='#d9a644';g.fillRect(24,22,c.width-48,3);
    g.fillStyle='#fbe7b6';g.font='49px F0';g.fillText('TEXAS   /   STARTING BANDS',28,91);
    g.textAlign='right';g.fillStyle='#e7bd72';g.font='26px F2';
    g.fillText('39 NATIONS    +    78 UNIFORMS',c.width-30,84);
    g.font='18px F2';g.fillStyle='#93866d';
    g.fillText('AFTERWORLD × OWB TEXAS    /    FIELD REGISTER    /    DAY 01',c.width-30,c.height-24);
  },ids.length);
  for(const [i,id] of ids.entries()){
    const image=await readFile(src(id+'.png'));
    if(info)assert.equal(sum(image),info.positions[i].sha256);
    await page.evaluate(async({id,name,bands,source,i})=>{
      const image=new Image();image.src=source;await image.decode();
      const g=window.paper.getContext('2d');
      g.save();g.translate(25+537*(i%3),117+486*Math.floor(i/3));
      const back=g.createRadialGradient(262,221,25,262,211,300);
      back.addColorStop(0,'#5c4931');back.addColorStop(.65,'#2c2c24');back.addColorStop(1,'#1a1e1a');
      g.fillStyle=back;g.fillRect(0,0,525,472);g.strokeStyle='#574e3a';g.strokeRect(.5,.5,524,471);
      g.fillStyle='#101613b8';g.fillRect(1,1,523,65);
      g.textAlign='left';g.fillStyle='#ecc679';g.font='23px F2';g.fillText(String(i+1).padStart(2,'0'),18,43);
      g.fillStyle='#ffefc4';g.font='29px F1';g.fillText(name,64,43,346);
      const raw=document.createElement('canvas');raw.width=512;raw.height=320;
      window.flag(raw.getContext('2d',{willReadFrequently:true}),id,512,true);
      g.drawImage(raw,430,7,83,52);
      g.drawImage(image,15,66,495,495*image.height/image.width);
      g.textAlign='center';g.fillStyle='#e6dcc0';g.font='21px F1';
      g.fillText(bands[0],143,450,232);g.fillText(bands[1],378,450,227);
      g.fillStyle='#a17e43';g.fillRect(261,437,2,14);g.restore();
    },{i,id,name:ORIGINS[id].name,bands:bandsOf(newGame(2077,id)).map(b=>b.name),source:'data:image/png;base64,'+image.toString('base64')});
  }
  const jpg=Buffer.from(await page.evaluate(()=>window.paper.toDataURL('image/jpeg',.92).split(',')[1]),'base64');
  assert.deepEqual([...errors,...requests,...warnings],[]);
  await writeFile(src(sample?'sample.jpg':'companies.jpg'),jpg);
  console.log(ids.length,'company photographs',jpg.length,'bytes',sum(jpg));
}finally{await browser.close()}
