// File-only proof of every outfit, including portrait and landscape.
import {guests,suits} from '../../src/sim/appearances.mjs';
import {openBrowser,nonblank} from '../browser.mjs';
import {createHash} from 'node:crypto';
import {mkdtemp,rm,copyFile,mkdir,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {strict as assert} from 'node:assert';
const [html='.work/crew/texas-models.html',out='.work/crew/browser',engine='chromium']=process.argv.slice(2);
const temp=await mkdtemp(join(tmpdir(),'crew-check-'));
const local=join(temp,'models.html');
const records=[];
await mkdir(out,{recursive:true});
await copyFile(html,local);
const digest=async path=>createHash('sha256').update(await readFile(path)).digest('hex');
const sha256=await digest(local);
assert.equal(sha256,await digest(html));
const {page,browser,errors,warnings,requests}=await openBrowser(local,{engine});
page.setDefaultTimeout(120000);
const act=name=>page.locator('[data-ward="'+name+'"]');
const stats=()=>page.evaluate(()=>window.modelStats());
async function settle(){
  await page.waitForFunction(()=>{
    const canvas=document.querySelector('.ward-view canvas');
    const s=window.modelStats();
    return s.frame>0&&canvas?.clientWidth===canvas.width&&canvas?.clientHeight===canvas.height;
  });
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
}
async function shot(name,expected){
  await settle();const value=await stats();
  assert.equal(value.id,expected);assert.ok(value.webgl&&value.programsOK&&value.draws>0);assert.equal(value.glError,0);
  const overflow=await page.evaluate(()=>{
    const bad=[];
    for(const el of document.querySelectorAll('.ward-shell,.ward-view,.ward-controls,.ward-head,.wardrobe button')){
      if(!el.clientWidth)continue;
      const b=el.getBoundingClientRect();
      if(b.x<-.1||b.y<-.1||b.right>innerWidth+.1||b.bottom>innerHeight+.1||
         el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)bad.push([el.className||el.dataset.ward,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]);
    }
    return bad;
  });
  const path=join(out,name+'.png');await page.screenshot({path});
  const pixels=await nonblank(path);
  const entry={name,...pixels,id:value.id,triangles:value.triangles,joints:value.joints,draws:value.draws,overflow};
  console.log(JSON.stringify(entry));records.push(entry);
  assert.deepEqual(overflow,[]);
}
try{
  await shot('art','rose');
  assert.equal((await stats()).crop,3);
  await act('all').click();await act('metal').click();
  await shot('metal','rose');
  await page.mouse.move(652,310);await page.mouse.down();await page.mouse.move(566,356);await page.mouse.up();
  assert.ok(Math.abs((await stats()).angle)>.3);
  await act('march').click();await act('step').click();
  await shot('march','rose');
  await act('reference').click();
  const s=await stats();
  assert.ok(s.crop===3&&s.angle===0&&s.clock===0&&s.paused&&!s.material&&!s.walking);
  for(const id of ['scout','mohawk','halo','oracle','rose']){
    await page.locator('[data-model="'+id+'"]').click();await shot(id,id);
  }
  const extended=await page.locator('[data-ward="group"]').count();
  if(extended){
    for(const [group,models] of [['Armor',suits],['Travelers',guests]]){
      await page.locator('[data-group="'+group+'"]').click();
      for(const id of Object.keys(models)){
        await page.locator('[data-model="'+id+'"]').click();
        await act('metal').click();
        await shot(id,id);
        assert.equal((await stats()).material,1);
      }
    }
    await page.locator('[data-group="Crew"]').click();
    await page.locator('[data-model="rose"]').click();await act('reference').click();
  }
  for(const [w,h,tag] of [[390,844,'portrait'],[320,568,'compact'],[844,390,'landscape']]){
    await page.setViewportSize({width:w,height:h});
    await shot(tag,'rose');
  }
  await act('after').click();await shot('landscape-commander','halo');
  await page.setViewportSize({width:390,height:844});await act('after').click();await shot('portrait-mystic','oracle');
  if(extended){
    await page.locator('.ward-picker').selectOption('ranger');
    await shot('portrait-ranger','ranger');
    await act('before').click();await shot('portrait-duelist','duelist');
  }
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);assert.deepEqual(requests,[]);
  assert.equal(sha256,await digest(local));
  assert.equal(sha256,await digest(html));
  await writeFile(join(out,'results.json'),JSON.stringify({fileOnly:true,sha256,engine,browser:browser.version(),records,errors,warnings,requests},null,2)+'\n');
}finally{await browser.close();await rm(temp,{recursive:true,force:true})}
