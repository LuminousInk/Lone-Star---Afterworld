import {parts,portraits} from './terminal/resources.mjs';
// A read-only summary check for the additional evidence that accompanies P7.
// The primary offline tests capture the images. These checks also work from
// the source archive, without Chrome, a 3D context or installed dependencies.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {newGame,serialize} from '../src/sim/state.mjs';
import {MOMENTS,playMoment} from '../src/sim/moments.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {REGIONS,REGION_IDS,FACTIONS} from '../src/sim/canon_texas.mjs';
import {equipmentStyle} from '../src/render/figures/kit.mjs';
import {looks,suits,guests} from '../src/sim/appearances.mjs';

const dir='artifacts/phases/p7/';
async function summary(name){
  const data=JSON.parse(await readFile(dir+name+'.json','utf8'));
  for(const key of ['errors','warnings','requests'])assert.deepEqual(data[key],[],name+'/'+key);
  return data;
}

// Verify the release bytes themselves. This catches a missing sheet or
// font even when a particular campaign never opens that part of the UI.
export async function checkEmbedded(html){
  const types={webp:'image/webp',png:'image/png',woff2:'font/woff2'};
  const expected={
    'src/ui/art/cast':portraits.map(id=>id+'.webp').join(' '),
    'src/ui/art/terminal':parts.map(p=>p+'.webp').join(' '),
    'src/ui/art':'bands.webp dispatches.webp flock.webp outfits.webp texas.webp wear.png',
    'vendor/fonts':'anton-400.woff2 barlow-condensed-600.woff2 barlow-condensed-700.woff2 barlow-semi-condensed-500.woff2 ibm-plex-mono-500.woff2 tomorrow-700.woff2',
    'vendor/terrain':[
      'chaparral drainage dust golden-ibl golden high-sun-ibl high-sun ironstone landforms meadow',
      'moon-ibl moon pebbles-normal pebbles pitting playa roadbed rust silt swell texas'
    ].join(' ').split(' ').map(key=>key+'.webp').join(' ')
  };
  const files=[];
  for(const [dir,list] of Object.entries(expected)){
    const names=(await readdir(dir)).filter(name=>types[name.split('.').at(-1)]);
    assert.deepEqual(names.sort(),list.split(' ').sort(),'Embedded asset manifest changed in '+dir);
    for(const name of names){
      const mime=types[name.split('.').at(-1)];
      files.push([dir+'/'+name,'data:'+mime+';base64,']);
    }
  }
  const images=files.filter(([,type])=>type.startsWith('data:image/')).length;
  const fonts=files.length-images;
  for(const name of ['relief','survivor-heads','survivor-shadows'])files.push(['vendor/'+name+'.bin','']);
  const payload=html.toString('utf8');
  for(const [file,prefix] of files){
    const body=await readFile(file);
    assert.ok(body.length>0&&payload.includes(prefix+body.toString('base64')),'Missing or altered '+file);
  }
  console.log('Matched',images,'images,',fonts,'fonts, terrain relief, 3D head geometry and shadow data inside the HTML.');
}

