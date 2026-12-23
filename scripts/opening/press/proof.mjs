// All test designs are generated here, from solid bands of dye.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {PNG} from 'pngjs';
import {openBrowser} from '../../browser.mjs';
import {ORIGINS,FACTIONS} from '../../../src/sim/canon_texas.mjs';

const [dir='.work/press',engine='chromium']=process.argv.slice(2);
const path=join(dir,engine);
const built=JSON.parse(await readFile(join(dir,'press.json')));
const file=join(dir,'flag-press.html');
const sum=data=>createHash('sha256').update(data).digest('hex');
assert.equal(sum(await readFile(file)),built.press);
await mkdir(path,{recursive:true});
const {page,browser,requests,errors,warnings}=await openBrowser(file,{engine});
const out={...built,engine,version:browser.version(),errors,warnings,requests,sizes:{}};
const act=id=>page.locator('#'+id).click();
const wait=async n=>page.waitForFunction(n=>document.getElementById('total').textContent===String(n).padStart(2,'0')+' / 39'&&
  !document.querySelector('select').disabled,n);
const flag=async()=>page.locator('canvas').evaluate(async c=>{
  const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const hash=await crypto.subtle.digest('SHA-256',pixels);
  return [...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('');
});
const select=key=>page.locator('select').selectOption(key);
const load=(field,files)=>page.locator('#'+field).setInputFiles(files,{timeout:60000});
const addition=(name,buffer)=>({name,buffer,mimeType:'image/png'});
const dye=n=>{
  const p=new PNG({width:80,height:50});
  for(let i=0;i<p.data.length;i+=4){
    const x=(i/4)%80,y=Math.floor(i/(4*80));
    p.data.set(Math.abs(x-40)+Math.abs(y-25)<16?[230,41+n,99,255]:
      y>=20&&y<30?[244,189,72,255]:[22+n,81,87+n,255],i);
  }
  return PNG.sync.write(p);
};
const capture=async name=>page.screenshot({path:join(path,name+'.jpg'),type:'jpeg',quality:92,fullPage:true});
try{
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  assert.equal(await page.locator('option').count(),39);
  const original=await flag();
  await act('prev');assert.equal(await page.locator('select').inputValue(),FACTIONS.at(-1));
  await act('next');assert.equal(await flag(),original);
  await capture('press');
  await load('onefile',addition('invalid.png',Buffer.from('<script>throw Error("invalid")</script>')));
  await page.waitForFunction(()=>document.querySelector('.error'));
  assert.equal(original,await flag());assert(await page.locator('#save').isDisabled());
  await load('onefile',addition('personal-file-09.png',dye(16)));
  await wait(1);
  const custom=await flag();
  assert.notEqual(original,custom);
  await act('clean');assert.notEqual(custom,await flag());
  await act('worn');assert.equal(custom,await flag());
  await capture('personal');
  await act('reset');await wait(0);
  assert.equal(original,await flag());
  await load('manyfiles',[
    ...FACTIONS.map((id,i)=>addition(ORIGINS[id].tag+'.png',dye(i))),
    addition('not-a-tag.png',dye(15)),addition('edn.png',dye(21))
  ]);
  await wait(39);
  assert.match(await page.locator('#feedback').textContent(),/Skipped 2/);
  const unique=new Set();
  for(const id of FACTIONS){await select(id);unique.add(await flag())}
  assert.equal(unique.size,39);
  out.unique=unique.size;
  await select('coalition');
  for(const [width,height] of [[1366,768],[1024,600],[768,1024],[568,320],[390,844],[320,568]]){
    await page.setViewportSize({width,height});
    const metrics=await page.evaluate(()=>{
      const exceeds=document.documentElement.scrollWidth-innerWidth;
      const keys=[...document.querySelectorAll('button,select')];
      const missing=keys.filter(el=>{
        const r=el.getBoundingClientRect();
        return r.left<0||r.right>innerWidth||r.width<41||r.height<41;
      }).map(el=>el.id);
      return {exceeds,missing,keys:keys.length,height:document.documentElement.scrollHeight};
    });
    if(width===390)await capture('phone');
    out.sizes[width+'x'+height]=metrics;
    assert.equal(metrics.exceeds,0);
    assert.deepEqual(metrics.missing,[]);
    if(width===1366)assert.ok(metrics.height<=height);
  }
  await page.setViewportSize({width:1366,height:768});
  const transfer=page.waitForEvent('download');
  await act('save');
  const output=await transfer;
  assert.equal(output.suggestedFilename(),'owb-texas-personal.html');
  const dest=join(path,output.suggestedFilename());
  await output.saveAs(dest);
  const html=await readFile(dest,'utf8');
  const records=JSON.parse(html.match(/id="personal-colours">([^<]+)<\/script>/)[1]);
  assert.deepEqual(Object.keys(records),FACTIONS);
  assert(!html.includes('personal-file-09.png')&&!html.includes('/CAMPAIGN-FLAGS/'));
  assert(!html.includes('not-a-tag.png'));
  for(const [index,id] of FACTIONS.entries()){
    const encoded=records[id];
    assert.match(encoded,/^data:image\/png;base64,[0-9A-Za-z+/]+=*$/);
    const {data,width,height}=PNG.sync.read(Buffer.from(encoded.split(',')[1],'base64'));
    assert.equal(width,768);assert.equal(height,480);
    assert.deepEqual([...data.subarray(0,4)],[22+index,81,87+index,255]);
  }
  out.personal=sum(html);out.bytes=Buffer.byteLength(html);
  assert.deepEqual([...errors,...warnings,...requests],[]);
  await writeFile(join(path,'proof.json'),JSON.stringify(out,null,2)+'\n');
  console.log(engine,unique.size,'distinct uploads, 6 layouts,',out.bytes,'bytes');
}finally{await browser.close()}
