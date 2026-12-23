// Reproduce the decisions in each field trial with a fresh simulation.
// Camera angles and browser-only effects are verified at capture time.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gameImageCount,gameFontCount} from './terminal/resources.mjs';
import {newGame} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {bandsOf,capital,pathTo} from '../src/sim/world.mjs';
import {planJourney} from '../src/sim/journey.mjs';
import {charterCost} from '../src/sim/markets.mjs';

function patrol(origin='tex_bos'){
  const s=newGame(2077,origin),[first,second]=bandsOf(s),f=s.factions[origin];
  const command=order=>{
    const result=issue(s,order);
    assert.ok(result.ok,order.type+' failed on day '+s.day+' · '+result.reason);
  };
  function finish(band,hearCrusher=false){
    const meetings=[];
    for(let turn=0;turn<=48;turn++){
      if(s.crisis){
        meetings.push(s.crisis.id);
        command({type:'CrisisChoice',choice:hearCrusher&&s.crisis.id==='crusher'?1:0});
      }else if(band.order.type==='Idle'&&!f.research)return meetings;
      else assert.ok(tick(s));
    }
    assert.fail('Unfinished order from '+band.id);
  }
  return {s,f,first,second,command,finish};
}

function council(r){
  const {s,first,second,command}=patrol(),bandId=first.id;
  command({type:'SetLook',bandId,look:'rose'});
  command({type:'Pledge',bandId,request:'arm'});
  command({type:'Equip',bandId,item:'scrapRifles',amount:5});
  for(let n=0;n<2;n++)assert.ok(tick(s));
  assert.equal(stateHash(s),r.before);
  assert.equal(r.before,r.reloaded);
  for(let n=0;n<2;n++)assert.ok(tick(s));
  assert.ok(first.lastPledge.kept);
  assert.deepEqual(r.kept,first.lastPledge);
  command({type:'Pledge',bandId:second.id,request:r.broken.key});
  command({type:'Coerce',bandId:second.id});
  assert.deepEqual(r.broken,second.lastPledge);
  assert.ok(second.isDominated&&second.traumas.includes('Broken Promise'));
}

function journey(r){
  const {s,f,first,second,command,finish}=patrol();
  for(const targetRegionId of ['waco','hood','austin','junction','stockton']){
    command({type:'Move',bandId:first.id,targetRegionId});
    finish(first);
  }
  assert.equal(stateHash(s),r.before);
  const path=pathTo('dallas','stockton',f);
  assert.deepEqual(r.checks.map(c=>c.name),['low','filled']);
  for(const row of r.checks){
    if(row.name==='filled')command({type:'Supply',bandId:second.id});
    const t=planJourney(s,second,path,{type:'Convoy',item:'water',amount:10,leaveCache:true});
    assert.deepEqual(row.pack,[second.pack.rations,second.pack.water,t.pack.rations,t.pack.water].map(n=>n/10));
    assert.ok(row.time.some(line=>line.includes(t.outbound+'d out + '+(t.days-t.outbound)+'d back')));
    assert.equal(!!t.danger.rations,row.name==='low');
    assert.equal(second.order.type,'Idle');
  }
}

function field(r){
  const {s,first,second,command,finish}=patrol(),bandId=first.id;
  const targetRegionId='greenville';
  for(const type of ['Move','Scavenge','Restore']){
    command(type==='Move'?{type,bandId,targetRegionId}:{type,bandId});
    finish(first);
  }
  assert.equal(stateHash(s),r.hash);
  assert.equal(r.hash,r.reloaded);
  assert.equal(s.regions.greenville.field.status,'restored');
  command({type:'Convoy',bandId:second.id,targetRegionId,collect:true});
  const d=r.delivery;
  let loaded,previousStock;
  for(let i=0;i<12&&second.order.type!=='Idle';i++){
    if(s.crisis)command({type:'CrisisChoice',choice:0});
    if(second.order.returning&&!loaded){
      const {scrap,caps}=second.order.cargo;
      loaded={day:s.day,scrap,caps,cache:s.regions.greenville.cache.scrap};
    }
    previousStock=capital(s).stock.scrap;
    assert.ok(tick(s));
  }
  assert.equal(second.order.type,'Idle');
  assert.ok(loaded&&loaded.scrap>0);
  assert.deepEqual(d.loaded,loaded);
  assert.equal(d.lastStock,previousStock);
  assert.deepEqual([s.day,second.regionId,capital(s).stock.scrap],[d.day,d.place,d.stock]);
}