// The source archive contains validation records, without the editor files.
// With an export directory, also inspect the rebuilt GLBs themselves.
const rigPacks={'power-armor':'armor-glb',gunslingers:'trail-glb','four-travelers':'destinations-glb'};
const extras=async()=>Promise.all(Object.entries(rigPacks).map(async([id,subdir])=>{
  const pack=JSON.parse(await readFile('artifacts/frontier/'+id+'.json','utf8'));
  assert.equal(pack.pack,id);
  assert.match(pack.archive.sha256,/^[0-9a-f]{64}$/);
  return {subdir,records:pack.records};
}));
export async function checkRigRecords(root){
  const read=async name=>JSON.parse(await readFile('artifacts/frontier/'+name+'.json','utf8'));
  const crew=await read('crew-exports'),bands=await read('nation-exports'),ink=await read('rose-ink');
  const proof=await read('model-packs');
  assert.equal(crew.models.length,5);
  assert.equal(bands.models.length,78);
  assert.equal(bands.nations,39);
  assert.equal(bands.errors+bands.warnings+ink.counts.errors+ink.counts.warnings,0);
  const hashes=[],more=await extras(),seen=new Set();
  for(const {records} of more)for(const r of records){
    const id=r.model.file.replace(/\.glb$/,'');
    assert(!seen.has(id));seen.add(id);
    assert.equal(r.model.name,looks[id]);
    assert.equal(r.gltf.errors+r.gltf.warnings,0);
    assert(r.restored_error_m<1e-5);
    assert.equal(r.model.joints,r.poses.inspection.joints);
    assert.equal(createHash('sha256').update(await readFile('artifacts/frontier/studio/'+id+'.jpg')).digest('hex'),r.preview);
    for(const clip of ['Watch','March']){
      const a=r.animation[clip];
      assert(a.change>.05&&a.seam<1e-4&&a.high>1&&a.low>=-.001);
      for(const level of ['map','inspection']){
        const pose=r.poses[level].clips[clip];
        assert(pose.loop&&pose.tested>=13);
      }
    }
  }
  assert.deepEqual(seen,new Set(Object.keys({...suits,...guests})));
  const jobs=[['glb',crew.models],['band-glbs',bands.models],['ink-glb',[ink.figure]],
    ...more.map(({subdir,records})=>[subdir,records.map(r=>r.model)])];
  for(const [subdir,records] of jobs){
    for(const info of records){
      assert.match(info.sha256,/^[a-f0-9]{64}$/);
      assert.ok(info.joints>=12);
      if(info.counts)assert.equal(info.counts.errors+info.counts.warnings,0);
      hashes.push(info.sha256);
      if(!root)continue;
      const data=await readFile(join(root,subdir,info.file));
      assert.equal(createHash('sha256').update(data).digest('hex'),info.sha256,info.file);
      assert.equal(data.toString('ascii',0,4),'glTF');
      assert.equal(data.readUInt32LE(4),2);
      assert.equal(data.readUInt32LE(8),data.length);
      const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
      const joints=gltf.skins[0].joints;
      assert.equal(gltf.skins.length,1);
      assert.equal(new Set(joints).size,info.joints);
      assert.ok(gltf.nodes.filter(v=>v.mesh!=null).every(v=>v.skin===0));
      assert.deepEqual(gltf.animations.map(a=>a.name),['Watch','March']);
      const expected=new Set(joints.flatMap(j=>[j+'-rotation',j+'-translation']));
      for(const clip of gltf.animations){
        assert.equal(clip.channels.length,expected.size);
        assert.deepEqual(new Set(clip.channels.map(({target:t})=>t.node+'-'+t.path)),expected);
      }
    }
  }
  assert.equal(hashes.length,proof.rigs+seen.size);
  assert.equal(new Set(hashes).size,hashes.length);
  assert.equal(proof.clips,proof.rigs*2);
  assert.equal(createHash('sha256').update(hashes.slice(0,proof.rigs).sort().join('')).digest('hex'),proof.glb_sha256);
  assert.equal(proof.match,true);
  console.log('Checked',hashes.length,root?'editor files and their animation channels.':'rig records against the combined editor export digest.');
}

// The separate viewer has its own digest. The gallery in the playable file
// has a different shell but uses the same inspection meshes and rig poses.
export async function checkViewer(){
  const {models}=JSON.parse(await readFile('artifacts/frontier/crew-poses.json','utf8'));
  const files=new Set();
  // These include all earlier portrait and motion shots plus the armor
  // collection, new travelers and two more narrow-screen inspections.
  const shotNames=['art','metal','march','scout','mohawk','halo','oracle','rose',
    ...Object.keys(suits),...Object.keys(guests),'portrait','compact','landscape',
    'landscape-commander','portrait-mystic','portrait-ranger','portrait-duelist'];
  for(const {records} of await extras())for(const r of records)models[r.model.file.slice(0,-4)]=r.poses;
  assert.deepEqual(new Set(Object.keys(models)),new Set(Object.keys(looks)));
  for(const engine of ['chromium','firefox','webkit']){
    const r=JSON.parse(await readFile('artifacts/frontier/advisor-figures-'+engine+'.json','utf8'));
    assert(r.fileOnly&&r.browser&&r.engine===engine);
    assert.match(r.sha256,/^[a-f0-9]{64}$/);files.add(r.sha256);
    assert.deepEqual([...r.errors,...r.warnings,...r.requests],[]);
    assert.deepEqual(r.records.map(shot=>shot.name),shotNames);
    assert.deepEqual(new Set(r.records.map(x=>x.id)),new Set(Object.keys(looks)));
    for(const shot of r.records){
      const size=shot.name.startsWith('portrait')?[390,844]:
        shot.name.startsWith('landscape')?[844,390]:shot.name==='compact'?[320,568]:[1366,768];
      assert.deepEqual([shot.width,shot.height],size);
      assert.equal(shot.joints,models[shot.id].inspection.joints);
      assert.equal(shot.triangles,models[shot.id].inspection.triangles);
      assert.ok(shot.draws>0&&shot.colors>500);
      assert.deepEqual(shot.overflow,[]);
      assert.match(shot.sha256,/^[0-9a-f]{64}$/);
    }
  }
  assert.equal(files.size,1);
  console.log('Verified the 16 studio meshes in 78 offline captures.');
}

