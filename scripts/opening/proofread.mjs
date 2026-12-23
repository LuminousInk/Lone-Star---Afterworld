// Verify all the local artwork, game links and optional search controls.
import {join} from 'node:path';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {openBrowser} from '../browser.mjs';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';

const [dir='.work/atlas',engine='chromium']=process.argv.slice(2);
const file=f=>join(dir,f);
const hash=b=>createHash('sha256').update(b).digest('hex');
const atlas=file('first-patrols.html'),routes=await readFile(file('scouts.json'));
const trips=JSON.parse(routes);
const {browser,page,errors,warnings,requests}=await openBrowser(atlas,{engine,touch:true});
const report={engine,version:browser.version(),game:hash(await readFile('dist/owb-texas-3d.html')),
  atlas:hash(await readFile(atlas)),routes:hash(routes),errors,warnings,requests,sizes:{}};
const pic=async tag=>page.screenshot({path:file(engine+'-'+tag+'.jpg'),type:'jpeg',quality:93,scale:'css'});
const visible=()=>page.locator('article:visible').count();
try{
  const details=await page.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.images].map(img=>img.decode()));
    return [...document.querySelectorAll('article')].map(a=>{
      const [wiki,game]=a.querySelectorAll('a');
      const imgs=[...a.querySelectorAll('img')];
      return [a.id,wiki.getAttribute('href'),game.getAttribute('href'),imgs.map(e=>e.naturalWidth)];
    });
  });
  assert.deepEqual(details,trips.map(({id,file})=>[id,file,'https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/#nations-'+id,[688,240]]));
  assert.deepEqual(trips.map(t=>t.id),FACTIONS);
  report.transitions=trips.reduce((n,t)=>n+2+!!t.out.cache,0);
  assert.equal(report.transitions,115);
  for(const [w,h] of [[1366,768],[1081,700],[767,800],[620,720],[390,844],[320,568]]){
    await page.setViewportSize({width:w,height:h});
    await page.evaluate(()=>{window.scrollTo(0,0);for(const d of document.querySelectorAll('details'))d.open=false});
    const key=w+'x'+h;
    if([1366,390,320].includes(w))await pic(key);
    const check=await page.evaluate(()=>{
      const controls=document.querySelectorAll('input,select,button,article a,summary');
      const bad=[...controls].filter(x=>x.getBoundingClientRect().height<43||x.scrollWidth>x.clientWidth+1)
        .map(x=>x.textContent.trim()).slice(0,4);
      const closed=document.documentElement.scrollWidth;
      for(const d of document.querySelectorAll('details'))d.open=true;
      const expanded=document.documentElement.scrollWidth;
      const clipped=[...document.querySelectorAll('article, .body, .foot, .paper, .line')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.closest('article').id);
      return {closed,expanded,controls:controls.length,bad,clipped};
    });
    console.log(key,JSON.stringify(check).slice(0,250));
    assert.deepEqual(check,{closed:w,expanded:w,controls:159,bad:[],clipped:[]});
    report.sizes[key]=check;
  }
  const query=page.locator('input'),select=page.locator('select');
  await page.setViewportSize({width:390,height:844});
  for(const [type,n] of [['core',5],['texas',14],['expedition',13],['alternate',7],['',39]]){
    await select.selectOption(type);assert.equal(await visible(),n);
  }
  for(const [term,id] of [['Vault Watch Brady','eden'],['KATHRINE TORNI','alamo'],['Iron Spur','tex_bos'],['Nightkin Peacekeepers','austin']]){
    await query.fill(term);
    assert.equal(await visible(),1,term);
    assert.equal(await page.locator('article:visible').getAttribute('id'),id);
  }
  await query.fill('Nothing matches here');
  assert.equal(await visible(),0);
  assert.ok(await page.locator('#empty').isVisible());
  await page.locator('button').tap();
  await page.waitForFunction(()=>document.querySelectorAll('article[hidden]').length===0);
  await select.selectOption('alternate');
  await page.locator('a[href="#austin"]').tap();
  await page.waitForFunction(()=>location.hash==='#austin'&&document.querySelector('#austin').getBoundingClientRect().width>0);
  assert.equal(await visible(),39);
  await page.locator('#austin details').last().locator('summary').tap();
  await page.locator('#austin').scrollIntoViewIfNeeded();
  await pic('austin');
  if(engine==='chromium'){
    await page.setViewportSize({width:718,height:1047});
    await page.emulateMedia({media:'print'});
    const clipped=await page.evaluate(()=>[...document.querySelectorAll('article')].filter(x=>x.scrollHeight>x.clientHeight+1).map(n=>n.id));
    console.log('Print overflow',clipped);
    assert.deepEqual(clipped,[]);
  }
  assert.deepEqual([...errors,...warnings,...requests],[]);
  await writeFile(file(engine+'.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Verified',engine,report.atlas,report.transitions,'campaign positions');
}finally{await browser.close()}
