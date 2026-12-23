// A printable index of all sixteen models, rendered from the same studio
// photographs as the offline catalog. There is no 3D or network dependency.
import {packHeads} from '../crew/pack-heads.mjs';
import {terminalSkin} from '../terminal/resources.mjs';
import {openBrowser} from '../browser.mjs';
import {mkdtemp,readFile,writeFile,mkdir,readdir,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {looks} from '../../src/sim/appearances.mjs';
import {LEGENDS,OFFICES} from '../../src/sim/legends.mjs';
const [out='.work/roster',portraits]=process.argv.slice(2);
const width=portraits?1696:1440;
const folder=await mkdtemp(join(tmpdir(),'texas-roster-')),pageFile=join(folder,'roster.html');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const images={},heads={},cards=[],fonts=[];
const ids=['scout','mohawk','rose','oracle','flint','marshal','ribbon','ranger',
  'halo','witch','duelist','warden','t51','patrol','foundry','recon'];
assert.deepEqual(new Set(ids),new Set(Object.keys(looks)));
for(const file of await readdir('vendor/fonts')){
  const [,family,weight]=file.match(/(.+)-(\d+)\.woff2/);
  const bytes=await readFile(join('vendor/fonts',file));
  fonts.push(`@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${bytes.toString('base64')})}`);
}
for(const id of ids){
  const bytes=await readFile(portraits?join(portraits,id+'.png'):'artifacts/frontier/studio/'+id+'.jpg');
  images[id]=hash(bytes);
  if(portraits)heads[id]=bytes.toString('base64');
  const recruit=LEGENDS[id],label=recruit?recruit.name:looks[id];
  cards.push(`<article>
    <img src="data:image/${portraits?'png':'jpeg'};base64,${bytes.toString('base64')}" alt="${looks[id]}">
    <div><b>${label}</b><small>${recruit?OFFICES[recruit.post]:'Suit'}</small></div>
    <p>${recruit?recruit.perk:'Cosmetic variant'}<span>${recruit?recruit.fee+' caps':'Standard gear'}</span></p>
  </article>`);
}
// A second sheet uses the same head views and lighting as the game.
// It is generated alongside the optional 3D portrait atlas.
const facePlate=portraits?await terminalSkin([],['enamel','screw','abrasion','vent'])+`
body{position:relative;isolation:isolate;background:var(--mould);background-size:cover,1118px;
 padding:38px 48px;color:#ffeaab}
body:after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
 border:1px solid transparent;border-image:var(--abrasion) 80 / 49px / 0 round}
header{border:0;padding:0 13px 0 5px}
h1{font:700 67px/1.05 barlow-condensed;letter-spacing:.012em;color:#f7d383;
 text-shadow:0 -1px #090807,0 2px 1px #2a1c11,0 3px 5px #150f0b}
h1 span{color:inherit}
aside{font-size:24px}
aside strong{color:inherit}
header aside,footer{color:#c7ecac;text-shadow:var(--crt-halo);
 padding:14px 24px;border-radius:15px;box-shadow:var(--deep-rim);background:var(--ink-glaze)}
main{gap:28px 24px}
article{background:var(--ink-glaze);box-shadow:var(--deep-rim);border-radius:20px;overflow:hidden}
article img{aspect-ratio:1;width:100%;height:auto;
 border-radius:17px 17px 0 0;border:4px solid #0c0f0d;border-bottom:1px solid #747260}
article div,article p{padding:0 15px;color:#b0d696}
article div b{color:#f6efcc;font-size:31px}
article div small{color:var(--monitor);font-size:17px;font-weight:500}
article p{margin-top:8px;padding-bottom:16px;font-size:22px}
article p span{color:#f4ce79;font-size:21px}
footer{border:none;margin-top:26px;font-size:25px}
footer strong{font-size:19px;color:#93ee73}
`:'';
const body=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Texas field register</title>
<style>
${fonts.join('\n')}
*{box-sizing:border-box;margin:0}
body{--gold:#f1b256;--ink:#151816;--paper:#fff3d9;background:var(--ink);color:var(--paper);padding:42px 44px 33px;font:500 22px/1 barlow-semi-condensed,sans-serif}
header,footer,article div,p{display:flex;justify-content:space-between;align-items:center}
header{border-top:5px solid var(--gold);padding-top:24px;margin-bottom:28px}
h1{font:400 62px/1.05 anton,sans-serif;letter-spacing:.018em;text-transform:uppercase;white-space:nowrap}
h1 span{margin-right:20px;font:inherit;color:var(--gold)}
aside{text-align:right;font:600 25px/1.2 barlow-condensed,sans-serif}
aside strong{font:500 19px/1.6 ibm-plex-mono,monospace;display:block;color:var(--gold);letter-spacing:.09em}
main{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:32px 20px}
img{display:block;width:100%;height:auto;aspect-ratio:860/1158;object-fit:contain;background:#1b2020}
article div{margin-top:12px;gap:5px}
b{font:700 32px/1.06 barlow-condensed,sans-serif;white-space:nowrap}
small{font:500 16px/1.1 ibm-plex-mono,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--gold)}
p{margin-top:7px;font-size:22px;color:#cbc7ba}
p span{font-size:19px}
footer{margin-top:34px;padding-top:19px;border-top:1px solid #73674e;gap:24px}
footer strong{font:500 18px/1.4 ibm-plex-mono,monospace;letter-spacing:.06em;color:var(--gold)}
${facePlate}
</style>
<header><h1><span>✦</span>${portraits?'Texas field portraits':'Texas field register'}</h1>
<aside><strong>AFTERWORLD × OWB TEXAS</strong>13 advisors &nbsp; / &nbsp; 3 alternate suits</aside></header>
<main>${cards.join('\n')}</main>
<footer><strong>MANAGE → ADVISORS</strong>Pay the listed fee or make a promise. Appoint one advisor per post.</footer>
</html>`;
await mkdir(out,{recursive:true});await writeFile(pageFile,body);
const {browser,page,errors,warnings,requests}=await openBrowser(pageFile,{view:{width,height:2300}});
try{
  const fit=await page.evaluate(async()=>{
    await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()));
    const bad=[...document.querySelectorAll('article div,p,header,footer')].filter(el=>{
      const [a,b]=el.children;
      return (a&&b&&a.getBoundingClientRect().right>b.getBoundingClientRect().left-3)||el.scrollWidth>el.clientWidth;
    }).map(el=>el.textContent);
    return {bad,photos:document.images.length,height:document.body.offsetHeight};
  });
  assert.deepEqual(fit.bad,[]);assert.equal(fit.photos,16);
  let gamePortraits;
  if(portraits){
    // The print order groups like designs. Equipment icons use appearance order.
    const encoded=await page.evaluate(packHeads,Object.keys(looks).map(id=>heads[id]));
    gamePortraits=hash(Buffer.from(encoded,'base64'));
    assert.equal(gamePortraits,hash(await readFile('src/ui/art/outfits.webp')),
      'These heads do not reproduce the current in-game portraits.');
  }
  await page.setViewportSize({width,height:fit.height});
  const picture=join(out,'roster.jpg');
  await page.screenshot({path:picture,quality:92,fullPage:true});
  for(const check of [errors,warnings,requests])assert.deepEqual(check,[]);
  const report={sha256:hash(await readFile(picture)),width,height:fit.height,images,gamePortraits};
  await writeFile(join(out,'roster.json'),JSON.stringify(report,null,2)+'\n');
  console.log(fit,report.sha256);
}finally{await browser.close();await rm(folder,{recursive:true,force:true})}
