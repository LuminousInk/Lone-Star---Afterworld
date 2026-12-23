// Inspect the downloadable catalog in a directory with no sibling files.
// A separate inventory pass fits every scene and colorway on the GPU.
import assert from 'node:assert/strict';
import {copyFile,readFile,writeFile,mkdir,mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {openBrowser,nonblank} from '../browser.mjs';
const [out='.work/register',engine='chromium',mode='tour',source='dist/models.html']=process.argv.slice(2);
const inventory=mode==='inventory';
const temp=await mkdtemp(join(tmpdir(),'texas-catalog-')),file=join(temp,'Collection.html');
await mkdir(out,{recursive:true});await copyFile(source,file);
const html=await readFile(file,'utf8');
const contents=JSON.parse(html.split('<script type="application/json" id="register">')[1].split('</script>')[0]);
const game=await readFile('dist/owb-texas-3d.html');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const {page,browser,errors,warnings,requests}=await openBrowser(file,{engine,scale:inventory?.55:1});
page.setDefaultTimeout(124000);
const report={engine,browser:browser.version(),sha256:sha(html),build:sha(game),mode,
  names:[],models:[],pictures:{},layouts:[],errors,warnings,requests};
const tag=sel=>page.locator(sel);
const select=async (sel,value)=>tag(sel).selectOption(value,{timeout:93000});
async function view(name){
  const rec=await page.evaluate(()=>{
    const {kind,id,mode}=TexasRegister.selection(),stats=TexasRegister.stats();
    return {kind,id,mode,triangles:stats?.triangles,draws:stats?.draws,programsOK:stats?.programsOK,
      gl:stats?.glError,frames:stats?.frames||stats?.frame,warning:!document.getElementById('alert').hidden};
  });
  assert(!rec.warning&&rec.gl===0&&rec.programsOK&&rec.frames>0&&rec.triangles>100&&rec.draws>0,name+' '+JSON.stringify(rec));
  report.models.push(rec);
  return rec;
}
async function painted(){
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
}
async function action(key){
  await tag('[data-act="'+key+'"]:visible').first().click();
  await painted();
}
async function size(width,height){await page.setViewportSize({width,height});await painted()}
async function shelf(k){
  await tag('#sections [data-shelf="'+k+'"]').click();
  await painted();
  assert.equal((await page.evaluate(()=>TexasRegister.selection())).kind,k);
}
async function inspect(name){
  const why=await page.evaluate(()=>{
    const issues=[];
    const w=innerWidth,h=innerHeight;
    const doc=document.documentElement;
    if(doc.scrollWidth>w+1||w>940&&h>=650&&doc.scrollHeight>h+1)issues.push('document');
    const areas=['.top','#sections','#bio','#catalog','#workbench','#model','#tools','#bars','.switcher','#pad'];
    const list=document.querySelector('#list');
    for(const e of document.querySelectorAll([...areas,'button','input','select'].join(','))){
      if(!e.getClientRects().length||getComputedStyle(e).visibility==='hidden'||list.contains(e))continue;
      const box=e.getBoundingClientRect();
      if(box.left<-.6||box.right>w+.6||e.scrollWidth>e.clientWidth+2||e.tagName==='BUTTON'&&e.scrollHeight>e.clientHeight+2)
        issues.push([e.id||e.className,e.textContent.trim().slice(0,30),Math.round(box.left),Math.round(box.right),e.clientWidth,e.scrollWidth]);
    }
    const controls=[...document.querySelectorAll('#tools button,#sections button,.switcher button')].filter(e=>e.getClientRects().length);
    for(const [i,first] of controls.entries())for(const second of controls.slice(i+1)){
      const a=first.getBoundingClientRect(),b=second.getBoundingClientRect();
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)
        issues.push([first.textContent,second.textContent,'overlap']);
    }
    if(!document.querySelector('canvas,.print'))issues.push('missing model');
    return issues;
  });
  report.layouts.push({name,...page.viewportSize(),why});if(why.length)console.log('Fit:',name,JSON.stringify(why).slice(0,280));
}
async function shot(name,capture=true){
  await painted();await inspect(name);
  const selection=await page.evaluate(()=>TexasRegister.selection());
  if(!selection.plate)await view(name);
  if(!capture||engine!=='chromium')return;
  const path=join(out,name+'.png');
  await page.screenshot({path,animations:'disabled',timeout:125000});
  const info=await nonblank(path);
  report.pictures[name]=info;
}
async function choose(id,variant=''){
  await select('#picker',id);
  if(variant&&await tag('#variant').inputValue()!==variant)await select('#variant',variant);
  await painted();
  const status=await page.evaluate(()=>TexasRegister.selection());
  assert.equal(status.id,id);
  if(variant)assert.equal(status.mode,variant);
}
async function tour(){
  await shot('marshal');
  await tag('#query').fill('quill');
  assert.equal(await tag('.row').count(),1);
  await tag('#query').press('Enter');await painted();
  assert.equal(await tag('#bio h2').textContent(),'Mara Quill');
  await action('print');await shot('studio',false);
  await action('print');await tag('#query').fill('');
  await choose('t51');await action('upper');await action('turn');await action('turn');
  await shot('armor');await choose('rose');await shot('rose');
  await action('paint');await action('walk');await action('play');
  assert.equal(await page.evaluate(()=>TexasRegister.stats().walking),true);
  await shelf('bands');await choose('tex_bos','0');await shot('dallas');
  await action('march');await action('motion');await action('kit');await painted();
  assert.equal(await page.evaluate(()=>TexasRegister.stats().motion.walking),true);
  await choose('dallas143','0');await shot('veteran');
  await choose('feast','0');await shot('flock',false);
  await choose('eden','1');await shot('medics',false);
  await tag('[data-place]').click();await painted();
  assert.equal(await tag('#variant').inputValue(),'capital-eden');
  await select('#variant','built-eden');await shot('junction');
  await tag('[data-nation]').click();await painted();
  assert.equal(await tag('#picker').inputValue(),'eden');
  await shelf('places');
  for(const [id,v] of [['hood',''],['space',''],['bigbend','vault-refuge'],['dallas','built-tex_bos']]){
    await choose(id,v);await shot('site-'+id);
  }
  const mill=contents.places.find(o=>o.station?.name&&/mill/i.test(o.station.name));
  assert(mill);
  for(const scene of ['intact','stripped','restored']){
    await choose(mill.id,scene);await shot(scene,scene==='restored');
  }
  await shelf('convoys');await choose('lon_star','water');await shot('tanker');
  await action('spin');await action('spin');
  await choose('tex_bos','ammo');await shot('ammo',false);
  await action('closer');await choose('eden','rations');await action('reset');await shot('covered',false);
  await shelf('legends');await choose('witch');await size(390,844);await shot('phone-witch');
  await size(320,568);await choose('rose');await shot('compact-rose');
  await shelf('bands');await choose('tex_bos','1');await shot('compact-band',false);
  await size(844,390);await shelf('places');await choose('bigbend','vault-sealed');await shot('wide-vault');
  await size(768,1024);await shelf('convoys');await shot('tablet',false);
  await size(1366,768);await shelf('legends');await choose('warden');await action('next');await action('previous');
  assert.equal(await tag('#picker').inputValue(),'warden');
  await tag('#help').click();await tag('#about').waitFor({state:'visible'});await page.keyboard.press('Escape');
  await tag('#about').waitFor({state:'hidden'});
}
async function inventoryPass(){
  // Stop CSS motion and exercise the actual controls at a compact raster size.
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const kind of ['legends','bands','places','convoys']){
    await shelf(kind);
    const ids=await tag('#picker option').evaluateAll(options=>options.map(o=>o.value));
    const expected={legends:16,bands:40,places:126,convoys:39};
    assert.equal(ids.length,expected[kind]);
    for(const id of ids){
      await choose(id);
      const versions=await tag('#variant option').evaluateAll(options=>options.map(o=>o.value));
      // A location with just its original scene has no variant selector.
      // Only the character shelf uses an empty scene identifier.
      if(!versions.length){
        if(kind==='places'){
          const place=contents.places.find(p=>p.id===id);
          assert(place&&!place.vault&&!place.station&&place.home.length===0,id+' missing scene selector');
          versions.push('original');
        }else{
          assert.equal(kind,'legends',id+' missing variant selector');
          versions.push('');
        }
      }
      for(const [index,version] of versions.entries()){
        if(index>0){await select('#variant',version);await painted()}
        const rec=await view(id+' '+version);
        assert.equal(rec.mode,version);
        if(errors.length||warnings.length)throw Error('Console output during '+kind+' '+id+' '+version);
        if(report.models.length%20===0)console.log(kind,id,report.models.length,'models rendered');
      }
    }
    report.names.push({kind,ids});
  }
}
try{
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await tag('meta[name="game-build"]').getAttribute('content'),report.build);
  assert(await tag('#play').isHidden(),'Offline collection must not link to a sibling game');
  if(inventory)await inventoryPass();else await tour();
  assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  assert(report.layouts.every(v=>!v.why.length),'Layout issues');
  await writeFile(join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Verified',report.models.length,'models and',report.layouts.length,'layouts in',engine);
}catch(e){
  await writeFile(join(out,'failure.json'),JSON.stringify(report,null,2)+'\n');
  console.error(errors.slice(0,2),warnings.slice(0,2),requests);throw e;
}finally{await browser.close();await rm(temp,{recursive:true,force:true})}
