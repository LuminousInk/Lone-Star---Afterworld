import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp,copyFile,rm,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {openBrowser} from '../../browser.mjs';
import {assertRenderer,inspectViewport,assertViewport} from '../../measure.mjs';
import {newGame} from '../../../src/sim/state.mjs';
import {stateHash} from '../../../src/sim/hash.mjs';

const [dir='.work/press',engine='chromium']=process.argv.slice(2);
const path=join(dir,engine);
const proof=JSON.parse(await readFile(join(path,'proof.json')));
const temp=await mkdtemp(join(tmpdir(),'Personal campaign '));
const name='Texas test.html',file=join(temp,name);
const sum=data=>createHash('sha256').update(data).digest('hex');
try{
  await copyFile(join(path,'owb-texas-personal.html'),file);
  assert.equal(sum(await readFile(file)),proof.personal);
  const {page,browser,errors,warnings,requests}=await openBrowser(file,{engine});
  const report={game:proof.game,edition:proof.personal,engine,errors,warnings,requests};
  page.setDefaultTimeout(125000);
  const action=async id=>{
    console.log('Clicking',id);
    await page.locator('[data-do="'+id+'"]:visible').first().click();
  };
  try{
    // Observe the two canvas texture uploads without changing the image
    // or the clock. The dial and settlement use different resolutions.
    await page.addInitScript(()=>{
      const original=CanvasRenderingContext2D.prototype.drawImage;
      window.impressions=[];
      CanvasRenderingContext2D.prototype.drawImage=function(...args){
        const result=original.apply(this,args);
        const [img,x,y,width,height]=args;
        if(img instanceof HTMLImageElement&&img.naturalWidth===768&&img.naturalHeight===480&&
           img.src.startsWith('data:image/png;')&&x===0&&y===0){
          window.impressions.push({width,height,mark:[...this.getImageData(2,2,1,1).data]});
        }
        return result;
      };
    });
    await page.reload();
    await page.locator('.screen-control').click();
    await page.locator('[data-ensign="tex_bos"] canvas').waitFor();
    report.receiver=assertViewport(await page.evaluate(inspectViewport),'Personal dial',1366,768).controlCount;
    assert.equal(await page.locator('.radio-mark canvas').evaluate(c=>c.getContext('webgl2').getError()),0);
    await page.screenshot({path:join(path,'custom-dial.jpg'),type:'jpeg',quality:95});
    await action('select:tex_bos');await action('begin');
    await page.waitForFunction(()=>window.__OWB_3D__?.ui().modal==='briefing');
    const choices=await page.locator('#overlay button[data-do]').evaluateAll(keys=>keys.map(b=>b.dataset.do));
    console.log('Briefing',choices);
    assert(choices.includes('scout:waco'));
    await action('scout:waco');
    await action('home');
    await page.waitForFunction(()=>window.impressions.some(({width})=>width===256));
    report.hash=await page.evaluate(()=>__OWB_3D__.hash());
    assert.equal(report.hash,stateHash(newGame(2077,'tex_bos')));
    report.map=assertViewport(await page.evaluate(inspectViewport),'Personal map',1366,768).controlCount;
    report.renderer=assertRenderer(await page.evaluate(()=>__OWB_3D__.stats()));
    const actual=await page.evaluate(()=>window.impressions);
    for(const width of [768,256]){
      const mark=actual.find(x=>x.width===width&&x.mark[0]===22);
      assert.deepEqual(mark,{width,height:width*5/8,mark:[22,81,87,255]});
    }
    report.textures=actual;
    assert.deepEqual(await readdir(temp),[name]);
    assert.deepEqual([...errors,...warnings,...requests],[]);
    await writeFile(join(path,'play.json'),JSON.stringify(report,null,2)+'\n');
    console.log(engine,report.hash,actual.length,'textures, offline copy verified');
  }catch(err){
    const diag=await page.evaluate(()=>({modal:window.__OWB_3D__?.ui()?.modal,
      heading:document.querySelector('#overlay h2')?.textContent,textures:window.impressions,
      controls:[...document.querySelectorAll('#overlay [data-do]')].map(el=>el.dataset.do)})).catch(()=>null);
    console.error('Could not play the personal copy',diag,errors,warnings,requests);
    throw err;
  }finally{await browser.close()}
}finally{await rm(temp,{recursive:true,force:true})}
