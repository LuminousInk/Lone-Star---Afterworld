// Bind the player-facing controls to the same single-file release as the
// campaign replay. No browser, test dependencies or network required.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {newGame} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';

function clean(r){
  for(const key of ['errors','warnings','requests'])assert.deepEqual(r[key],[],key);
}
export async function checkInterface(sha256){
  async function evidence(name){
    const r=JSON.parse(await readFile('artifacts/phases/p7/'+name+'.json','utf8'));
    assert.equal(r.sha256,sha256,name);
    if(name!=='first-move')clean(r);
    if(name!=='small-screens')assert.ok(r.pass,name);
    return r;
  }
  const quiet=await evidence('quiet');
  assert.ok(quiet.keyboard&&quiet.cover<=6&&quiet.map.controls<=13);
  assert.ok(quiet.map.points>0&&quiet.shields>0&&quiet.map.notes===0);
  assert.equal(quiet.initial,stateHash(newGame(2077,'tex_bos')));
  assert.equal(quiet.final,quiet.initial);
  assert.deepEqual(quiet.forecast,['-0.7','+0.4','+2.1','+1.2']);
  const wide=JSON.parse(await readFile('artifacts/phases/p7/layout.json','utf8'));
  clean(wide);assert.equal(wide.sha256,sha256);
  assert.deepEqual(wide.viewport,[1366,768]);assert.deepEqual(wide.failures,[]);
  assert.ok(wide.screens>=780);
  const plans=await evidence('first-move');
  assert.deepEqual(plans.routes.map(r=>r.player),['tex_bos','eden']);
  for(const r of plans.routes){
    const s=newGame(2077,r.player),b=bandsOf(s)[0];
    clean(r);assert.ok(r.pass);assert.equal(r.initial,stateHash(s));
    assert.deepEqual(r.plan.route,[b.regionId,r.targetRegionId]);
    if(r.touch)assert.ok(r.blocked&&r.plan.bottom<r.plan.drawer);
    assert.ok(issue(s,{type:'Move',targetRegionId:r.targetRegionId,bandId:b.id}).ok);
    assert.equal(r.ordered,stateHash(s));
    while(s.day<r.day)assert.ok(tick(s));
    assert.equal(b.regionId,r.targetRegionId);assert.equal(stateHash(s),r.final);
  }
  const phone=JSON.parse(await readFile('artifacts/phases/p7/phone.json','utf8'));
  clean(phone);
  assert.equal(phone.sha256,sha256);
  assert.deepEqual([phone.width,phone.height,phone.rate],[390,844,20]);
  const route=plans.routes.find(r=>r.player==='eden');
  assert.deepEqual(phone.taps.map(t=>t.id),['nations','Eden','select:eden','begin','scout:brady','Explore','day','day','tools','photo','focusBand','shutter']);
  assert.ok(phone.taps.every(t=>t.x>=0&&t.y>=0&&t.x<phone.width&&t.y<phone.height));
  const staging=newGame(2077,'eden'),bandId=bandsOf(staging)[0].id;
  assert.ok(issue(staging,{type:'Move',targetRegionId:route.targetRegionId,bandId}).ok);
  assert.ok(tick(staging));
  assert.deepEqual(phone.stops.map(r=>r.hash),[route.initial,route.initial,route.ordered,stateHash(staging),route.final,route.final]);
  assert.ok(phone.stops.every(r=>r.gl===0&&r.programs&&r.webgl2));
  assert.ok(phone.stops.at(-1).view.distance<.65);
  assert.match(phone.movie,/^[0-9a-f]{64}$/);
  const vote=await evidence('vote'),s=newGame(2077,'tex_bos');
  assert.equal(vote.entry,stateHash(s));
  const before=bandsOf(s).map(b=>({...b.needs}));
  assert.ok(issue(s,{type:'Law',slot:1,choice:1}).ok);
  assert.equal(vote.enacted,stateHash(s));
  assert.deepEqual(vote.voters,bandsOf(s).map(({id,needs},i)=>({
    id,values:['trust','standing'].map(k=>needs[k]-before[i][k])
  })));
  for(const amount of [5,-5]){
    assert.ok(issue(s,{type:'Equip',bandId:bandsOf(s)[0].id,item:'scrapRifles',amount}).ok);
    assert.equal(stateHash(s),amount>0?vote.equipped:vote.returned);
  }
  assert.equal(vote.returned,vote.enacted);

  const preview=await evidence('rig-preview');
  assert.equal(preview.start,preview.end);
  for(const k of ['watch','march','grip']){
    const p=preview.poses[k];
    assert.ok(p.visible&&p.webgl2&&p.programsOK&&p.glError===0);
    assert.ok(!p.motion.running&&p.motion.skins===2&&p.motion.bones>=16);
    assert.equal(p.motion.walking,k!=='watch');
  }
  const bands=await evidence('bands');
  assert.deepEqual(bands.gl,[0,0,true,true]);
  assert.notEqual(bands.initial,bands.final);
  assert.equal(bands.effects.length,3);
  assert.ok(Math.abs(bands.scroll.before-bands.scroll.after)<2);
  assert.deepEqual(bands.phones.map(p=>p.width).sort(),[320,390]);
  for(const p of bands.phones){
    assert.equal(p.overflow,0);assert.ok(p.available>=p.text);
    assert.equal(p.choices.length,3);assert.ok(p.choices.every(y=>y>0&&y<p.height));
  }
  const touch=await evidence('touch'),small=await evidence('small-screens');
  assert.equal(touch.destination,route.targetRegionId);
  assert.equal(touch.saved,route.final);
  assert.equal(touch.saved,touch.reloaded);
  assert.ok(touch.pinch.distance<touch.initial.camera.distance*.72);
  assert.ok(touch.pinch.yaw>.22&&touch.pinch.pitch<touch.initial.camera.pitch);
  assert.ok(touch.overview.distance>36);
  assert.deepEqual(touch.photos.map(s=>s.id),[
    'cover','eden','junction','manage','region-info','bands','garden','pinch','texas',
    'orders','landscape','landscape-orders','camera'
  ]);
  for(const [i,p] of touch.photos.entries()){
    assert.deepEqual([p.width,p.height],i<10?[390,844]:[844,390]);
    assert.deepEqual(p.bad,[]);
  }
  assert.ok(touch.final.webgl2&&touch.final.programsOK&&touch.final.glError===0);
  assert.ok(small.fixtures>=780);
  for(const dims of ['320x568','390x844','568x320','844x390','768x1024','1024x768']){
    assert.equal(small.viewports[dims].count,small.fixtures);
    assert.deepEqual(small.viewports[dims].failures,[]);
  }
  console.log('Replayed first surveys, law preview and equipment transfers. Verified the rig and band controls, touch reload and',small.checked,'responsive layouts.');
}
