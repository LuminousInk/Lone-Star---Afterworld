import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {controls} from '../scripts/pilot.mjs';
import {openBrowser,nonblank} from '../scripts/browser.mjs';
import {inspectViewport,assertViewport,assertRenderer} from '../scripts/measure.mjs';
import {ORIGINS,CORE} from '../src/sim/canon_texas.mjs';
import {newGame} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
const file='dist/owb-texas-3d.html';
test('standalone HTML embeds all runtime resources under an offline content policy',async()=>{
  const html=await readFile(file,'utf8');
  assert.ok(html.startsWith('<!doctype html>'));
  assert.match(html,/connect-src 'none'/);
  assert.doesNotMatch(html,/<(?:link|script|img) [^>]*(?:src|href)=["'](?!data:)/i);
  assert.doesNotMatch(html,/\burl\(\s*['"]?(?:https?:|\/\/)/i);
  assert.match(html,/data:font\/woff2;base64/);
  assert.match(html,/data:image\/webp;base64/);
  assert.ok(html.includes('third-party-notices'));
});
test('file-based WebGL2 boot, six featured origins including Eden, themes, panel geometry and HUD contracts',{timeout:240000},async()=>{
  const {browser,page,errors,warnings,requests}=await openBrowser(file);
  const capture=process.env.GATE2_CAPTURE==='1';
  const dir='artifacts/gate2';
  const report={engine:browser.version(),screens:[],origins:[],themes:{}};
  async function measure(name){
    const v=assertViewport(await page.evaluate(inspectViewport),name);
    report.themes[v.theme]=v.contrast;
    report.screens.push({name,modal:v.modal,controls:v.controlCount,scroll:[v.scrollWidth,v.scrollHeight]});
  }
  const {click:button,act:action}=controls(page,dir,report);
  try{
    await page.evaluate(()=>document.fonts.ready);await measure('Title');
    const featured=[...CORE,'eden'];
    assert.equal(await page.locator('.nation-switch:visible').count(),1);
    await action('nations');await action('nationList');
    assert.deepEqual(await page.locator('[data-preview]:visible').evaluateAll(items=>items.slice(0,6).map(el=>el.dataset.preview)),featured);
    await action('close');
    if(capture){
      await mkdir(dir,{recursive:true});const path=dir+'/00-campaign-setup.png';
      await page.screenshot({path,animations:'disabled'});await nonblank(path);
    }
    await action('settings');
    for(const name of ['green','contrast','amber']){
      await button('[data-theme="'+name+'"]:is(button)');await measure(name);
      assert.equal(await page.locator('body').getAttribute('data-theme'),name);
    }
    await action('close');
    for(const id of [...featured.slice(1),'tex_bos']){
      await action('nations');await action('nationList');await button('[data-preview="'+id+'"]');await action('select:'+id);await action('begin');
      await page.waitForFunction(id=>window.__OWB_3D__.ui().modal==='briefing'&&window.__OWB_3D__.state().player===id,id);
      const start=await page.evaluate(()=>({hash:__OWB_3D__.hash(),ui:__OWB_3D__.ui()}));
      assert.equal(start.hash,stateHash(newGame(2077,id)));assert.equal(start.ui.region,ORIGINS[id].home);
      report.origins.push({id,hash:start.hash,capital:start.ui.region});
      await measure(id+' briefing');
      await action('dismiss');await measure(id+' game');
      if(id!=='tex_bos'){await action('settings');await action('menu')}
    }
    await page.waitForFunction(()=>__OWB_3D__.stats().frames>=2);
    assert.equal(await page.locator('.roster-row').count(),2);
    assert.equal(await page.locator('.map-pin.known').count(),1);
    assert.equal(await page.locator('.resource:visible').count(),4);
    assert.equal(await page.locator('.flyout:visible,.drawn:visible').count(),0);
    await action('tray:stores');
    await measure('Capital forecast');
    assert.equal(await page.locator('.stock-sheet tbody tr:visible').count(),4);
    await action('fold');
    if(capture){
      const path=dir+'/01-dallas.png';
      await page.screenshot({path,animations:'disabled'});await nonblank(path);
    }
    for(const [id,selector,count] of [['band','.need',7],['equipment','.gear-row',8],['ideas','.branch',5],['laws','.law-row',4],
        ['convoy','.journey-grid',1],['workshop','.plan',7],['goals','.goals',1],['log','.log-entry',1],
        ['save','.file-row',2],['route','.route-track',1],['help','.panel',1],['archive','.archive-report',1]]){
      if(id==='archive')await action('intel');
      if(id==='help')await page.keyboard.press('h');else await action(id);
      await measure(id);
      assert.equal(await page.locator('#overlay '+selector).count(),count,id+' '+selector);
      await button('#overlay [data-do="close"]');
    }
    report.renderer=assertRenderer(await page.evaluate(()=>__OWB_3D__.stats()));
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert.deepEqual(warnings,[]);
    if(capture)await writeFile(dir+'/report.json',JSON.stringify({...report,errors,warnings,requests},null,2)+'\n');
  }finally{await browser.close()}
});
