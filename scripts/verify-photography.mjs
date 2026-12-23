import {openBrowser,nonblank,checkArtLoad} from './browser.mjs';
import {inspectViewport,assertRenderer} from './measure.mjs';
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,copyFile,rm,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';

const [html='dist/owb-texas-3d.html',out='.work/photo-check']=process.argv.slice(2);
const tmp=await mkdtemp(join(tmpdir(),'texas-camera-')),file=join(tmp,'texas.html');
await mkdir(out,{recursive:true});await copyFile(html,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file);
page.setDefaultTimeout(165000);
const control=id=>page.locator('[data-do="'+id+'"]:visible').first();
const click=id=>control(id).click();
const stats=()=>page.evaluate(()=>window.__OWB_3D__.stats());
const hash=()=>page.evaluate(()=>window.__OWB_3D__.hash());
const report={engine:browser.version(),errors,warnings,requests,checks:[],pictures:[]};
async function inspect(step){
  const v=await page.evaluate(inspectViewport);
  const positions=await page.evaluate(()=>{
    const elements=[...document.querySelectorAll('.camera-strip button,.instant-print a,.instant-print button')];
    return elements.filter(o=>{
      const b=o.getBoundingClientRect();
      return b.left<-.1||b.top<-.1||b.right>innerWidth+.1||b.bottom>innerHeight+.1||
      o.scrollWidth-o.clientWidth>1||o.scrollHeight-o.clientHeight>1;
    }).map(o=>[o.outerHTML.slice(0,100),o.scrollWidth-o.clientWidth,o.scrollHeight-o.clientHeight]);
  });
  console.log(step,v.width,v.height,positions,v.problems.length);
  assert.deepEqual([...v.unresolvedIcons,...v.problems,...v.missingReasons,...v.external,...positions],[]);
  assert.equal(await hash(),report.hash);
  report.checks.push({step,width:v.width,height:v.height,problems:v.problems});
}
async function light(name){
  const before=await stats();
  if(before.lighting!==name)await click('light:'+name);
  await page.waitForFunction(([name,frames])=>{
    const g=window.__OWB_3D__.stats();
    return g.lighting===name&&g.frames>frames;
  },[name,before.frames]);
  assertRenderer(await stats());
}
try{
  report.assets=await checkArtLoad(page);
  await click('begin');await page.waitForFunction(()=>window.__OWB_3D__.ui().modal==='briefing');await click('dismiss');
  const looks=['scout','mohawk','rose','halo','oracle'];
  const result=await page.evaluate(looks=>{
    const game=window.__OWB_3D__;
    const roster=look=>{
      const result=game.command({type:'SetLook',look,bandId:game.ui().band});
      if(!result.ok)throw new Error(result.reason);
      const thumb=document.querySelector('.command-dock .portrait');
      return {look,offset:thumb.style.backgroundPosition,atlas:getComputedStyle(thumb).backgroundImage.includes('data:image/webp')};
    };
    const ids=looks.map(roster);roster('rose');return ids;
  },looks);
  assert.equal(new Set(result.map(o=>o.offset)).size,5);assert.ok(result.every(o=>o.atlas));report.thumbnails=result;
  report.hash=await hash();await page.keyboard.press('f');
  await page.waitForFunction(()=>window.__OWB_3D__.stats().camera.distance<.097);
  await page.screenshot({path:join(out,'hud.png')});
  await inspect('HUD');await click('photo');await inspect('Camera');
  for(const mode of ['sunset','moon','noon']){
    await light(mode);
    await click('picture');const dlg=page.locator('.instant-print');
    await dlg.waitFor({state:'visible'});
    const image=dlg.locator('img');
    const info=await image.evaluate(async img=>{
      await img.decode();
      const c=document.createElement('canvas');c.width=120;c.height=72;
      const d=c.getContext('2d');d.drawImage(img,0,0,c.width,c.height);
      const raw=d.getImageData(0,0,c.width,c.height).data;
      let sum=0;const colors=new Set();
      for(let i=0;i<raw.length;i+=4){
        sum+=.24*raw[i]+.64*raw[i+1]+.12*raw[i+2];
        colors.add(raw[i]*65536+raw[i+1]*256+raw[i+2]);
      }
      return {width:img.naturalWidth,height:img.naturalHeight,luminance:sum*4/raw.length,colors:colors.size};
    });
    await inspect(mode+' print');
    const [save]=await Promise.all([page.waitForEvent('download'),dlg.locator('a').click()]);
    const target=join(out,mode+'.jpg');await save.saveAs(target);
    const data=await readFile(target);
    assert.ok(info.width===1600&&Math.abs(info.height-900)<=1&&info.luminance>12&&info.colors>900);
    assert.ok(data[0]===0xff&&data[1]===0xd8&&data.length<1250000);
    assert.ok(save.suggestedFilename().endsWith('-'+mode+'-day-1.jpg'));
    report.pictures.push({mode,...info,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')});
    await dlg.locator('button').click();
    await dlg.waitFor({state:'hidden'});
  }
  assert.equal(new Set(report.pictures.map(r=>r.sha256)).size,3);
  assert.ok(report.pictures[1].luminance<report.pictures[2].luminance);
  await page.keyboard.press('h');await control('shutter').waitFor();await click('shutter');
  for(const [width,height] of [[390,844],[320,568],[844,390]]){
    await page.setViewportSize({width,height});await inspect('Touch camera');
  }
  await page.setViewportSize({width:1366,height:768});
  await page.keyboard.press('v');
  await page.waitForFunction(()=>window.__OWB_3D__.stats().lighting==='sunset');
  assert.equal(await hash(),report.hash);
  await inspect('Restored');
  assert.equal((await page.evaluate(()=>window.__OWB_3D__.ui())).photo,false);
  assert.deepEqual([...errors,...warnings,...requests],[]);
  await nonblank(join(out,'hud.png'));
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log('Passed',report.pictures);
}catch(e){
  console.error(e,errors,warnings,requests);
  await page.screenshot({path:join(out,'fail.png')}).catch(()=>{});process.exitCode=1;
}finally{await browser.close();await rm(tmp,{recursive:true,force:true})}
