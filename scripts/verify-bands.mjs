// The visible day-nine Custom decision and its keyboard and touch paths.
// Play a legal opening in the simulation and load it through the file picker.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdtemp,mkdir,copyFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openBrowser} from './browser.mjs';
import {controls} from './pilot.mjs';
import {newGame,serialize} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {CUSTOMS} from '../src/sim/constants.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';

const [out='.work/band-review',source='dist/owb-texas-3d.html']=process.argv.slice(2);
const temp=await mkdtemp(join(tmpdir(),'texas-band-')),file=join(temp,'owb-texas-3d.html');
await mkdir(out,{recursive:true});await copyFile(source,file);
const s=newGame(2077,'tex_bos');
const [first,second]=bandsOf(s);
function doOrder(type,params={}){assert.deepEqual(issue(s,{type,...params}),{ok:true,reason:''})}
const move=targetRegionId=>doOrder('Move',{bandId:first.id,targetRegionId});
function advance(day){while(s.day<day)assert.ok(tick(s))}
doOrder('Equip',{bandId:first.id,item:'powerArmor',amount:1});
doOrder('Build',{regionId:'dallas',item:'farm'});
move('waco');advance(3);doOrder('Research',{idea:'irrigation'});
doOrder('Scavenge',{bandId:first.id,targetRegionId:'waco'});advance(6);
doOrder('Convoy',{bandId:second.id,targetRegionId:'waco',item:'water',amount:10,purchase:null});
advance(7);doOrder('CrisisChoice',{choice:1});move('hood');advance(9);
assert.equal(first.offers.length,3);
const {browser,page,errors,warnings,requests}=await openBrowser(file,{touch:true});
const report={browser:browser.version(),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),
  day:s.day,initial:stateHash(s),effects:first.offers.map(id=>CUSTOMS[id].effect),errors,warnings,requests,pass:false};
const {wait,hash,picture}=controls(page,out+'/',report);
const q=sel=>page.locator('#overlay '+sel);
const active=selector=>page.evaluate(sel=>document.activeElement?.matches(sel),selector);
const ready=()=>wait(()=>__OWB_3D__.figure()?.visible&&__OWB_3D__.figure().frames>0);
const key=k=>page.keyboard.press(k);
async function phoneShot(width,height){
  const frame=await page.evaluate(()=>__OWB_3D__.figure().frames);
  await page.setViewportSize({width,height});
  await page.evaluate(()=>document.fonts.ready);
  await wait(()=>document.querySelector('.inspect-panel').clientWidth<innerWidth&&
    document.querySelector('.inspect-panel .figure-stage').clientWidth>64);
  await wait(f=>__OWB_3D__.figure().frames>f,frame);
  const test=await page.evaluate(()=>{
    const host=document.querySelector('.inspect-panel'),select=host.querySelector('select');
    host.scrollTop=0;
    const style=getComputedStyle(select),ctx=document.createElement('canvas').getContext('2d');
    ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
    const text=Math.ceil(ctx.measureText(select.selectedOptions[0].textContent).width);
    const available=select.clientWidth-parseFloat(style.paddingLeft)-22;
    return {width:innerWidth,height:innerHeight,text,available,overflow:host.scrollWidth-host.clientWidth,
      choices:[...host.querySelectorAll('.custom-choices button')].map(el=>el.getBoundingClientRect().bottom)};
  });
  (report.phones??=[]).push(test);
  console.log('Selector',test);
  assert.ok(test.text<=test.available,JSON.stringify(test));
  assert.equal(test.overflow,0);
  assert.ok(test.choices.length===3&&test.choices.every(y=>y<=height));
  await page.screenshot({path:join(out,'phone-'+width+'.png'),animations:'disabled',timeout:120000});
}
try{
  await page.locator('#upload').setInputFiles({name:'day-nine.owb-save.json',mimeType:'application/json',buffer:Buffer.from(serialize(s))});
  await wait(v=>__OWB_3D__.hash()===v,report.initial);
  await page.locator('[data-do="tray:nav"]').click({timeout:120000});
  await page.locator('#main [data-do="band"]:visible').first().click({timeout:120000});
  await ready();
  await picture('bands');
  assert.equal(await q('.need').count(),7);
  assert.deepEqual(await q('.custom-choices small').allTextContents(),report.effects);
  assert.ok(await active('.inspect-panel'));
  await key('Shift+Tab');
  assert.ok(await active('.custom-choices button:last-child'));
  await key('Tab');assert.ok(await active('[data-field="band"]'));
  await q('[data-field="band"]').selectOption(second.id);
  assert.ok(await active('[data-field="band"]'));
  await q('[data-field="band"]').selectOption(first.id);
  await q('[data-do="improve:shelter"]').focus();
  await key('Enter');
  assert.equal(await q('.need-pick[aria-pressed=true]').getAttribute('data-tab'),'shelter');
  await key('Escape');assert.ok(await active('[data-do="improve:shelter"]'));
  assert.equal(await hash(),report.initial);
  await phoneShot(390,844);
  await phoneShot(320,568);
  const need=q('[data-do="need:medicine"]');
  await need.scrollIntoViewIfNeeded();
  const before=await q('.inspect-panel').evaluate(e=>e.scrollTop);
  assert.ok(before>0);
  await need.tap();
  await q('[aria-label="Go back · Esc"]').tap();
  report.scroll={before,after:await q('.inspect-panel').evaluate(e=>e.scrollTop)};
  assert.ok(Math.abs(before-report.scroll.after)<2);
  assert.equal(await hash(),report.initial);
  await q('.custom-choices button').first().tap();
  doOrder('Custom',{bandId:first.id,custom:first.offers[0]});
  assert.equal(await hash(),stateHash(s));
  assert.equal(await q('.custom-choices').count(),0);
  report.final=stateHash(s);
  report.gl=await page.evaluate(()=>{const a=__OWB_3D__.stats(),b=__OWB_3D__.figure();return [a.glError,b.glError,a.programsOK,b.programsOK]});
  assert.deepEqual(report.gl,[0,0,true,true]);
  assert.deepEqual([...errors,...warnings,...requests],[]);
  report.pass=true;
  console.log('Band controls passed',report.initial,report.final,report.phones,report.scroll);
}finally{
  await browser.close();
  await writeFile(join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
  await rm(temp,{recursive:true,force:true});
}
