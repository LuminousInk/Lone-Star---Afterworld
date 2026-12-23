import {inline} from './bundle.mjs';
import {openBrowser} from './browser.mjs';
import {mkdtemp,writeFile,readFile,rm,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {PNG} from 'pngjs';
import {FACTIONS,ORIGINS} from '../src/sim/canon_texas.mjs';
import {newGame,serialize} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {tick} from '../src/sim/tick.mjs';

const dest=process.argv[2]||'artifacts/phases/p7/models/';
const portraits=process.argv[3];
const hash=data=>createHash('sha256').update(data).digest('hex');
const dir=await mkdtemp(join(tmpdir(),'texas-outfits-')),file=join(dir,'register.html');
const late=newGame(2082,'tex_bos');
while(late.day<143){playBot(late);assert.ok(tick(late))}
assert.equal(stateHash(late),'05a021ee1304d11b');
async function font(name,f){
  const data=await readFile('vendor/fonts/'+f+'.woff2');
  return '@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+data.toString('base64')+')}';
}
try{
  await mkdir(dest,{recursive:true});
  if(portraits)await mkdir(portraits,{recursive:true});
  const css=await font('Mono','ibm-plex-mono-500')+await font('Condensed','barlow-condensed-700');
  const lab=await inline('scripts/field-models.mjs');
  await writeFile(file,'<!doctype html><meta charset="utf-8"><style>'+css+'</style><script>'+lab+'</script>');
  const {page,browser,errors,warnings,requests}=await openBrowser(file);
  const report={browser:browser.version(),fixture:hash(lab),seed:2077,late:stateHash(late),
    records:[],sheets:[],errors,warnings,requests};
  try{
    await page.evaluate(async()=>{await Promise.all([...document.fonts].map(f=>f.load()))});
    for(let i=0;i<=FACTIONS.length;i++){
      const example=i===FACTIONS.length,id=example?'tex_bos':FACTIONS[i],o=ORIGINS[id];
      const s=example?late:newGame(2077,id);
      if(i%10===0)await page.evaluate(n=>beginSheet(n),1+i/10);
      for(const [position,b] of bandsOf(s).entries()){
        const p={id,position,angle:position?-.41:-.53,save:example?serialize(s):null};
        const {image,webp,...data}=await page.evaluate(p=>portrait(p),p);
        assert.equal(data.band,b.name);assert.equal(data.ribbons,b.customs.length);
        assert.equal(data.emblem,!data.bird);
        assert.ok(data.programsOK&&!data.glError&&data.triangles>15000);
        const png=Buffer.from(image.split(',')[1],'base64');
        const raw=PNG.sync.read(png);
        assert.deepEqual([raw.width,raw.height],[400,400]);
        let covered=0;
        for(let k=3;k<raw.data.length;k+=4)if(raw.data[k]>180)covered++;
        assert.ok(covered>12000&&covered<158000,'Blank or clipped '+b.name);
        await page.evaluate(p=>addPortrait(p),{index:i%10,title:b.name,slot:position,image,
          color:o.color,name:o.name+(example?'   /   Day 143':'')});
        assert.match(webp,/^data:image\/webp;base64,/);
        const encoded=Buffer.from(webp.split(',')[1],'base64');
        if(portraits)await writeFile(join(portraits,(example?'dallas143':id)+'-'+position+'.webp'),encoded);
        report.records.push({id,position,day:s.day,...data,covered,digest:hash(png),webp:hash(encoded)});
      }
      if(i%10===9){
        const name='roster-'+(1+Math.floor(i/10))+'.jpg';
        const image=Buffer.from((await page.evaluate(()=>sheet())).split(',')[1],'base64');
        await writeFile(join(dest,name),image);
        report.sheets.push({name,sha256:hash(image)});
        console.log('Wrote',name,report.records.length,'uniforms');
      }
    }
    assert.equal(report.records.length,80);
    assert.equal(new Set(report.records.map(r=>r.cover).filter(Boolean)).size,11);
    assert.equal(new Set(report.records.slice(0,78).map(r=>r.digest)).size,78);
    assert.equal(report.records.at(-2).ribbons,5);
    assert.deepEqual([...errors,...warnings,...requests],[]);
    await writeFile(join(dest,'report.json'),JSON.stringify(report,null,2)+'\n');
  }finally{await browser.close()}
}finally{await rm(dir,{recursive:true,force:true})}
