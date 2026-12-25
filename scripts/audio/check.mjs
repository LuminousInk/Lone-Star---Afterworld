// Physical input, actual decoded samples in the Web Audio graph and an
// isolated copy of the single-file game. No decoder or services mocked.
import assert from 'node:assert/strict';
import {mkdtemp,copyFile,mkdir,rm,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openBrowser} from '../browser.mjs';
import {stations} from '../../src/audio/program.mjs';

const [html='dist/owb-texas-3d.html',out='.work/receiver',engine='chromium']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const folder=await mkdtemp(join(tmpdir(),'outlaw-trail-')),file=join(folder,'Texas.html');
await copyFile(html,file);
const {page,browser,errors,warnings,requests}=await openBrowser(file,{engine});
const snapshot=()=>page.evaluate(()=>__OWB_3D__.audio());
const click=selector=>page.locator(selector).first().click();
const fn=id=>click('#broadcast [data-fn="'+id+'"]');
const check=async name=>{
  const values=await page.evaluate(()=>{
    const panel=document.querySelector('#broadcast');
    const clipped=[];
    const isOpen=panel.open;
    for(const el of (isOpen?panel:document.querySelector('#main')).querySelectorAll('button, h3, p, label')){
      const r=el.getBoundingClientRect();
      if(!r.width||!r.height)continue;
      if(r.left<-.2||r.right>innerWidth+.2||el.scrollWidth>el.clientWidth+2)clipped.push(el.outerHTML.slice(0,104));
    }
    if(document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight)clipped.push('body');
    if(isOpen&&panel.scrollWidth>panel.clientWidth+1)clipped.push('receiver');
    return clipped;
  });
  assert.deepEqual(values,[],name+' '+JSON.stringify(values));
};
const picture=async name=>{
  await check(name);
  await page.screenshot({animations:'disabled',path:join(out,name+'.png')});
};
const meta={engine,html:createHash('sha256').update(await readFile(file)).digest('hex'),tracks:[],sizes:[]};
const playing=async id=>{
  await page.waitForFunction(id=>{
    const {radio}=__OWB_3D__.audio();
    return radio.error||radio.on&&radio.track===id&&radio.duration>0&&!radio.busy&&radio.time>.035;
  },id,{timeout:30000});
  const state=await snapshot();
  assert.equal(state.radio.error,false,JSON.stringify(state.radio));
  assert.equal(state.radio.track,id);
  return state;
};
try{
  await page.evaluate(()=>document.fonts.ready);
  assert.equal((await snapshot()).context,'idle');
  assert.equal((await snapshot()).radio.intent,false);
  // Tap the same decoded voice that the player sends to its music bus.
  await page.evaluate(()=>{
    const method=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer?.duration>=30){
        const meter=this.context.createAnalyser();meter.fftSize=2048;
        this.connect(meter);
        const v=new Float32Array(meter.fftSize);
        window.recordPeak=()=>{
          meter.getFloatTimeDomainData(v);
          return v.reduce((n,k)=>Math.max(n,Math.abs(k)),0);
        };
      }
      return method.apply(this,args);
    };
  });
  await check('desktop title');
  await click('[data-do="radio"]');
  await fn('power');
  await playing('19747b');await picture('01-receiver');
  console.log('First side is playing.');
  for(const [i,station] of stations.entries()){
    if(i)await click('[data-station="'+i+'"]');
    for(const [j,track] of station.songs.entries()){
      if(j)await fn('next');
      const state=await playing(track.id);
      assert(state.radio.routed,'expected shared audio output');
      assert(Math.abs(state.radio.duration-track.seconds)<.25,JSON.stringify(state.radio));
      await page.waitForFunction(()=>window.recordPeak?.()>.008,null,{timeout:19000});
      await check(track.id);
      meta.tracks.push({id:track.id,station:state.radio.station,duration:state.radio.duration,audible:true});
      console.log(station.am,track.title,state.radio.duration.toFixed(2),'s');
      if(j===1&&!i){await fn('list');await picture('02-station');await fn('list')}
    }
  }
  // Natural end, wrapping, direct selection, reverse skip and resume after tuning.
  const seek=page.locator('#broadcast .needle input');
  await seek.focus();await page.keyboard.press('End');
  await playing(stations[1].songs[0].id);
  await fn('prev');await playing(stations[1].songs.at(-1).id);
  await fn('list');await click('[data-list="1"] [data-record="1"]');
  await fn('list');await playing(stations[1].songs[1].id);
  await seek.focus();await page.keyboard.press('Home');await page.keyboard.press('PageUp');
  await page.waitForFunction(()=>__OWB_3D__.audio().radio.time>=18);
  const elapsed=(await snapshot()).radio.time;
  await click('[data-station="0"]');await playing(stations[0].songs.at(-1).id);
  await click('[data-station="1"]');const resume=await playing(stations[1].songs[1].id);
  assert(resume.radio.time>=elapsed-.4);
  await fn('mix');
  const knob=page.locator('#broadcast .pot input');
  await knob.focus();await page.keyboard.press('ArrowRight');
  assert.equal((await snapshot()).radio.mix.music,49);
  await page.locator('#audio-mix [data-mix=effects]').focus();await page.keyboard.press('End');
  assert.equal((await snapshot()).settings.effects,100);
  await fn('silence');const muted=await snapshot();
  assert(muted.muted&&!muted.radio.on);
  await page.waitForTimeout(250);
  assert(Math.abs(muted.radio.time-(await snapshot()).radio.time)<.2);
  await fn('silence');await playing(stations[1].songs[1].id);
  await fn('mix');
  for(const [width,height] of [[1366,768],[1280,720],[1024,768],[840,390],[768,1024],[390,844],[360,760],[320,568]]){
    await page.setViewportSize({width,height});
    await check(width+'px');
    if(width===390)await picture('03-pocket');
    await fn('mix');await check(width+'px mixer');await fn('mix');
    await fn('list');await check(width+'px songs');await fn('list');
    meta.sizes.push([width,height]);
  }
  console.log('Tested layouts');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!document.querySelector('#broadcast').open);
  assert((await snapshot()).radio.on);
  await check('pocket title');
  await page.setViewportSize({width:1366,height:768});
  await page.keyboard.press('t');await fn('power');
  // At software-rendering speed the record can end during the viewport
  // sweep. Remember the actual side at power-off, including natural skips.
  const stopped=(await snapshot()).radio;
  assert(!stopped.on);
  assert.equal(stopped.station,stations[1].am);
  assert(stations[1].songs.some(song=>song.id===stopped.track));
  await fn('close');
  console.log('Loading stored preferences');
  await page.reload({waitUntil:'load'});
  assert.equal((await snapshot()).context,'idle');
  assert.equal((await snapshot()).radio.mix.music,49);
  assert.equal((await snapshot()).radio.track,stopped.track);
  console.log('Starting the campaign');
  await click('[data-do=begin]');
  await page.waitForFunction(()=>__OWB_3D__.ui().modal==='briefing');
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!__OWB_3D__.ui().modal);
  await page.waitForFunction(()=>__OWB_3D__.audio().beds.length===4);
  console.log('Ambient beds active');
  await check('game');
  const hash=await page.evaluate(()=>__OWB_3D__.hash());
  await click('#main [data-do=radio]');await fn('power');
  const game=await playing(stopped.track);
  await picture('04-field');
  await fn('close');
  assert.equal(await page.evaluate(()=>__OWB_3D__.hash()),hash);
  meta.campaign={hash,beds:game.beds};
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  assert.deepEqual(warnings,[]);
  await writeFile(join(out,'receiver.json'),JSON.stringify({...meta,errors,requests,warnings},null,2)+'\n');
  console.log(engine,'radio passed');
} catch(err){
  console.error(err,(await snapshot().catch(()=>null))?.radio,errors.slice(0,2),warnings.slice(0,2));
  await page.screenshot({path:join(out,'check-failed.png'),timeout:10000}).catch(()=>{});
  throw err;
} finally{
  await browser.close();
  await rm(folder,{recursive:true,force:true});
}
