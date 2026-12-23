// Both ZIP packages keep the comparison guide next to the playable HTML.
// Local links should work in a new directory, even when its path has spaces.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';

const hash=data=>createHash('sha256').update(data).digest('hex');
const gameName='owb-texas-3d.html';
const source='https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/';
export async function portableHash(){
  const html=await readFile('dist/first-patrols.html','utf8');
  const prefix='href="'+source+'#';
  assert.equal(html.split(prefix).length,FACTIONS.length+2);
  return hash(html.replaceAll(prefix,'href="'+gameName+'#'));
}

export async function checkCompanion(dir){
  const {openBrowser}=await import('../browser.mjs');
  const game=join(dir,gameName),file=join(dir,'first-patrols.html');
  const link=pathToFileURL(game).href;
  const digest=hash(await readFile(game));
  assert.equal(digest,hash(await readFile('dist/'+gameName)));
  const atlas=await portableHash();
  assert.equal(atlas,hash(await readFile(file)));
  const {browser,page,errors,warnings,requests}=await openBrowser(file,{touch:true});
  try{
    await page.setViewportSize({width:390,height:844});
    const urls=await page.locator('a[data-game]').evaluateAll(items=>items.map(a=>a.href));
    assert.deepEqual(urls,['learn',...FACTIONS.map(id=>'nations-'+id)].map(fragment=>link+'#'+fragment));
    assert.equal(await page.locator('article a[href^="https://oldworldblues.wiki.gg/wiki/File:"]').count(),FACTIONS.length);
    assert.deepEqual(requests,[]);
    await page.locator('input').fill('Eden');
    await page.locator('#eden .show').tap();
    await page.waitForFunction(()=>window.__OWB_3D__?.ui().preview==='eden');
    assert.equal(page.url(),link+'#nations-eden');
    assert.equal(await page.locator('.radio-mark').getAttribute('data-ensign'),'eden');
    assert.equal(await page.locator('#dial').getAttribute('aria-valuenow'),'6');
    assert.equal(await page.evaluate(()=>__OWB_3D__.state()),null);
    assert.deepEqual(requests.map(url=>url.split('#')[0]),[link]);
    assert.deepEqual([...errors,...warnings],[]);
    return {atlas,game:digest,links:urls.length,preview:'eden'};
  }finally{await browser.close()}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  assert(process.argv[2],'Supply an extracted play directory');
  console.log(await checkCompanion(process.argv[2]));
}
