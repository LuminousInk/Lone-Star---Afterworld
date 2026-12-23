// Click through the normal HUD without injection, surrendering no orders
// to the guide. An independent simulation reproduces each decision.
import {readFile,mkdtemp,mkdir,copyFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {openBrowser,nonblank} from './browser.mjs';
import {inspectViewport,assertViewport,assertRenderer} from './measure.mjs';
import {newGame} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';

const [out='.work/coach',engine='chromium',source='dist/owb-texas-3d.html',shape='desktop']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'owb-live-')),file=join(dir,'Start here.html');
await mkdir(out,{recursive:true});await copyFile(source,file);
const phone=shape==='phone',short=shape==='landscape';
const view=phone?{width:390,height:844}:short?{width:844,height:390}:{width:1366,height:768};
const {browser,page,errors,warnings,requests}=await openBrowser(file,{engine,touch:phone,view});
const trace={engine,view,browser:browser.version(),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),
  visits:[],pictures:{},errors,warnings,requests};
page.setDefaultTimeout(155000);
const expected=newGame(2077,'tex_bos');
const wait=(test,value)=>page.waitForFunction(test,value,{timeout:145000});
const press=selector=>phone?page.locator(selector).first().tap():page.locator(selector).first().click();
const act=key=>press('[data-do="'+key+'"]:visible');
const next=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const hash=()=>page.evaluate(()=>__OWB_3D__.hash());
async function check(name,picture=false){
  await next();
  const state=await hash();
  assert.equal(state,stateHash(expected),name);
  const {width,height}=page.viewportSize();
  const view=await page.evaluate(inspectViewport);
  let panelCheck=null;
  if((phone||short)&&view.modal){
    // Long reports on touch screens scroll inside one panel. Check both
    // ends and reach every command, including those below the fold.
    panelCheck=await page.evaluate(()=>{
      const panel=document.querySelector('#overlay .panel');
      const bad=[],t=panel.scrollTop;
      const inside=el=>{
        const r=el.getBoundingClientRect();
        return r.left>=-.5&&r.right<=innerWidth+.5&&r.top>=-.5&&r.bottom<=innerHeight+.5;
      };
      const controls=[...panel.querySelectorAll('button,select,input:not([hidden])')].filter(e=>e.offsetWidth>0);
      if(!inside(panel)||panel.scrollWidth>panel.clientWidth+1)bad.push('panel');
      panel.scrollTop=panel.scrollHeight;
      if(panel.scrollHeight-panel.scrollTop>panel.clientHeight+1)bad.push('bottom unreachable');
      for(const el of controls){
        el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
        if(!inside(el)||el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)
          bad.push(el.dataset.do||el.className||el.tagName);
      }
      panel.scrollTop=t;
      return {bad,controls:controls.length,scroll:panel.scrollHeight-panel.clientHeight};
    });
    assert.deepEqual(panelCheck.bad,[],name);
    assert.equal(view.scrollWidth,width);assert.equal(view.scrollHeight,height);
    for(const key of ['unresolvedIcons','missingReasons','external'])assert.deepEqual(view[key],[]);
  }else assertViewport(view,name,width,height);
  const front=await page.evaluate(()=>{
    const g=document.querySelector('.field-coach');
    if(!g)return null;
    const r=g.getBoundingClientRect();
    const box=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&e.contains(document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5))};
    const pin=document.querySelector('.guided-pin');
    return {page:g.dataset.topic,clipped:Math.max(g.scrollWidth-g.clientWidth,g.scrollHeight-g.clientHeight),
      hot:[...g.querySelectorAll('button')].every(box),pin:!pin||box(pin),
      inside:r.top>=document.querySelector('.hud-top').getBoundingClientRect().bottom&&
        r.bottom<=document.querySelector('.hud-bottom').getBoundingClientRect().top};
  });
  if(picture){
    if(!phone)await page.mouse.move(0,0);
    const path=join(out,name+'.png');await page.screenshot({path,animations:'disabled',timeout:125000});
    trace.pictures[name]=await nonblank(path);
  }
  console.log(name,state,JSON.stringify(front));
  if(front)assert.ok(front.hot&&front.inside&&front.clipped<=1&&front.pin,name+' '+JSON.stringify(front));
  trace.visits.push({name,state,front,panelCheck});
}
async function topic(id){
  await wait(v=>document.querySelector('.field-coach')?.dataset.topic===v,id);
}
try{
  await page.evaluate(()=>document.fonts.ready);
  await act('begin');await wait(()=>__OWB_3D__.ui().modal==='briefing');
  await check('welcome',true);await act('guide:on');await topic('survey');
  await wait(()=>__OWB_3D__.stats().frames>=5);
  await check('survey',true);
  if(phone||short)await act('guide:try');else await press('.map-pin.guided-pin[data-region="waco"]');
  await wait(()=>__OWB_3D__.ui().tray==='orders');
  await check('estimate',true);
  assert.match(await page.locator('.guide-cost').textContent(),/Left on arrival/);
  const move={type:'Move',bandId:'tex_bos-1',targetRegionId:'waco'};
  assert.ok(issue(expected,move).ok);
  await press('.orders .primary[data-cmd]');await topic('travel');
  await check('travel',true);await act('guide:try');
  await wait(()=>document.querySelector('.coach-action')?.dataset.do==='day');
  assert.ok(tick(expected));await press('.coach-action');await check('enroute',true);
  assert.ok(tick(expected));await press('.hud-bottom .advance');
  for(const id of ['band','equipment','ideas','goals']){
    await topic(id);await check(id,id==='band'||id==='goals');
    await act('guide:try');await wait(v=>__OWB_3D__.ui().modal===v,id);
    await check(id+'-panel',id==='band');
    if(id==='band'){
      const k=await page.locator('.coached-need').getAttribute('data-do');
      assert.match(k,/^need:/);
      await act(k);await wait(()=>__OWB_3D__.ui().modal==='condition');
      await check('condition-panel');
      await act('close');await wait(()=>__OWB_3D__.ui().modal==='band');
    }
    await act('close');
  }
  await topic('done');await check('done',true);await act('guide:try');
  await wait(()=>!__OWB_3D__.ui().guide);
  await act('tray:nav');await act('help');await act('guide:on');
  await wait(()=>!!__OWB_3D__.ui().guide);await act('guide:off');
  await check('dismissed');
  assert.equal(await page.evaluate(()=>__OWB_3D__.ui().guide),null);
  assertRenderer(await page.evaluate(()=>__OWB_3D__.stats()));
  assert.deepEqual([...errors,...warnings,...requests],[]);
  await writeFile(join(out,'coach.json'),JSON.stringify(trace,null,2)+'\n');
}finally{
  if(errors.length||warnings.length||requests.length)console.error({errors,warnings,requests});
  await browser.close();await rm(dir,{recursive:true,force:true});
}
