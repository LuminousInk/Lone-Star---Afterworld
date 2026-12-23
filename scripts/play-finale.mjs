import assert from 'node:assert/strict';
import {controls} from './pilot.mjs';
import {assertRenderer} from './measure.mjs';
import {newGame,serialize,deserialize} from '../src/sim/state.mjs';
import {issue} from '../src/sim/commands.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {tick} from '../src/sim/tick.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {bandsOf} from '../src/sim/world.mjs';

// Each late campaign is generated from a fresh start through legal daily turns.
// The browser receives an ordinary portable save, never a state injection.
function checkpoint(seed,id,day,decide){
  const s=newGame(seed,id);
  while(s.day<day){
    assert.equal(s.result,null);
    playBot(s);assert.ok(tick(s));
  }
  assert.equal(s.result,null);
  if(decide)playBot(s);
  return s;
}
export async function finale(page,dir,report){
  const {wait,stats,hash,state,act,order,check,picture,next}=controls(page,dir,report);
  const records=report.checkpoints=[];
  const load=async s=>{
    const text=serialize(s),expected=stateHash(s);
    assert.equal(stateHash(deserialize(text)),expected);
    assert.equal(await state(),null);
    await act('load');
    await page.locator('#upload').setInputFiles({name:s.player+'-'+s.day+'.owb-save.json',
      mimeType:'application/json',buffer:Buffer.from(text)});
    await wait(h=>__OWB_3D__.hash()===h,expected);
    const label=s.player+' day '+s.day;
    await check('imported '+label);
    records.push({seed:s.seed,origin:s.player,day:s.day,hash:expected,crisis:s.crisis?.id||null,commands:[]});
    console.log('Imported',label,expected,s.crisis?.id||'');
  };
  const send=async (s,type,fields={})=>{
    const cmd=await order(type,fields);
    assert.ok(issue(s,cmd).ok);
    const expected=stateHash(s);
    assert.equal(await hash(),expected);
    records.at(-1).commands.push({cmd,hash:expected});
  };
  const submit=checkpoint(2082,'tex_bos',143,false);
  assert.equal(submit.crisis?.id,'dominion');await load(submit);
  await picture('06-calix-dominion-demand');
  assert.match(await page.locator('#overlay').innerText(),/CALIX/);
  await send(submit,'CrisisChoice',{choice:1});
  assert.ok(submit.dominion.tribute);assert.equal(submit.dominion.next,173);
  await act('goals');await check('tribute payer');await send(submit,'Resist');
  assert.ok(!submit.dominion.tribute&&submit.factions.tex_bos.wars.includes('shale'));
  await act('close');
  const band=bandsOf(submit)[0],trust=band.needs.trust;
  await act('band');await send(submit,'Coerce',{bandId:band.id});
  assert.ok(band.isDominated&&band.needs.trust<trust);
  assert.equal(await page.locator('.meter.red.segmented').count(),1);
  await picture('dominated-mood');await act('model');
  await wait(()=>__OWB_3D__.figure()?.visible&&__OWB_3D__.figure().width>400);
  const before=await page.evaluate(()=>__OWB_3D__.figure());
  const box=await page.locator('.figure-stage canvas').boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+59,y-8,{steps:4});await page.mouse.up();
  await act('turn:kit');
  await wait(n=>__OWB_3D__.figure().frames>n&&__OWB_3D__.figure().zoom===1,before.frames);
  await picture('armor-turntable');
  const model=await page.evaluate(()=>__OWB_3D__.figure());
  assert.ok(model.webgl2&&model.programsOK&&model.glError===0&&model.triangles>30000);
  assert.ok(Math.abs(model.rotation-before.rotation)>.7&&model.tilt!==before.tilt);
  report.turntable={initialAngle:before.rotation,...model};
  await act('close');await send(submit,'Coerce',{bandId:band.id});assert.equal(band.isDominated,false);
  await act('close');await act('settings');await act('menu');
  const defy=checkpoint(2106,'shale',96,false);
  assert.equal(defy.crisis?.id,'coalition');await load(defy);
  await picture('shale-coalition');await send(defy,'CrisisChoice',{choice:0});
  assert.ok(defy.factions.shale.wars.includes('tex_bos'));
  await act('goals');await check('Coalition objective');
  const goals=await page.locator('#overlay').innerText();
  assert.match(goals,/Hold Dallas after mobilization to defeat Rusk’s coalition/);
  assert.match(goals,/Take Dallas to win/);
  assert.doesNotMatch(goals,/defeat the Dominion/i);
  records.at(-1).target='Dallas';
  await act('close');
  await act('settings');await act('menu');
  for(const [seed,id,day,cause,screen,verdict] of [
    [2122,'tex_bos',221,'dominion','fort-stockton-victory','c3e95b0cf509bb9e'],
    [2081,'shale',216,'dominion','dallas-falls','e7bd39df0222cfbf'],
    [2078,'austin',181,'collapse','austin-defeat','3db0793dceeee304'],
    [6191,'eden',365,'year','eden-year-365','b7be92c1aeb6c483']
  ]){
    const s=checkpoint(seed,id,day,true);
    await load(s);assert.equal(s.crisis,null);
    await next();assert.ok(tick(s));
    assert.equal(s.result.cause,cause);assert.equal(s.result.victory,cause!=='collapse');
    assert.equal(stateHash(s),verdict);assert.equal(await hash(),verdict);
    records.at(-1).outcome={...s.result,hash:verdict};
    await picture(screen);
    if(cause==='dominion'){
      const caption=await page.locator('#overlay .story-copy p').innerText();
      assert.match(caption,id==='shale'?/Shale’s Army took Dallas and scattered Rusk’s coalition/:/Texan Brotherhood broke the Dominion at Fort Stockton/);
      records.at(-1).caption=caption;
    }
    (report.gl??=[]).push({name:screen,...assertRenderer(await stats())});
    await act('review');await check(screen+' review');
    if(id==='eden'){
      await act('overview');await wait(()=>{const s=__OWB_3D__.stats();return s.camera.distance>19.75&&s.pixelRatio>=1});
      await picture('eden-year-overview');
    }
    await act('verdict');await act('menu');
  }
  assert.equal(await state(),null);
}
