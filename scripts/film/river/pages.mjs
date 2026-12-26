import {writeFileSync,readFileSync,existsSync,mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {launch} from '../../browser.mjs';
import {draft,script,cue,deck,premise,how,after} from './draft.mjs';
const sharp=createRequire(import.meta.url)('sharp');
sharp.concurrency(1);
const [film,folder]=process.argv.slice(2);
const save=(p,s)=>writeFileSync(join(folder,p),s);
const styles=readFileSync(new URL('./layout.css',import.meta.url),'utf8');
const two=n=>String(n).padStart(2,'0');
mkdirSync(join(folder,'frames'),{recursive:true});
const images=new Map();
const image=async key=>{
  if(images.has(key))return;
  const name=join(film,key+'.png');
  assert.ok(existsSync(name),name);
  const buf=await sharp(name).resize({width:1006,withoutEnlargement:true}).jpeg({quality:85,mozjpeg:true,chromaSubsampling:'4:4:4'}).toBuffer();
  save('frames/'+key+'.jpg',buf);
  images.set(key,'data:image/jpeg;base64,'+buf.toString('base64'));
};
for(const id of [...draft.map(x=>x[2]),'charm47','leaf36','eyes44','visor61','table5','west32'])await image(id);
const img=(key,alt='')=>'<img src="'+images.get(key)+'" alt="'+alt+'">';
const pages=[];
function add(type,title,content){
  const n=two(pages.length+1);
  pages.push('<section class="'+type+'"><header><em>'+(type==='cover'?'Texas · 2275':'The River')+'</em><span>'+title+'</span></header>'+
    content+'<footer><span>Afterworld × OWB Texas</span><span>Draft 01 &nbsp; / &nbsp; '+n+'</span></footer></section>');
}
add('cover','Opening film &nbsp; / &nbsp; 01:45',
 '<div class="eyebrow">Storyboards & shooting script</div><h1>The River</h1><figure>'+img('table4','A worn green chair at an empty card table')+
 '</figure><small>Abilene &nbsp; · &nbsp; Night</small><p>'+premise+'</p><p class="sub">One voice, low and a little dry. She’s speaking into a radio to somebody she knows. Let her enjoy the line about the Hand Gang. She gets to smile once more at the end.</p>');
for(let k=0;k<draft.length;k+=2){
  const pair=draft.slice(k,k+2).map(([,title,key,action,line],j)=>
    '<article><figure>'+img(key,title)+'<figcaption><span class="counter">Shot '+two(1+k+j)+'</span><small>'+cue(k+j)+'</small></figcaption></figure>'+
    '<h3>'+title+'</h3><p class="action">'+action+'</p>'+(line?'<blockquote>“'+line+'”</blockquote>':'')+'</article>').join('');
  const last=k===draft.length-1;
  add('pair',last?'Last transmission':'Picture & sound',pair+(last?'<figure>'+img('table1','Two private cards, face down')+'</figure><p class="coda">Leave the chair empty. We’ve heard who’ll be sitting there.</p>':''));
}
add('end','Notes for the reader','<figure>'+img('table5','The two of hearts beside Austin')+'</figure>'+
  '<h2>Why the river?</h2><p>'+after+'</p><small>At the table</small><p class="action">'+how+'</p>'+
  '<small>In the cut</small><p class="action">The same armored glove shoves caps across the table and takes a little tin star from an open palm. The first gesture is a threat. The second is careful.</p>'+
  '<small>About this draft</small><p class="action">The dispatcher, her brother and the Tuesday game belong to this proposed story. These are working 3D frames. The narration and timings are on paper for now.</p>');
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>The River · Shooting script</title><style>'+styles+'</style><body>'+pages.join('')+'</body></html>';
save('the-river.txt',script);save('the-river.html',html);
const browser=await launch('chromium');
try{
  const page=await browser.newPage({offline:true,viewport:{width:390,height:844}});
  await page.goto(pathToFileURL(resolve(folder,'the-river.html')).href,{timeout:180000});
  assert.ok(await page.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth)));
  for(const width of [320,390,580,1366]){
    await page.setViewportSize({width,height:844});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);
  }
  await page.emulateMedia({media:'print'});
  const stats=await page.evaluate(()=>Array.from(document.querySelectorAll('section'),s=>{
    const foot=s.querySelector('footer').getBoundingClientRect();
    return [s.scrollHeight-s.clientHeight,Math.round(s.getBoundingClientRect().bottom-foot.bottom)];
  }));
  console.log('Page bottom margins',JSON.stringify(stats));
  await page.pdf({path:join(folder,'the-river.pdf'),printBackground:true,preferCSSPageSize:true,tagged:true});
  assert(stats.every(([overflow,gap])=>overflow===0&&gap>=22),'Tight page');
}finally{await browser.close()}
