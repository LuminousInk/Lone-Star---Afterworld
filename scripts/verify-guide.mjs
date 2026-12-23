// Check the actual static guide next to the extracted game from the player pack.
// The guide itself uses no scripts. Following a link opens a paused briefing.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {openBrowser} from './browser.mjs';
import {checkCompanion} from './opening/portable.mjs';
import {MOMENTS} from '../src/sim/moments.mjs';
import {deserialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
const [folder='.work/pack/extracted',out='.work/guide',limit='links']=process.argv.slice(2);
const guide=resolve(folder,'FIELD-GUIDE.html'),game=resolve(folder,'play/owb-texas-3d.html');
const href=pathToFileURL(game).href;
const sha=async file=>createHash('sha256').update(await readFile(file)).digest('hex');
const digest=await sha(game);
assert.equal(digest,await sha('dist/owb-texas-3d.html'));
// Match the extracted bytes and game states to the eight decisions and
// the full four-position route before opening the offline field guide.
const proof=async key=>JSON.parse(await readFile('artifacts/phases/p7/'+key+'.json','utf8'));
const photos=await proof('register/portraits');
assert.equal(Object.keys(photos.images).length,16);
assert.equal(await sha(join(folder,'Portraits.jpg')),photos.sha256);
const source=(await readFile('docs/TERMINAL.md','utf8')).split('## Implementation')[0];
const terminal=await readFile(join(folder,'TERMINAL.md'),'utf8');
assert.equal(terminal,source.replace(/https:\/\/[^/]+\.chatgpt\.site\/#nations/g,'play/owb-texas-3d.html#nations')
  .replace(/https:\/\/[^/]+\.chatgpt\.site\/first-patrols\.html/g,'play/first-patrols.html'));
const patrols=limit==='links'?await checkCompanion(resolve(folder,'play')):null;
const campaign=await proof('advisors/thirteen-promises');
const carnet=await proof('advisors/promises-pack');
assert.equal(campaign.manifest.game,digest);
assert.equal(await sha(join(folder,'Eden/START-HERE.txt')),carnet.guide);
const positions=[];
for(const row of campaign.manifest.saves){
  assert.match(row.file,/^0[1-4]-[a-z-]+\.owb-save\.json$/);
  const path=join(folder,'Eden',row.file);
  assert.equal(await sha(path),row.sha256);
  const s=deserialize(await readFile(path,'utf8'));
  assert.equal(s.day,row.day);assert.equal(s.player,'eden');
  positions.push(stateHash(s));
}
assert.deepEqual(positions,campaign.imports);
const starts=new Map();
for(const {file,imported} of (await proof('examples')).trials){
  if(starts.has(file))assert.equal(starts.get(file),imported);
  starts.set(file,imported);
}
assert.equal(starts.size,8);
for(const [file,hash] of starts){
  assert.equal(stateHash(deserialize(await readFile(join(folder,'saves',file),'utf8'))),hash);
}
const {page,browser,errors,warnings,requests}=await openBrowser(guide);
const report={sha256:digest,guide:await sha(guide),patrols,positions,starts:[...starts.values()],layouts:[],links:[],errors,warnings};
try {
  await mkdir(out,{recursive:true});
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(photo=>photo.decode()))});
  assert.equal(await page.locator('script').count(),0);
  assert.equal(await page.locator('details').count(),10);
  assert.equal(await page.locator('details[open]').count(),0);
  assert.ok((await page.locator('footer').innerText()).includes(digest.slice(0,12)));
  assert.equal(await page.locator('#promises h2').innerText(),'Thirteen Promises');
  assert((await page.locator('#promises').innerText()).includes('Importing a file replaces the main autosave.'));
  assert.deepEqual(await page.locator('#promises img').evaluate(img=>[img.naturalWidth,img.naturalHeight]),[1366,768]);
  assert.equal(await page.locator('a').evaluateAll(links=>links.filter(a=>a.protocol!=='file:').length),0);
  const urls=await page.locator('.entry a').evaluateAll(items=>items.map(e=>e.href));
  assert.equal(await page.locator('.launch').evaluate(e=>e.href),href);
  assert.equal(await page.locator('.tutorial').evaluate(e=>e.href),href+'#learn');
  assert.equal(await page.locator('.patrols').evaluate(e=>e.href),new URL('first-patrols.html',href).href);
  assert.deepEqual(urls,MOMENTS.map(({id})=>href+'#play-'+id));
  for(const [width,height] of [[1366,768],[768,1024],[390,844],[320,568],[844,390]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:join(out,'guide-'+width+'.jpg'),quality:92});
    await page.locator('nav a[href="#promises"]').click();
    await page.locator('#promises h2').waitFor({state:'visible'});
    assert.equal(new URL(page.url()).hash,'#promises');
    assert.equal(await page.locator('#promises h2').evaluate(el=>el.getBoundingClientRect().top<innerHeight),true);
    await page.locator('#promises').screenshot({path:join(out,'promises-'+width+'.jpg'),quality:92});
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
          e.matches('nav a,.play,.patrols,summary')&&b.height<44;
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
  report.pass=report.links.length===MOMENTS.length&&!!report.lesson&&report.patrols?.game===digest;
  report.requests=requests.filter(url=>url.split('#')[0]!==href);
  console.log('Pass',report.links.length,'links followed,',report.layouts.length,'layouts. SHA-256',report.guide);
  await writeFile(join(out,'guide.json'),JSON.stringify(report,null,2)+'\n');
}finally{await browser.close()}
