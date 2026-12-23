// Exercise the shipping file in an isolated, offline Chromium profile.
// Use touch events for all controls, including both contacts on the map.
import {openBrowser,nonblank} from './browser.mjs';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {mkdtemp,rm,mkdir,copyFile,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const [out='.work/phones/live',html='dist/owb-texas-3d.html']=process.argv.slice(2);
const temp=await mkdtemp(join(tmpdir(),'texas-phone-')),file=join(temp,'game.html');
await mkdir(out,{recursive:true});await copyFile(html,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file,{view:{width:390,height:844},touch:true});
page.setDefaultTimeout(90000);
const events=await page.context().newCDPSession(page);
const report={browser:browser.version(),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),errors,warnings,requests,photos:[]};
const query=(q)=>page.locator(q).first();
const tap=async(id,scope='')=>query(scope+' [data-do="'+id+'"]:visible').tap();
const ui=()=>page.evaluate(()=>__OWB_3D__.ui());
const state=()=>page.evaluate(()=>__OWB_3D__.state());
const stats=()=>page.evaluate(()=>__OWB_3D__.stats());
const hash=()=>page.evaluate(()=>__OWB_3D__.hash());
async function frames(n=3){
  const f=(await stats()).frames+n;
  await page.waitForFunction(min=>__OWB_3D__.stats().frames>=min,f);
}
const touch=(type,points)=>events.send('Input.dispatchTouchEvent',{type:'touch'+type,
  touchPoints:points.map(([x,y],id)=>({x,y,id,radiusX:3,radiusY:3,force:.75}))});