function markets(r){
  const {s,f,first,second,command,finish}=patrol();
  for(const targetRegionId of ['waco','austin']){
    command({type:'Move',bandId:first.id,targetRegionId});
    finish(first,true);
  }
  assert.equal(stateHash(s),r.frames.find(x=>x.name==='trade').hash);
  assert.equal(r.freight.item,'water');assert.equal(r.freight.amount,25);
  command(r.freight);
  command({type:'Research',idea:'convoys'});
  assert.deepEqual(finish(second,true),r.crises);
  assert.equal(stateHash(s),r.frames.find(x=>x.name==='delegation').hash);
  assert.equal(r.fee,charterCost(f,'austin'));
  command({type:'Charter',bandId:first.id});
  assert.equal(f.charters.austin,'austin');
  assert.equal(stateHash(s),r.hash);
}

function photography(r){
  const {s,command,first}=patrol();
  command({type:'SetLook',bandId:first.id,look:'rose'});
  assert.equal(stateHash(s),r.hash);
  assert.equal(r.assets.images.length,gameImageCount);
  assert.ok(r.assets.images.every(i=>i.colors>1&&i.width>0&&i.height>0));
  assert.equal(r.assets.fonts.length,gameFontCount);
  assert.ok(r.assets.fonts.every(f=>f.status==='loaded'));
  assert.deepEqual(r.pictures.map(p=>p.mode),['sunset','moon','noon']);
  assert.ok(r.pictures.every(p=>p.width===1600&&Math.abs(p.height-900)<=1&&p.colors>900));
  assert.equal(new Set(r.pictures.map(p=>p.sha256)).size,3);
}

function portrait(r){
  const {s,first,command}=patrol('eden');
  command({type:'SetLook',bandId:first.id,look:'rose',ink:true});
  assert.equal(stateHash(s),r.hash);
  assert.ok(r.continueUnchanged);
  assert.deepEqual(r.jpg,[958,1280]);
  assert.deepEqual(r.downloads.map(p=>p.type),['jpg','png']);
  assert.ok(r.opaquePixels>0&&r.opaquePixels<958*1280);
}

function display(r){
  assert.equal(r.hash,stateHash(newGame(2077,'tex_bos')));
  const expected=[[1366,768],[390,844],[844,390]].flatMap(([w,h])=>['auto','battery','full'].map(mode=>[w,h,mode]));
  assert.deepEqual(r.checks.map(v=>[v.width,v.height,v.detail]),expected);
  for(const {width,height,detail,before,during,after,shot,coverage,resizes} of r.checks){
    assert.equal(resizes,0);
    assert.equal(shot.width,width);assert.equal(shot.height,height);
    assert.ok(shot.colors>500&&coverage.populated>=24&&coverage.tiles===32);
    assert.ok(before.frames<during.frames&&during.frames<after.frames);
    assert.ok(Math.abs(during.yaw-before.yaw)>.001);
    for(const f of [before,during,after]){
      assert.equal(f.detail,detail);
      assert.deepEqual([f.w,f.h],[before.w,before.h]);
      assert.ok(f.w>0&&f.h>0);
      assert.deepEqual([f.renderWidth,f.renderHeight],[Math.floor(width*f.pixelRatio),Math.floor(height*f.pixelRatio)]);
      if(f!==during||detail==='full')assert.deepEqual([f.w,f.h],[f.renderWidth,f.renderHeight]);
      if(detail==='battery')assert.ok(f.w*f.h<=1048576&&f.samples===0);
      else assert.deepEqual([f.w,f.h],[width,height]);
    }
    if(detail==='battery')assert.ok(during.renderWidth<before.w&&during.renderHeight<before.h);
    if(detail==='full')assert.ok(before.samples>=2&&during.samples>=2&&after.samples>=2);
  }
}

export const fieldTrials={photography,journey,council,field,markets,portrait,display};

export async function checkFieldplay(sha256){
  for(const [name,check] of Object.entries(fieldTrials)){
    const r=JSON.parse(await readFile('artifacts/phases/p7/field/'+name+'.json','utf8'));
    assert.equal(r.sha256,sha256,name);
    assert.deepEqual([...r.errors,...r.warnings,...r.requests],[]);
    check(r);
  }
  console.log('Replayed promises, provisioning, Greenville, the Austin charter, both camera assignments and the nine display trials.');
}
