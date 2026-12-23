import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {checkNeeds} from './verify-conditions.mjs';
import {controls} from './pilot.mjs';
import {assertRenderer} from './measure.mjs';
import {newGame,deserialize} from '../src/sim/state.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {bandsOf,capital,unity,townAt} from '../src/sim/world.mjs';
import {stateHash} from '../src/sim/hash.mjs';

export async function dallas(page,dir,report){
  const {wait,stats,hash,state,click,act,select,order,check,picture,route,next}=controls(page,dir,report);
  const s=newGame(2077,'tex_bos'),f=s.factions.tex_bos,[paladin,scribes]=bandsOf(s);
  const a=paladin.id,b=scribes.id;
  report.commands=[];report.checks=[];report.gl=[];
  const gl=async name=>{
    const render=assertRenderer(await stats());
    report.gl.push({name,...render});return render;
  };
  const match=async label=>{
    const actual=await hash();
    assert.equal(actual,stateHash(s),'Node and Chromium differ at '+s.day+' '+label);
    report.checks.push({label,day:s.day,hash:actual});
  };
  const send=async pending=>{
    const cmd=await pending;
    const result=issue(s,cmd);
    assert.equal(result.ok,true,result.reason||'Invalid '+cmd.type);
    await match(cmd.type);report.commands.push({day:s.day,...cmd});
  };
  const days=async n=>{
    await next(n);
    for(let i=0;i<n;i++)assert.ok(tick(s),'Node clock paused before day '+s.day);
    await match('clock');console.log('Day',s.day,s.crisis?.id||s.result?.cause||'in field',f.stats.ideas,'ideas',f.stats.customs,'customs');
  };
  const answer=async (id,choice)=>{
    assert.equal(s.crisis?.id,id);
    assert.equal((await state()).crisis.id,id);
    assert.equal(await page.evaluate(()=>__OWB_3D__.step()),false);
    await check(id);
    await send(order('CrisisChoice',{choice}));
  };
  const idea=async id=>{
    await act('ideas');await click('[data-idea="'+id+'"]');
    await send(order('Research',{idea:id}));await act('close');
  };
  const inspect=async bandId=>{
    await click('[data-inspect="'+bandId+'"]');
    await wait(()=>__OWB_3D__.figure()?.visible&&__OWB_3D__.figure().frames>0);
    assert.equal(await page.locator('#overlay .need').count(),7);
    const band=bandsOf(s).find(b=>b.id===bandId);
    assert.equal(band.coreNorms.length,2);
    const norms=page.locator('#overlay .profile-note:not(.memories)');
    assert.ok(await norms.isVisible());
    assert.equal(await norms.textContent(),'Core norms'+band.coreNorms.join(' · '));
  };
  const custom=async (bandId,capture=false)=>{
    await inspect(bandId);
    assert.equal(await page.locator('.custom-choices button').count(),3);
    if(capture){
      await picture('02-band-inspector-norms-needs');
      const model=await page.evaluate(()=>__OWB_3D__.figure());
      assert.ok(model.webgl2&&model.programsOK&&!model.glError&&model.triangles>30000);
      report.figure=model;
    }
    await send(order('Custom',{bandId}));await act('close');
  };
  const convoy=async dest=>{
    await click('[data-band="'+b+'"]');await act('convoy');await select('dest',dest);
    await check('water convoy to '+dest);
    await send(order('Convoy',{bandId:b,targetRegionId:dest,item:'water',amount:10}));
  };
  async function reload(){
    const temp=await mkdtemp(join(tmpdir(),'texas-slot-'));
    try{
      await act('save');await act('saveLocal');await check('portable and quick saves');
      const before=await hash(),pending=page.waitForEvent('download');
      await act('export');const file=await pending;
      assert.match(file.suggestedFilename(),/\.owb-save\.json$/);
      const path=join(temp,file.suggestedFilename());await file.saveAs(path);
      const json=deserialize(await readFile(path,'utf8'));
      assert.equal(stateHash(json),before);
      assert.equal(bandsOf(json)[0].offers.length,3);assert.equal(bandsOf(json)[1].order.type,'Convoy');
      await page.reload({timeout:90000});await page.evaluate(()=>document.fonts.ready);
      const local=await page.locator('button.continue').count()>0;
      if(local)await act('continue');
      else{await act('load');await page.locator('#upload').setInputFiles(path)}
      await wait(v=>__OWB_3D__.hash()===v,before);
      const restored=await hash();
      const after=deserialize(await readFile(path,'utf8'));
      assert.ok(tick(after));await next(1);assert.equal(await hash(),stateHash(after));
      await act('save');
      if(local)await act('load:manual');
      else await page.locator('#upload').setInputFiles(path);
      await wait(v=>__OWB_3D__.hash()===v,before);
      await match('restored');
      report.reload={before,restored,manual:await hash(),file:stateHash(json),local,day:s.day,
        offers:paladin.offers.length,convoy:scribes.order.type};
      await wait(()=>__OWB_3D__.stats().frames>=2);
    }finally{await rm(temp,{recursive:true,force:true})}
  }
  await page.evaluate(()=>document.fonts.ready);
  await picture('00-campaign-setup');
  // Capture Web Audio starts while the sound is on and muted.
  await page.evaluate(()=>{
    const original=AudioBufferSourceNode.prototype.start;
    window.audioNotes=[];
    AudioBufferSourceNode.prototype.start=function(...args){
      window.audioNotes.push({samples:this.buffer?.length,rate:this.buffer?.sampleRate});
      return original.apply(this,args);
    };
  });
  await page.locator('[data-do="settings"]').click();
  await click('[data-theme="green"]');await check('green');
  await click('[data-theme="contrast"]');await check('high contrast');
  await click('[data-theme="amber"]');await check('amber');
  for(const mode of ['battery','full','auto']){
    await click('[data-detail="'+mode+'"]');
    assert.equal(await page.locator('#overlay [data-detail][aria-pressed=true]').getAttribute('data-detail'),mode);
    await check('resolution '+mode);
  }
  await act('audio');
  const initial=await page.evaluate(()=>audioNotes.length);
  await act('crt');await act('crt');
  const muted=await page.evaluate(()=>audioNotes.length);
  await act('audio');await act('close');
  const sounds=await page.evaluate(()=>audioNotes.slice());
  assert.ok(initial>0&&muted===initial&&sounds.length>muted&&sounds.every(n=>n.samples>100&&n.rate===44100));
  report.audio={initial,muted,resumed:sounds.length,rate:sounds[0].rate};
  await page.locator('[data-do="begin"]').click();await wait(()=>__OWB_3D__.ui().modal==='briefing');
  await check('briefing');
  const previewHash=await hash();
  await act('scout:waco');
  assert.equal(await page.evaluate(()=>__OWB_3D__.ui().region),'waco');
  assert.equal(await hash(),previewHash,'Previewing a trip spends no supplies or time');
  await check('Waco preview');await act('home');await match('begin');
  for(const pace of [2,4,1]){
    await act('pace');
    const ui=await page.evaluate(()=>__OWB_3D__.ui());
    assert.equal(ui.speed,0);assert.equal(ui.pace,pace);
  }
  await act('intel');await check('Dallas details');
  assert.ok(await page.locator('#region-details [data-do="archive"]').isVisible());
  await page.keyboard.press('Escape');
  assert.ok(!await page.locator('#region-details').isVisible());
  assert.equal(await hash(),previewHash);
  await wait(()=>__OWB_3D__.stats().frames>=2);
  await gl('dallas');
  assert.equal(await page.locator('.map-pin.known').count(),1);
  assert.equal(await page.locator('.roster-row').count(),2);
  await act('fold');
  await act('tray:stores');await check('Capital forecast');
  assert.equal(await page.locator('.stock-sheet tbody tr:visible').count(),4);
  assert.deepEqual(await page.locator('.stock-sheet tbody tr td:last-child').allTextContents(),['-0.7','+0.4','+2.1','+1.2']);
  await act('fold');
  assert.equal(await page.locator('.drawn:visible,.flyout:visible').count(),0);
  assert.equal(await hash(),previewHash);
  await picture('dallas');
  await act('tools');await check('Map controls');
  await act('overview');await wait(()=>{const s=__OWB_3D__.stats();return s.camera.distance>19.75&&s.pixelRatio>=1});
  await picture('01-shrouded-texas-3d');
  await gl('overview');await act('home');
  await wait(()=>Math.abs(__OWB_3D__.stats().camera.distance-4.6)<.03);
  await page.keyboard.press('f');await page.keyboard.press('v');
  await wait(()=>{const s=__OWB_3D__.stats();return s.camera.distance<.097&&s.pixelRatio>=1});
  await page.keyboard.press('h');await picture('iron-spur-on-location');
  const ground=await gl('ground');
  assert.ok(ground.models.closeups>=2);
  assert.equal(ground.models.details.find(d=>d.id===a).escorts,2);
  await page.keyboard.press('v');await act('home');
  await act('equipment');await send(order('Equip',{item:'powerArmor',amount:1}));
  assert.equal(paladin.gear.powerArmor,9);assert.equal(capital(s).stock.powerArmor,0);
  await picture('equipment-ledger');await act('close');
  await act('workshop');await click('[data-tab="build"]');await send(order('Build',{item:'farm'}));await act('close');
  // A physical click on the projected pin selects the first destination.
  const waco=page.locator('.map-pin[data-region="waco"]');
  await waco.waitFor({state:'visible'});await waco.click({timeout:75000});
  await send(order('Move',{bandId:a,targetRegionId:'waco'}));
  assert.equal(f.seen.length,1);await days(2);
  assert.deepEqual(f.seen,['dallas','waco']);
  await idea('irrigation');
  await send(order('Scavenge',{bandId:a}));await days(3);
  const water=capital(s).stock.water;await convoy('waco');
  assert.equal(water-capital(s).stock.water,100);
  await days(1);
  await picture('04-owb-crisis-modal');await answer('orthodoxy',1);
  await page.keyboard.press('f');await page.keyboard.press('v');
  await wait(()=>{const s=__OWB_3D__.stats();return s.camera.distance<.616&&s.pixelRatio>=1&&s.models.vehicles[0]?.laneOffset<.001});
  await page.keyboard.press('h');
  const truck=await gl('convoy');
  // An Austin band now travels the same surveyed road in the other
  // direction. Count only units visible under the shroud on this day.
  const traffic=s.bands.filter(x=>x.order.route?.length&&
    (x.factionId===s.player||[x.regionId,x.order.route[0]].every(k=>f.seen.includes(k)))).map(x=>x.id).sort();
  assert.deepEqual(traffic,['austin-1',b]);
  assert.deepEqual(truck.models.traffic,traffic);
  assert.equal(truck.models.moving,traffic.length);
  assert.equal(truck.models.trucks,1);assert.equal(truck.models.arcs,1);
  const vehicle=truck.models.vehicles[0];
  assert.equal(vehicle.load,'water');assert.equal(vehicle.axles,3);assert.ok(Math.abs(vehicle.rotation)>1);
  await picture('convoy-on-the-road');await page.keyboard.press('v');await act('home');
  await send(route(a,'hood'));await days(2);
  await reload();await custom(a,true);await send(order('Scavenge',{bandId:a}));await days(3);
  await answer('depot',1);
  assert.ok(f.ideas.find(i=>i.id==='armor').unlocked);assert.equal(scribes.order.type,'Idle');
  await send(route(a,'austin'));await days(2);await answer('crusher',1);
  await custom(a);await send(order('Parley',{bandId:a}));
  await act('ideas');await click('[data-idea="convoys"]');
  assert.equal(await page.locator('.idea-node').count(),6);
  await picture('03-dynamic-ideas-tree');
  await send(order('Research',{idea:'convoys'}));await act('close');
  await act('settings');await click('[data-theme="green"]');await act('close');
  await act('laws');await act('consider:1:1');await check('law response');await send(order('Law',{slot:1,choice:1}));await picture('laws-green');await act('close');
  await act('settings');await click('[data-theme="amber"]');await act('close');
  await convoy('austin');await send(route(a,'houston'));await days(2);
  const ammo=paladin.gear.ammo,fuel=paladin.gear.fuel;
  await act('attack');await picture('war-council');
  await send(order('Attack',{bandId:a,targetRegionId:'houston'}));await days(1);
  assert.equal(s.battles[0].won,true);assert.equal(townAt(s,'houston').owner,s.player);
  report.engagement={...s.battles[0],ammoUsed:ammo-paladin.gear.ammo,fuelUsed:fuel-paladin.gear.fuel};
  assert.equal(report.engagement.ammoUsed,4);assert.equal(report.engagement.fuelUsed,2);
  await act('log');await click('[data-tab="battles"]');
  assert.equal(await page.locator('.battle-record').count(),1);
  const battleLog=await page.locator('.battle-record').innerText();
  assert.match(battleLog,/Houston/i);assert.match(battleLog,/Victory/i);
  assert.ok(battleLog.includes(String(s.battles[0].attack)));await check('battle reports');await act('close');
  await custom(a);await send(route(a,'austin'));await days(3);await custom(b);await days(1);
  await answer('storm',0);assert.equal(f.relations.austin,40);
  report.pressure=await checkNeeds(page,s,picture);
  await act('close');await act('close');
  await click('[data-band="'+a+'"]');await send(order('Charter',{bandId:a}));
  assert.equal(unity(s).nodes.length,3);await days(1);
  await send(route(a,'dallas'));await days(1);await answer('petition',0);await days(4);
  await click('[data-band="'+b+'"]');await act('convoy');await click('[data-tab="migrate"]');
  await select('dest','waco');await page.locator('#overlay [data-field="relocate"]').uncheck();
  await page.locator('#overlay [data-field="abandon"]').check();await check('evacuation warning');
  await page.locator('#overlay [data-field="abandon"]').uncheck();
  await picture('band-migration');await send(order('Migrate',{bandId:b,targetRegionId:'waco',makeCapital:false,abandon:false}));
  const caravan=await gl('migration');
  assert.ok(caravan.models.vehicles.some(v=>v.load==='belongings'));
  await days(5);assert.equal(townAt(s,'waco').owner,s.player);
  assert.equal(scribes.pride,940);assert.deepEqual(scribes.offers,[]);
  await days(2);await custom(b);await days(7);await custom(a);await days(9);
  assert.equal(f.unionDays,29);assert.equal(s.result,null);
  await act('goals');await picture('union-mandate');await act('close');
  await days(1);
  assert.equal(s.result.cause,'republic');assert.equal(s.result.day,50);assert.ok(s.result.victory);
  assert.equal(f.unionDays,30);assert.ok(f.stats.trades&&f.stats.victories&&f.stats.migrations);
  assert.equal(await page.evaluate(()=>__OWB_3D__.ui().modal),'ending');
  await page.locator('#overlay [data-do=review]').waitFor({state:'visible'});
  await picture('05-3d-convoys-combat-endscreen');
  report.dallas={...s.result,...f.stats,hash:stateHash(s),nodes:unity(s).nodes};
  await act('review');await check('review');
  await act('log');await click('[data-tab="council"]');
  assert.equal(await page.locator('.history-entry').count(),3);
  await picture('council-record');await act('older');await check('older decisions');
  assert.equal(await page.locator('.history-entry').count(),2);
  await click('[data-tab="battles"]');await check('battle history in review');
  await act('close');await act('verdict');await act('menu');
  assert.equal(await state(),null);
}
