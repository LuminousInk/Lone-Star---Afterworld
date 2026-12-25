// Exercise only player-facing controls and compare each command with a fresh
// deterministic simulation. Run the very same file in all supported engines.
import {copyFile,mkdir,mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {join,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {openBrowser,nonblank} from './browser.mjs';
import {controls} from './pilot.mjs';
import {assertViewport,inspectViewport} from './measure.mjs';
import {newGame,deserialize} from '../src/sim/state.mjs';
import {capital} from '../src/sim/world.mjs';
import {tick} from '../src/sim/tick.mjs';
import {issue} from '../src/sim/commands.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {LEGENDS,legendIds,rank,bonus} from '../src/sim/legends.mjs';

const [out='.work/advisor-play',engine='chromium',source='dist/owb-texas-3d.html']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'owl-advisors-')),file=join(dir,'Texas.html');
await mkdir(out,{recursive:true});await copyFile(source,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file,{engine});
const report={engine,browser:browser.version(),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),
  profiles:[],hashes:[],errors,warnings,requests};
const {wait,act,click,order,check:desktopCheck,picture,next,route,hash,select}=controls(page,out+sep,report);
async function check(name){
  const {width,height}=page.viewportSize();
  if(width===1366&&height===768)return desktopCheck(name);
  const v=assertViewport(await page.evaluate(inspectViewport),name,width,height);
  report.screens.push({name,modal:v.modal,theme:v.theme,controls:v.controlCount,
    document:[v.scrollWidth,v.scrollHeight],minContrast:Math.min(...Object.values(v.contrast))});
}
const s=newGame(2077,'eden');
const el=selector=>page.locator(selector);
const sync=async label=>{
  assert.equal(await hash(),stateHash(s),label);
  report.hashes.push({day:s.day,label,hash:stateHash(s)});
};
const issueUI=async cmd=>{
  const c=await cmd,result=issue(s,c);assert(result.ok,result.reason);await sync(c.task||c.type);
};
const advance=async count=>{
  await next(count);
  for(let i=0;i<count;i++)assert(tick(s));
  await sync('advance '+count);
};
const profile=async (id,mobile=false)=>{
  await act('office:'+LEGENDS[id].post);
  if(mobile||await el('.contact-picker').isVisible())await select('legend',id);else await act('legend:'+id);
  assert.equal(await el('.contact-bio h3').textContent(),LEGENDS[id].name);
  assert((await el('.advisor-file').textContent()).includes(LEGENDS[id].perk));
  await check('Dossier '+id);
};
const snap=async name=>{
  if(engine==='chromium')await picture(name);
  else await check(name);
};
const resize=async (width,height)=>{
  await page.setViewportSize({width,height});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
};
const panelShot=async name=>{
  if(engine!=='chromium')return;
  const dest=join(out,name+'.png');
  await page.mouse.move(1,1);await page.locator('#toasts.show').waitFor({state:'hidden'});
  await page.screenshot({path:dest,animations:'disabled',timeout:125000});
  await nonblank(dest);
};
const advisor=(advisor,task,extra={})=>issueUI(order('Advisor',{advisor,task,...extra}));
page.setDefaultTimeout(125000);
try{
  await act('nations');await act('nationList');await click('[data-preview="eden"]');await act('select:eden');await act('begin');
  await wait(()=>__OWB_3D__.ui().modal==='briefing');await act('dismiss');
  await wait(()=>__OWB_3D__.stats().frames>=3);await sync('start');
  await act('tray:nav');await check('Manage campaign');await act('advisors');
  assert.equal((await el('.advisor-panel .panel-tools .mini').textContent()).trim(),'68');
  await snap('contacts');assert.equal(await el('.contract [data-cmd]').count(),0);
  for(const id of legendIds){
    await profile(id);report.profiles.push(id);
  }
  await profile('witch');await snap('viridian');
  await act('advisorHelp');await check('Advisor rules');await act('close');
  assert.equal(await el('.contact-bio h3').textContent(),LEGENDS.witch.name);
  await act('advisorView');
  await wait(()=>document.querySelector('.ward-spec')?.textContent.includes('joints'));
  assert.equal(await el('.wardrobe h2').textContent(),'Geiger witch');
  await el('[data-ward="march"]').click();await el('[data-ward="upper"]').click();
  await wait(()=>document.querySelector('.ward-ticker')?.textContent.includes('MARCH'));
  await panelShot('advisor-3d');
  const context=await page.evaluateHandle(()=>document.querySelector('.wardrobe canvas').getContext('webgl2'));
  await page.keyboard.press('Escape');
  await wait(()=>!document.querySelector('dialog.wardrobe'));
  await sync('inspect without equipping');
  for(const [id,title] of [['ranger','Vault ranger'],['rose','Rose Assaultron'],['oracle','Signal mystic']]){
    await profile(id);
    if(id==='oracle')await snap('iris-dossier');
    await act('advisorView');
    await wait(()=>+document.querySelector('.wardrobe canvas')?.dataset.frame>0);
    assert.equal(await el('.wardrobe h2').textContent(),title);
    assert(await page.evaluate(gl=>gl===document.querySelector('.wardrobe canvas').getContext('webgl2')
      &&!gl.isContextLost()&&gl.drawingBufferWidth>100&&gl.getError()===gl.NO_ERROR,context));
    if(id==='oracle'){
      assert.match(await el('.ward-notes').textContent(),/red hood.*veil.*backpack/);
      await el('[data-ward="face"]').click();
      await wait(()=>document.querySelector('.ward-framing [data-ward="face"]').getAttribute('aria-pressed')==='true');
      await panelShot('iris-veil');
    }
    await el('[data-ward="close"]').click();
    await wait(()=>!document.querySelector('dialog.wardrobe'));
    await sync('reopen '+id);
  }
  await context.dispose();
  await act('close');
  console.log('13 character sheets and 3D inspection');
  await issueUI(route('eden-1','brady'));await advance(2);
  await page.keyboard.press('n');await profile('scout');await snap('recruit');
  for(const [width,height] of [[390,844],[320,568],[844,390],[768,1024]]){
    await resize(width,height);await profile('scout',width<736);
    await check('Recruit '+width);await panelShot('recruit-'+width);
    if(width===320){
      for(const id of legendIds)await profile(id,true);
      await profile('scout',true);
    }
  }
  await resize(1366,768);
  await advisor('scout','hire',{terms:'oath'});await check('On reserve');
  await advisor('scout','appoint');await snap('promise');
  assert.equal(bonus(s,'scout'),5);await act('close');
  await issueUI(route('eden-1','ballinger'));await advance(2);
  await act('ideas');await click('[data-idea="irrigation"]');
  await issueUI(order('Research',{idea:'irrigation'}));await act('close');
  await advance(1);assert.equal(rank(s.advisors.roster.scout),1);
  await act('advisors');await snap('veteran');
  await advisor('scout','teach',{bandId:'eden-2'});
  await profile('witch');await advisor('witch','hire',{terms:'paid'});await advisor('witch','appoint');
  const home=capital(s);
  assert.equal(Number((await el('.advisor-panel .panel-tools .mini').textContent()).trim()),home.stock.caps/10);
  await snap('cabinet');await act('close');
  await advance(1);assert.equal(s.crisis.id,'opening_eden');
  await issueUI(order('CrisisChoice',{choice:1}));
  await act('save');await act('saveLocal');await act('close');
  await page.reload({timeout:125000});await act('continue');await wait(()=>__OWB_3D__.stats()?.frames>=2);
  await sync('resume from disk');
  const saved=deserialize(await page.evaluate(()=>__OWB_3D__.snapshot()));
  assert.deepEqual(saved.advisors,s.advisors);report.restored=stateHash(saved);
  await act('advisors');await profile('scout');
  assert.equal(await el('.one-lesson').textContent(),'Lesson given');
  await advisor('scout','relieve');await advisor('scout','appoint');await check('Returned to service');
  await act('close');await advance(1);
  console.log('Restored',report.restored,'and matched',report.hashes.length,'states');
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);assert.deepEqual(requests,[]);
  await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  console.log('Passed',report.screens.length,'layout checks in',engine,browser.version());
}finally{
  if(errors.length||warnings.length||requests.length)console.error({errors,warnings,requests});
  await browser.close();await rm(dir,{recursive:true,force:true});
}