// Reconstruct the day and exact campaign position at each camera cut.
// A scene log and a playable video can otherwise hide an incorrect order.
export function replayFlight(flight,eden){
  const s=newGame(2077,'tex_bos'),bandId='tex_bos-1',targetRegionId='waco';
  const scenes=[],actions=[];
  const take=(frame,name)=>scenes.push({frame,name,hash:stateHash(s),day:s.day});
  const step=(frame,command=null)=>{
    assert.ok(command?issue(s,command).ok:tick(s));
    actions.push({frame,day:s.day,command,hash:stateHash(s)});
  };
  take(0,'Texas');take(46,'Dallas');take(89,'Iron Spur');
  step(137,{type:'SetLook',bandId,look:'rose',ink:true});
  take(137,'Rose Assaultron');
  step(209,{type:'SetLook',bandId,look:''});
  step(209,{type:'Move',bandId,targetRegionId});
  take(209,'The road south');
  step(220);step(239);take(239,'Waco Railhead');
  step(273,{type:'Convoy',bandId:'tex_bos-2',targetRegionId,item:'water',amount:10,leaveCache:true});
  take(317,'Water convoy');
  step(317);step(343);step(368);take(368,'Delivery');
  const {day,hash}=eden.stages.at(-1);
  scenes.push({frame:394,name:'Junction restored',day,hash},{frame:446,name:'Vault Watch',day,hash});
  assert.deepEqual(flight.actions,actions);
  assert.deepEqual(flight.scenes.map(({name,frame,day,hash})=>({name,frame,day,hash})),scenes);
  assert.match(flight.movieSha256,/^[a-f0-9]{64}$/);
}

export async function checkMotion(){
  const settlements=await summary('settlements');
  assert.deepEqual(settlements.origins,FACTIONS);
  assert.equal(settlements.camps,REGION_IDS.length*2);
  assert.ok(settlements.campSpacing>.194&&settlements.maxGrade<.003);
  assert.equal(settlements.near,372);assert.equal(settlements.distant,372);
  const fields=REGION_IDS.filter(id=>REGIONS[id].site);
  assert.equal(fields.length,84);
  assert.deepEqual(settlements.workers.map(w=>w.id),fields);
  assert.deepEqual(settlements.moving,[...new Set(fields.map(id=>REGIONS[id].site))].sort());
  for(const w of settlements.workers){
    assert.equal(w.site,REGIONS[w.id].site);
    assert.ok(w.distance>1e-6&&w.rotation>1e-4);
  }
  const m=await summary('motion');
  assert.ok(m.pass&&m.final.programsOK&&m.final.webgl2&&m.final.glError===0);
  assert.deepEqual(m.frames.map(s=>s.name),['idle','orbit','return','approach','close']);
  for(const s of m.frames)for(const frame of s.frames){
    assert.deepEqual([frame.width,frame.height],[1366,768]);
    assert.ok(frame.renderWidth>0&&frame.renderHeight>0&&frame.triangles>10000);
  }
  assert.ok(m.frames[1].frames.some(f=>f.renderWidth<1366&&f.renderHeight<768));
  assert.ok(Math.abs(Math.sin(m.frames[2].frames.at(-1).yaw/2))<.02);
  assert.ok(m.frames.at(-1).frames.every(f=>f.renderWidth===1366&&f.renderHeight===768));
  assert.ok(m.final.camera.distance<.14);
  console.log('Verified the orbit and ground camera, 252 camp sites and 84 moving workers.');
}

