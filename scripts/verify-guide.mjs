// Check the actual static guide next to the extracted game from the player pack.
// The guide itself uses no scripts. Following a link opens a paused briefing.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {openBrowser} from './browser.mjs';
import {MOMENTS} from '../src/sim/moments.mjs';
const [folder='.work/pack/extracted',out='.work/guide',limit='links']=process.argv.slice(2);
const guide=resolve(folder,'FIELD-GUIDE.html'),game=resolve(folder,'play/owb-texas-3d.html');
const href=pathToFileURL(game).href;
const sha=async file=>createHash('sha256').update(await readFile(file)).digest('hex');
const digest=await sha(game);
assert.equal(digest,await sha('dist/owb-texas-3d.html'));
const {page,browser,errors,warnings,requests}=await openBrowser(guide);
const report={sha256:digest,guide:await sha(guide),layouts:[],links:[],errors,warnings};
try {
  await mkdir(out,{recursive:true});
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(photo=>photo.decode()))});
  assert.equal(await page.locator('script').count(),0);
  assert.equal(await page.locator('details').count(),10);
  assert.equal(await page.locator('details[open]').count(),0);
  assert.ok((await page.locator('footer').innerText()).includes(digest.slice(0,12)));
  const urls=await page.locator('.entry a').evaluateAll(items=>items.map(e=>e.href));
  assert.equal(await page.locator('.launch').evaluate(e=>e.href),href);
  assert.equal(await page.locator('.tutorial').evaluate(e=>e.href),href+'#learn');
  assert.deepEqual(urls,MOMENTS.map(({id})=>href+'#play-'+id));
  for(const [width,height] of [[1366,768],[768,1024],[390,844],[320,568],[844,390]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:join(out,'guide-'+width+'.jpg'),quality:92});
    await page.locator('nav a[href="#moments"]').click();
    await page.screenshot({path:join(out,'moments-'+width+'.jpg'),quality:92});
    const summaries=await page.locator('summary').all();
    for(const item of summaries)await item.click();
    assert.equal(await page.locator('details p:visible').count(),10);
    const trial=await page.evaluate(()=>({
      width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,
      failures:[...document.querySelectorAll('h1,h2,h3,a,summary,article,p,img')].filter(e=>{
        const b=e.getBoundingClientRect();
        return b.left<-.5||b.right>innerWidth+.5||e.scrollWidth>e.clientWidth+2&&e.clientWidth||
          e.matches('.launch,.play,summary')&&b.height<44;
      }).map(e=>e.localName+' '+e.textContent.slice(0,25))
    }));
    assert.equal(trial.overflow,0);assert.deepEqual(trial.failures,[]);
    report.layouts.push(trial);
    for(const item of summaries)await item.click();
    assert.equal(await page.locator('details[open]').count(),0);
    console.log('Verified guide at',width,height);
  }
  assert.deepEqual([...errors,...warnings,...requests],[]);
  if(limit==='links'){
    for(const [index,m] of MOMENTS.entries()){
      await page.locator('.entry a').nth(index).click();
      await page.locator('.moments-panel').waitFor({state:'visible'});
      assert.equal(page.url(),href+'#play-'+m.id);
      const key=await page.evaluate(()=>__OWB_3D__.ui().tab);
      const visible=await page.locator('.moments-panel [data-field=tab]').inputValue();
      assert.equal(visible,m.id);
      assert.equal(key,m.id);
      assert.equal(await page.evaluate(()=>__OWB_3D__.hash()),null);
      report.links.push(m.id);
      console.log('Opened moment',m.id);
      await page.goBack({waitUntil:'domcontentloaded'});
      await page.locator('.entry a').first().waitFor({state:'visible'});
    }
    assert.deepEqual(requests.map(url=>url.split('#')[0]),Array(10).fill(href));
    await page.locator('.tutorial').click({timeout:125000});
    await page.locator('.first-week[data-step="junction"]').waitFor({state:'visible',timeout:125000});
    assert.equal(await page.evaluate(()=>__OWB_3D__.state().player),'eden');
    report.lesson=await page.evaluate(()=>__OWB_3D__.hash());
    assert.deepEqual(requests.map(url=>url.split('#')[0]),Array(11).fill(href));
    assert.deepEqual([...errors,...warnings],[]);
  }
  report.pass=report.links.length===MOMENTS.length&&!!report.lesson;
  report.requests=requests.filter(url=>url.split('#')[0]!==href);
  console.log('Pass',report.links.length,'links followed,',report.layouts.length,'layouts. SHA-256',report.guide);
  await writeFile(join(out,'guide.json'),JSON.stringify(report,null,2)+'\n');
}finally{await browser.close()}