async function shot(id){
  const path=join(out,id+'.png');
  const layout=await page.evaluate(()=>{
    const root=document.querySelector('.panel')||document.querySelector('.drawn')||document.querySelector('.title-screen')||document.querySelector('#main');
    const bad=[];
    if(document.documentElement.scrollWidth!==innerWidth||document.documentElement.scrollHeight!==innerHeight)bad.push('page');
    if(root.scrollWidth>root.clientWidth+1)bad.push('width '+root.className);
    const visible=[...root.querySelectorAll('button,input,select')].filter(el=>el.offsetWidth>0);
    for(const el of visible){
      const box=el.getBoundingClientRect();
      if(box.left<-.6||box.right>innerWidth+.6||el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)
        bad.push(el.dataset.do||el.className||el.tagName);
    }
    return {width:innerWidth,height:innerHeight,bad};
  });
  await page.screenshot({path,scale:'css',animations:'disabled'});
  const image=await nonblank(path);
  report.photos.push({id,...image,...layout});
  console.log(id,layout);assert.deepEqual(layout.bad,[]);
}
try{
  await page.evaluate(async()=>{await document.fonts.ready});
  await shot('cover');
  await tap('nations');await tap('nationList');await query('#nation-search').tap();await page.keyboard.type('Eden');
  assert.equal(await page.locator('#nation-search:focus').count(),1);
  await query('[data-preview=eden]').tap();
  assert.equal(await query('.nation-preview h3').textContent(),'Eden');
  assert.ok(await query('[data-do="select:eden"]').evaluate(el=>{
    const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }));
  await shot('eden');
  await tap('nationList');assert.equal(await query('.catalog').evaluate(el=>el.scrollTop),0);
  await query('[data-preview=eden]').tap();await tap('select:eden');
  assert.equal((await ui()).origin,'eden');
  await tap('begin');await tap('dismiss');
  await page.waitForFunction(()=>__OWB_3D__.stats()?.frames>1);
  const initial=await stats();report.initial=initial;
  assert.ok(initial.webgl2&&initial.programsOK&&!initial.glError);
  assert.equal((await state()).player,'eden');
  await shot('junction');
  const planning=await hash();
  await tap('tray:nav');await shot('manage');
  await tap('ideas','#campaign-menu');assert.equal((await ui()).modal,'ideas');
  await tap('close','#overlay');assert.equal((await ui()).tray,'');
  await tap('tray:orders');await tap('intel','.drawn');await shot('region-info');
  await tap('intel','.drawn');await tap('fold','.drawn');
  await tap('pace');assert.equal((await ui()).pace,2);assert.equal((await ui()).speed,0);
  assert.equal(await hash(),planning);
  await tap('tray:bands');await shot('bands');
  await tap('eden','.drawn');await shot('garden');await tap('close','#overlay');
  await tap('fold','.drawn');await frames(2);
  const neutral=await hash();
  const beforeDrag=await page.evaluate(()=>__OWB_3D__.screen('junction'));
  await touch('Start',[[172,321]]);
  await touch('Move',[[206,349]]);
  await touch('Move',[[231,378]]);
  await touch('End',[]);await frames();
  const afterDrag=await page.evaluate(()=>__OWB_3D__.screen('junction'));
  assert.ok(afterDrag.x>beforeDrag.x+20&&afterDrag.y>beforeDrag.y+20);
  assert.equal((await ui()).tray,'');
  report.pan={beforeDrag,afterDrag};
  await touch('Start',[[155,350],[234,350]]);
  await touch('Move',[[133,346],[248,389]]);
  await touch('Move',[[92,330],[280,430]]);
  await touch('End',[]);await frames(4);
  report.pinch=(await stats()).camera;
  console.log('touch',report.pan,report.pinch);
  assert.ok(report.pinch.distance<initial.camera.distance*.72&&report.pinch.yaw>.22&&report.pinch.pitch<initial.camera.pitch);
  assert.equal((await ui()).tray,'');assert.equal(neutral,await hash());
  await shot('pinch');
  await tap('tools','.map-tools');await tap('overview','.map-tools');await frames(6);
  report.overview=(await stats()).camera;
  assert.ok(report.overview.distance>36);
  await shot('texas');
  await tap('tools','.map-tools');await tap('home','.map-tools');await frames(7);
  const pick=await page.evaluate(()=>{
    const pins=[...document.querySelectorAll('.map-pin.unknown')];
    const visible=pins.filter(el=>{
      const r=el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    });
    return (visible.find(el=>['brady','sonora','kerrville','rocksprings','llano'].includes(el.dataset.region))||visible[0])?.dataset.region;
  });
  assert.ok(pick,'an adjacent destination must be tappable');report.destination=pick;
  const pin=query('[data-region="'+pick+'"]');
  const {x,y,width,height}=await pin.boundingBox();
  await touch('Start',[[x+width/2,y+height/2]]);
  await touch('Move',[[x+width/2+23,y+height/2+15]]);
  await touch('End',[]);await frames();
  assert.equal((await ui()).tray,'','panning from a pin must not give an order');
  await pin.tap();assert.equal((await ui()).tray,'orders');assert.equal((await ui()).region,pick);
  await shot('orders');
  await query('.drawn .orders [data-cmd].primary').tap();
  assert.equal((await ui()).tray,'');
  const band=(await ui()).band;
  const find=async()=>(await state()).bands.find(b=>b.id===band);
  const days=(await find()).order.daysLeft;
  assert.ok(days>0&&days<=12);
  for(let i=0;i<days;i++){
    await tap('day');
    if((await ui()).modal==='crisis')await query('#overlay [data-cmd]:not([disabled])').tap();
  }
  assert.equal((await find()).regionId,pick);
  assert.ok((await state()).factions.eden.seen.includes(pick));
  await tap('settings','.hud-top');await tap('save','#overlay');await tap('saveLocal','#overlay');
  report.saved=await hash();
  await page.reload();await tap('load');await tap('load:manual','#overlay');
  await page.waitForFunction(()=>__OWB_3D__.stats()?.frames>=2);
  report.reloaded=await hash();assert.equal(report.saved,report.reloaded);
  await page.setViewportSize({width:844,height:390});await frames(3);await shot('landscape');
  await tap('tray:orders');await shot('landscape-orders');await tap('fold','.drawn');
  await tap('photo','.map-tools');await tap('focusBand','.camera-strip');await frames(7);
  await shot('camera');
  report.final=await stats();assert.ok(report.final.webgl2&&report.final.programsOK&&!report.final.glError);
  assert.equal(await hash(),report.saved);
  assert.deepEqual([...errors,...warnings,...requests],[]);
  report.pass=true;
}catch(error){
  console.error(await ui().catch(()=>null),errors,warnings);
  await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});throw error;
}finally{
  await writeFile(join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
  await browser.close();await rm(temp,{recursive:true,force:true});
}