export async function checkArt(report,origins,eden){
  await checkMotion();
  await checkRigRecords();
  await checkViewer();
  const wardrobe=JSON.parse(await readFile('artifacts/frontier/crew-campaign.json','utf8'));
  assert.equal(wardrobe.sha256,report.sha256);
  const start=newGame(2077,'tex_bos');
  assert.equal(wardrobe.hashes.before,stateHash(start));
  for(const [look,ink,key] of [['rose',true,'selected'],['rose',false,'metal'],['rose',true,'selected'],['',false,'before']]){
    assert.ok(issue(start,{type:'SetLook',bandId:'tex_bos-1',look,ink}).ok);
    assert.equal(stateHash(start),wardrobe.hashes[key]);
  }
  assert.deepEqual([...wardrobe.errors,...wardrobe.warnings,...wardrobe.requests],[]);
  assert.ok(wardrobe.hashes.reloadMatches&&wardrobe.hashes.reassignedMatches&&wardrobe.hashes.removedMatches);
  assert.ok(wardrobe.scene.models.details.some(b=>b.id==='tex_bos-1'&&b.look==='rose'&&b.ink&&b.fine&&b.escorts===2));
  assert.ok(wardrobe.angle-wardrobe.scene.camera.yaw>.7);
  assert.ok(wardrobe.shots.length===7&&wardrobe.shots.every(p=>p.colors>500&&!p.overflow.length));
  const portrait=await summary('models/report');
  assert.equal(portrait.records.length,80);
  assert.equal(new Set(portrait.records.slice(0,78).map(r=>r.digest)).size,78);
  assert.equal(new Set(portrait.records.map(r=>r.cover).filter(Boolean)).size,11);
  assert.equal(portrait.sheets.length,4);
  const late=newGame(2082,'tex_bos');
  while(late.day<143){playBot(late);assert.ok(tick(late))}
  assert.equal(stateHash(late),portrait.late);
  for(const [i,id] of [...origins.titles,'tex_bos'].entries()){
    const s=i===39?late:newGame(portrait.seed,id);
    for(const [j,b] of bandsOf(s).entries()){
      const row=portrait.records[2*i+j],style=equipmentStyle(b);
      assert.equal(row.variant,style.key,b.name);assert.equal(row.band,b.name);
      assert.ok(row.programsOK&&row.triangles>15000&&row.glError===0);
      assert.equal(row.ribbons,b.customs.length);assert.equal(row.emblem,!style.bird);
    }
  }
  for(const [i,entry] of portrait.sheets.entries()){
    assert.equal(entry.name,'roster-'+(i+1)+'.jpg');
    const sheet=await readFile(dir+'models/'+entry.name);
    assert.equal(createHash('sha256').update(sheet).digest('hex'),entry.sha256);
  }
  const engine=await summary('engine/report');
  assert.equal(engine.transport,'file:');assert.equal(engine.anchors,REGION_IDS.length);assert.equal(REGION_IDS.length,126);
  assert.deepEqual(engine.vision,[0,1]);
  for(const recording of engine.frames){
    assert.ok(recording.programsOK&&recording.webgl2&&recording.glError===0);
    if(['water-tanker','supply-return'].includes(recording.name)){
      const truck=recording.models.vehicles[0];
      assert.equal(truck.axles,3);assert.ok(truck.clearance<.00004&&truck.laneOffset<.001);
      assert.equal(truck.load,recording.name==='water-tanker'?'water':'supplies');
    }
  }
  const views=await summary('layout');
  assert.equal(views.screens,views.fixtures.length);assert.deepEqual(views.failures,[]);
  assert.ok(views.screens>=705&&views.minimumContrast>=4.5);
  const pictures=[
    ...Object.entries(origins.pictures).map(([name,rec])=>['origins/'+name,rec]),
    ...Object.entries(eden.pictures).map(([name,rec])=>['origins/'+name,rec]),
    ...engine.frames.filter(f=>f.pixels).map(f=>['engine/'+f.name,f.pixels])
  ];
  assert.equal(Object.keys(origins.pictures).length,9);
  assert.equal(Object.keys(eden.pictures).length,3);
  assert.equal(pictures.length,17);
  assert.equal(new Set(pictures.map(([path])=>path)).size,pictures.length);
  for(const [path,record] of pictures){
    const png=await readFile(dir+path+'.png');
    assert.equal(createHash('sha256').update(png).digest('hex'),record.sha256,path);
    assert.ok(record.colors>500);
    assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1366,768]);
  }
  const flight=await summary('flight');
  assert.equal(flight.sha256,report.sha256);
  replayFlight(flight,eden);
  assert.equal(flight.frames,491);
  assert.equal(flight.scenes.length,10);
  assert.ok(flight.scenes.every(s=>s.stats.detail==='full'&&s.stats.pixelRatio===1));
  const rose=flight.scenes.find(s=>s.name==='Rose Assaultron');
  assert.ok(rose.stats.models.details.some(m=>m.look==='rose'&&m.ink&&m.fine));
  assert.equal(flight.scenes.at(-1).hash,eden.stages.at(-1).hash);
  assert.ok(flight.scenes.every(s=>s.stats.programsOK&&s.stats.webgl2&&s.stats.glError===0));
  console.log('Confirmed 80 uniform records, 4 roster sheets,',pictures.length,'supplemental PNGs and',flight.scenes.length,'recorded 3D scenes.');
}

