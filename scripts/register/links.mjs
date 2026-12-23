// Test the four files through the same relative paths they use on Sites.
// Only this test binds a socket. The server accepts loopback requests for
// the four release bodies, never for a filesystem path supplied by a page.
import {tabIcon} from '../tab-icon.mjs';
import {launch,nonblank} from '../browser.mjs';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';
import {newGame,deserialize} from '../../src/sim/state.mjs';
import {issue} from '../../src/sim/commands.mjs';
import {stateHash} from '../../src/sim/hash.mjs';
const [out='.work/links',engine='chromium',studio='dist/studio.html',game='dist/owb-texas-3d.html',
  collection='dist/models.html',atlas='dist/first-patrols.html']=process.argv.slice(2);
const routes=new Map([['/',await readFile(game)],['/models.html',await readFile(collection)],['/studio.html',await readFile(studio)],
  ['/first-patrols.html',await readFile(atlas)]]);
for(const [path,file] of routes)assert(file.includes(tabIcon),path+' lacks the embedded browser icon');
const digests=Object.fromEntries([...routes].map(([path,body])=>[path,createHash('sha256').update(body).digest('hex')]));
await mkdir(out,{recursive:true});
const report={engine,digests,visited:[],shots:[],errors:[],warnings:[],blocked:[]};
const server=createServer((req,res)=>{
  const file=routes.get(req.url);
  if(!file||req.method!=='GET'){
    report.blocked.push(req.url);res.writeHead(404);res.end();return;
  }
  report.visited.push(req.url);
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':file.length,'Cache-Control':'no-store'});
  res.end(file);
});
let browser;
try{
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const address='http://127.0.0.1:'+server.address().port;
  browser=await launch(engine);
  report.browser=browser.version();
  const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  p.setDefaultTimeout(125000);
  await p.route(/^(?:https?|ftp):/i,async r=>{
    if(new URL(r.request().url()).origin===address)return r.continue();
    report.blocked.push(r.request().url());return r.abort();
  });
  p.on('pageerror',e=>report.errors.push(e.message));
  p.on('console',m=>{
    if(m.type()==='error'||/SHADER ERROR|VALIDATE_STATUS|GL_INVALID/.test(m.text()))report.errors.push(m.text());
    if(m.type()==='warning')report.warnings.push(m.text());
  });
  const $=s=>p.locator(s);
  const go=async path=>{await p.goto(address+path,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready)};
  const press=key=>$('[data-do="'+key+'"]:visible').first().click();
  const wait=fn=>p.waitForFunction(fn);
  const show=async id=>{
    await wait(()=>Number(document.querySelector('.wardrobe canvas')?.dataset.frame)>0);
    assert.equal(await $('.ward-picker').inputValue(),id);
    const link=$('a.ward-collection');
    assert.equal(await link.getAttribute('href'),'./models.html#legends/'+id);
    assert(await link.isVisible());
    const fits=await link.evaluate(e=>{
      const r=e.getBoundingClientRect(),next=e.nextElementSibling.getBoundingClientRect();
      return r.left>=0&&r.right<=next.left&&r.top>=0&&r.bottom<=innerHeight&&e.scrollHeight<=e.clientHeight+1;
    });
    assert(fits,'Collection link overflow');
  };
  const register=async (kind,id,target)=>{
    await wait(()=>window.TexasRegister?.selection()&&document.querySelector('#play')?.offsetWidth>0);
    const selected=await p.evaluate(()=>TexasRegister.selection());
    assert.equal(selected.kind,kind);assert.equal(selected.id,id);
    assert.equal(await $('#play').getAttribute('href'),target);
  };
  const shot=async name=>{
    await p.evaluate(()=>document.fonts.ready);
    const file=join(out,name+'.png');await p.mouse.move(1,1);
    await p.screenshot({path:file,animations:'disabled'});
    report.shots.push({name,...await nonblank(file)});
  };
  await go('/studio.html#marshal');await show('marshal');console.log('Opened marshal in the model studio');
  await $('a.ward-collection').click();await register('legends','marshal','./#marshal');
  await shot('choose-marshal');await $('#play').click();await show('marshal');
  await p.setViewportSize({width:320,height:568});await show('marshal');
  await $('.ward-picker').selectOption('t51');
  await show('t51');await shot('choose-armor');console.log('Picked armor at 320 pixels');
  await $('[data-ward="wear"]').click();
  assert.equal(await p.evaluate(()=>__OWB_3D__.ui().outfit.look),'t51');
  await p.setViewportSize({width:1366,height:768});
  await press('begin');await wait(()=>window.__OWB_3D__?.ui()?.modal==='briefing');
  // The dimmed map intentionally sleeps while the opening note is up.
  await press('dismiss');await wait(()=>window.__OWB_3D__?.stats()?.frames>2);
  const s=deserialize(await p.evaluate(()=>__OWB_3D__.snapshot()));
  const expected=newGame(s.seed,'tex_bos');
  assert(issue(expected,{type:'SetLook',bandId:'tex_bos-1',look:'t51',ink:false}).ok);
  assert.equal(stateHash(s),stateHash(expected));
  report.outfit=stateHash(expected);report.seed=s.seed;
  console.log('Wearing the T-51 suit in Dallas',report.outfit);
  await p.reload();await press('continue');await wait(()=>__OWB_3D__.stats()?.frames>1);
  report.restored=await p.evaluate(()=>__OWB_3D__.hash());assert.equal(report.restored,report.outfit);
  console.log('Studio to collection to Dallas, T-51 equipped and restored',report.restored);
  await go('/models.html#bands/eden/1');await register('bands','eden','./#nation-eden');
  await $('#play').click();await wait(()=>window.__OWB_3D__?.ui().origin==='eden');
  assert((await $('.nation-switch').textContent()).includes('Eden'));
  await press('outfits');await show('rose');
  await $('[data-group="Travelers"]').click();await $('[data-model="witch"]').click();
  await show('witch');await $('a.ward-collection').click();await register('legends','witch','./#witch');
  console.log('Selected Eden and returned to the witch in the collection.');
  await go('/#learn');await wait(()=>document.querySelector('.first-week')?.dataset.step==='junction');
  assert.equal(await p.evaluate(()=>__OWB_3D__.state().player),'eden');
  report.practice=await p.evaluate(()=>__OWB_3D__.hash());
  assert.equal(report.practice,stateHash(newGame(2077,'eden')));
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('owb-3d.save.v1.auto')).hash),report.outfit);
  await press('learn:exit');assert.equal(new URL(p.url()).hash,'');
  await p.reload();assert(await $('[data-do="continue"]').isVisible());
  assert.equal(await p.evaluate(()=>__OWB_3D__.state()),null);report.menuAfterReload=true;
  await go('/first-patrols.html#austin');
  const targets=await p.locator('a[data-game]').evaluateAll(links=>links.map(a=>a.href));
  assert.deepEqual(targets,['learn',...FACTIONS.map(id=>'nations-'+id)].map(hash=>address+'/#'+hash));
  await $('#austin .show').click();
  await wait(()=>window.__OWB_3D__?.ui().preview==='austin');
  assert.equal(await $('.radio-mark').getAttribute('data-ensign'),'austin');
  assert.equal(await $('#dial').getAttribute('aria-valuenow'),'4');
  assert.equal(await p.evaluate(()=>__OWB_3D__.state()),null);
  report.patrols={count:targets.length,preview:'austin',save:await p.evaluate(()=>JSON.parse(localStorage.getItem('owb-3d.save.v1.auto')).hash)};
  assert.equal(report.patrols.save,report.outfit);
  console.log('First patrols opened Austin without disturbing Dallas.');
  for(const k of ['errors','warnings','blocked'])assert.deepEqual(report[k],[]);
  await writeFile(join(out,'links.json'),JSON.stringify(report,null,2)+'\n');
  console.log('First week, Eden selection and collection links OK in',engine);
}catch(e){
  await writeFile(join(out,'failure.json'),JSON.stringify(report,null,2)+'\n');throw e;
}finally{
  if(browser)await browser.close();server.closeAllConnections();server.close();
}
