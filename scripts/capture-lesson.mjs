// Companion to the free-play expedition in capture-opening.mjs. Show how
// the first advisor earns a promotion and where to find them after practice.
// The clock and touch indicator are the only additions to the page.
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {rank} from '../src/sim/legends.mjs';
import assert from 'node:assert/strict';

export async function playLesson({page,log,s,verify,shoot,step,tap,run}){
  const lesson=key=>tap('learn:'+key);
  async function ready(test){
    for(let i=0;i<120;i++){
      await step();
      if(await page.evaluate(test))return;
      await page.waitForTimeout(25);
    }
    throw Error('The next lesson view did not render');
  }
  const show=async(id,travel,hold)=>{
    assert.equal(await page.locator('.first-week').getAttribute('data-step'),id);
    await verify(id);
    if(travel)await run(travel);
    await shoot(hold);
  };
  const act=async(key,next,travel,hold,order)=>{
    await lesson(key);
    if(key==='day')assert.ok(tick(s));
    else if(order)assert.ok(issue(s,order).ok);
    await show(next,travel,hold);
  };
  const move=targetRegionId=>({type:'Move',bandId:'eden-1',targetRegionId});
  const advisor=(task,extras)=>({type:'Advisor',advisor:'scout',task,...extras});
  await tap('learn');
  await ready(()=>document.querySelector('.first-week')&&window.__OWB_3D__?.stats()?.frames>2);
  await show('junction',18,63);
  await act('send','enroute',13,24,move('brady'));
  await act('day','arrive',18,23);
  await act('day','needs',20,68);
  await act('shelter','contact',0,84);
  await act('oath','seat',0,57,advisor('hire',{terms:'oath'}));
  await act('appoint','next',0,55,advisor('appoint'));
  await act('send','crossing',17,23,move('ballinger'));
  await act('day','river',18,26);
  await act('day','idea',21,58);
  await act('research','credit',0,53,{type:'Research',idea:'irrigation'});
  await act('day','lesson',9,64);
  assert.equal(rank(s.advisors.roster.scout),1);
  await act('teach','council',0,40,advisor('teach',{bandId:'eden-2'}));
  await act('day','crisis',7,94);
  await act('records','finish',0,80,{type:'CrisisChoice',choice:0});
  await lesson('keep');await verify('continue practice');await run(21);await shoot(12);
  log.saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('owb-3d.save.v1.practice')).hash);
  assert.equal(log.saved,stateHash(s));
  await tap('tray:nav');await shoot(30);
  await tap('advisors');
  assert.equal(await page.locator('.contact-bio h3').textContent(),'Mara Quill');
  await verify('field advisor');await shoot(80);
  await tap('advisorView');
  await ready(()=>Number(document.querySelector('.wardrobe canvas')?.dataset.frame)>0);
  assert.equal(await page.locator('.wardrobe h2').textContent(),'Feather scout');
  await verify('3D inspection');await run(25);
  await tap('march','[data-ward="march"]');
  const frame=()=>page.evaluate(()=>+document.querySelector('.wardrobe canvas').dataset.frame);
  const before=await frame();
  // The software renderer redraws at most six times a second and caps
  // each animation update at 127 ms. Hold for 125 ms on average so the
  // walking cycle plays at its authored pace even on this CPU renderer.
  const poses=new Set();
  for(let i=0;i<24;i++){
    await step(180);
    poses.add(await frame());
    await shoot(2+i%2);
  }
  log.walkFrames=(await frame())-before;
  assert.equal(poses.size,24,'The miniature did not move');
  assert.equal(log.walkFrames,24);
  assert.equal(await page.evaluate(()=>window.__OWB_3D__.hash()),log.saved);
  assert.ok(await page.evaluate(()=>{
    const gl=document.querySelector('.wardrobe canvas').getContext('webgl2');
    return gl&&!gl.isContextLost()&&gl.getError()===0;
  }));
}
