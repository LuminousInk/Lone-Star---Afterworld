// Exercise the fragment in an isolated copy of the game. Use real touch
// gestures and check the two downloaded image files, including their alpha.
import {openBrowser,nonblank} from '../browser.mjs';
import {strict as assert} from 'node:assert';
import {mkdtemp,rm,mkdir,copyFile,writeFile,readFile,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {PNG} from 'pngjs';
const [html='dist/owb-texas-3d.html',out='.work/crew/portrait']=process.argv.slice(2);
const temp=await mkdtemp(join(tmpdir(),'portrait-')),file=join(temp,'texas.html');
await mkdir(out,{recursive:true});await copyFile(html,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file,{
  view:{width:390,height:844},look:'rose',touch:true,scale:2
});
page.setDefaultTimeout(90000);
const ward=key=>page.locator('[data-ward="'+key+'"]');
const report={browser:browser.version(),errors,warnings,requests,photos:[],downloads:[]};
async function shot(id){
  const path=join(out,id+'.png');
  const issues=await page.evaluate(()=>{
    const sel=document.querySelector('.ward-print')||document.querySelector('.wardrobe');
    const bad=[];
    for(const el of sel.querySelectorAll('a,button,.ward-head,.ward-shell,.ward-options,footer,img')){
      if(!el.clientWidth)continue;
      const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
      const top=document.elementFromPoint(cx,cy);
      if(r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||
         el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2||
         (el.matches('button,a')&&!el.contains(top)))
        bad.push([el.className||el.dataset.ward||el.tagName,r.x,r.y,r.width,r.height,top?.tagName]);
    }
    return bad;
  });
  await page.screenshot({path,scale:'css'});
  report.photos.push({id,...await nonblank(path),issues});
  console.log(id,issues);assert.deepEqual(issues,[]);
}
try{
  await page.waitForFunction(()=>Number(document.querySelector('dialog canvas')?.dataset.frame)>0);
  assert.equal(await page.locator('dialog h2').textContent(),'Rose Assaultron');
  assert.equal(await ward('reference').getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>window.__OWB_3D__.hash()),null);
  await shot('opened');
  await ward('camera').tap();
  await page.waitForFunction(()=>document.querySelector('.ward-print img')?.naturalWidth===958);
  const size=await page.locator('.ward-print img').evaluate(i=>[i.naturalWidth,i.naturalHeight]);
  assert.deepEqual(size,[958,1280]);await shot('print');
  for(const ext of ['jpg','png']){
    const [d]=await Promise.all([page.waitForEvent('download'),page.locator('.ward-print a[download$="'+ext+'"]').tap()]);
    const path=join(out,'portrait.'+ext);assert.equal(d.suggestedFilename(),'Texas-rose.'+ext);await d.saveAs(path);
    const bytes=(await stat(path)).size;assert.ok(bytes>40000&&bytes<1500000);
    report.downloads.push({type:ext,bytes});
    if(ext==='png'){
      const {width,height,data}=PNG.sync.read(await readFile(path));
      assert.deepEqual([width,height],[958,1280]);
      const pixel=(x,y)=>Array.from(data.subarray((y*width+x)*4,(y*width+x)*4+4));
      assert.equal(pixel(8,12)[3],0);assert.equal(pixel(912,878)[3],0);
      assert.equal(pixel(610,254)[3],255);assert.ok(pixel(610,254)[0]>pixel(610,254)[1]);
      let opaque=0;for(let i=3;i<data.length;i+=4)if(data[i]>240)opaque++;
      report.opaquePixels=opaque;assert.ok(opaque>300000&&opaque<680000);
    }else report.jpg=size;
  }
  await page.setViewportSize({width:320,height:568});await shot('compact-print');
  await page.locator('.ward-print button').tap();
  await page.waitForFunction(()=>!document.querySelector('.ward-print'));
  await shot('compact-model');
  await page.setViewportSize({width:568,height:320});await shot('horizontal-model');
  await page.setViewportSize({width:320,height:568});
  await ward('wear').tap();
  assert.equal(await page.locator('#main [data-do=outfits]').textContent(),'Rose · Ink');
  assert.equal(await page.evaluate(()=>window.__OWB_3D__.state()),null);
  assert.equal(await page.evaluate(()=>location.hash),'');
  await page.reload({waitUntil:'load'});
  assert.equal(await page.locator('dialog').count(),0);
  await page.evaluate(()=>location.hash='constructor');assert.equal(await page.locator('dialog').count(),0);
  await page.evaluate(()=>location.hash='scout');await page.waitForFunction(()=>Number(document.querySelector('dialog canvas')?.dataset.frame)>0);
  assert.equal(await page.locator('dialog h2').textContent(),'Feather scout');
  await ward('close').tap();
  assert.equal(await page.evaluate(()=>window.__OWB_3D__.hash()),null);
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>location.hash='rose');
  await page.waitForFunction(()=>Number(document.querySelector('dialog canvas')?.dataset.frame)>0);
  await ward('wear').tap();
  const tap=name=>page.locator('[data-do="'+name+'"]:visible').first().tap();
  await tap('nations');await tap('nationList');await page.locator('#nation-search').fill('Eden');
  await page.locator('[data-preview=eden]').tap();await tap('select:eden');
  await tap('begin');
  await page.waitForFunction(()=>__OWB_3D__.ui().modal==='briefing');
  const members=await page.evaluate(()=>__OWB_3D__.state().bands.filter(b=>b.factionId==='eden'));
  assert.equal(members.length,2);assert.equal(members[0].look,'rose');assert.ok(members[0].ink);
  assert.equal(members[1].look,undefined);
  report.origin='eden';report.band=members[0].id;report.finish='ink';
  report.hash=await page.evaluate(()=>window.__OWB_3D__.hash());
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>!!document.querySelector('#main [data-do=continue]'));
  await tap('outfits');await ward('metal').tap();await ward('after').tap();await ward('wear').tap();
  await tap('continue');await page.waitForFunction(()=>!!__OWB_3D__.state());
  assert.equal(await page.evaluate(()=>__OWB_3D__.hash()),report.hash);
  report.continueUnchanged=true;
  assert.deepEqual([...errors,...warnings,...requests],[]);
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Verified',report.downloads,report.opaquePixels);
}catch(e){
  console.error(e);console.error({errors,warnings,requests});
  await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});process.exitCode=1;
}finally{await browser.close();await rm(temp,{recursive:true,force:true})}