export async function checkExamples(report,eden){
  const data=await summary('examples');
  assert.equal(data.sha256,report.sha256);
  assert.equal(data.trials.length,13);
  const files=new Set(data.trials.map(t=>t.file));
  assert.equal(files.size,8);
  const pack=JSON.parse(await readFile(dir+'sample-pack.json','utf8'));
  const archive=await readFile('artifacts/frontier/texas-saves.zip');
  const hash=value=>createHash('sha256').update(value).digest('hex');
  assert.equal(pack.game,report.sha256);
  assert.equal(pack.bytes,archive.length);
  assert.equal(pack.sha256,hash(archive));
  assert.equal(pack.guide,hash(await readFile('docs/START-HERE.txt')));
  assert.deepEqual(pack.saves.map(r=>r.file),[...files]);
  for(const [i,row] of pack.saves.entries()){
    const s=playMoment(MOMENTS[i].id);
    assert.equal(hash(serialize(s)),row.sha256,row.file);
    assert.equal(stateHash(s),row.hash);
    assert.equal(row.hash,data.trials.find(t=>t.file===row.file).imported);
    assert.deepEqual([row.origin,row.seed,row.day,row.council],
      [s.player,s.seed,s.day,s.crisis?.title||null]);
  }
  for(const file of files){
    const rows=data.trials.filter(t=>t.file===file);
    assert.equal(new Set(rows.map(t=>t.imported)).size,1);
    assert.deepEqual(rows.map(t=>t.branch),rows.length===1?[null]:[0,1]);
    assert.equal(new Set(rows.map(t=>t.after)).size,rows.length);
  }
  assert.equal(data.trials[0].offers,report.reload.before);
  const guide=JSON.parse(await readFile(dir+'decisions.json','utf8'));
  assert.equal(guide.sha256,report.sha256);
  assert.deepEqual(data.trials[0].cache,guide.moments.find(r=>r.id==='waco').result.cache);
  assert.equal(data.trials.find(r=>r.file.startsWith('06-')).after,eden.stages.at(-1).hash);
  assert.equal(data.trials.find(r=>r.file.startsWith('07-')).imported,report.checkpoints[0].hash);
  assert.equal(data.trials.find(r=>r.file.startsWith('08-')).imported,report.checkpoints[1].hash);
  for(const [prefix,importDay,button] of [['07-',143,'Renounce tribute'],['08-',96,'Stop paying Rusk']]){
    const agreement=data.trials.find(r=>r.file.startsWith(prefix)&&r.branch===1);
    assert.equal(agreement.due,importDay+30);
    assert.equal(agreement.resist,button);
  }
  console.log('Confirmed 8 examples, including both outcomes of 5 councils and both payment agreements.');
}
