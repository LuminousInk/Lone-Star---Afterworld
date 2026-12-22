// A read-only summary check for the additional evidence that accompanies P7.
// The primary offline tests capture the images. These checks also work from
// the source archive, without Chrome, a 3D context or installed dependencies.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {newGame} from '../src/sim/state.mjs';
import {playBot} from '../src/sim/ai.mjs';
import {tick} from '../src/sim/tick.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {REGION_IDS} from '../src/sim/canon_texas.mjs';
import {equipmentStyle} from '../src/render/figures/kit.mjs';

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
    'src/ui/art':'bands.webp dispatches.webp flock.webp outfits.webp texas.webp wear.png',
    'vendor/fonts':'anton-400.woff2 barlow-condensed-600.woff2 barlow-condensed-700.woff2 barlow-semi-condensed-500.woff2 ibm-plex-mono-500.woff2',
    'vendor/terrain':[
      'chaparral drainage dust golden-ibl golden high-sun-ibl high-sun ironstone landforms meadow',
      'moon-ibl moon pebbles-normal pebbles pitting playa roadbed rust swell texas'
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
  files.push(['vendor/survivor-heads.bin','']);
  const payload=html.toString('utf8');
  for(const [file,prefix] of files){
    const body=await readFile(file);
    assert.ok(body.length>0&&payload.includes(prefix+body.toString('base64')),'Missing or altered '+file);
  }
  console.log('Matched',images,'images,',files.length-1-images,'fonts and 3D head geometry inside the HTML.');
}

export async function checkArt(report,origins,eden){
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
    ...Object.keys(origins.pictures).map(n=>'origins/'+n),
    ...Object.keys(eden.pictures).map(n=>'origins/'+n),
    ...engine.frames.filter(f=>f.pixels).map(f=>'engine/'+f.name)
  ];
  for(const path of pictures){
    const png=await readFile(dir+path+'.png');
    assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1366,768]);
  }
  const flight=await summary('flight');
  assert.equal(flight.sha256,report.sha256);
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
  for(const file of files){
    const rows=data.trials.filter(t=>t.file===file);
    assert.equal(new Set(rows.map(t=>t.imported)).size,1);
    assert.deepEqual(rows.map(t=>t.branch),rows.length===1?[null]:[0,1]);
    assert.equal(new Set(rows.map(t=>t.after)).size,rows.length);
  }
  assert.equal(data.trials[0].offers,report.reload.before);
  assert.equal(data.trials.find(r=>r.file.startsWith('06-')).after,eden.stages.at(-1).hash);
  assert.equal(data.trials.find(r=>r.file.startsWith('07-')).imported,report.checkpoints[0].hash);
  assert.equal(data.trials.find(r=>r.file.startsWith('08-')).imported,report.checkpoints[1].hash);
  console.log('Confirmed 8 examples, including both outcomes of 5 councils.');
}
