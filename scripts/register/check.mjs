// Compare the gallery, motion records, website routes and live campaign.
// This check needs neither a browser nor access to the original editor files.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {register} from './data.mjs';
import {tabIcon} from '../tab-icon.mjs';
import {looks,suits} from '../../src/sim/appearances.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {issue} from '../../src/sim/commands.mjs';
import {stateHash} from '../../src/sim/hash.mjs';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const read=async name=>JSON.parse(await readFile(name,'utf8'));
const evidence=name=>read('artifacts/phases/p7/register/'+name+'.json');
const clean=rec=>{
  assert.deepEqual(rec.errors,[]);assert.deepEqual(rec.warnings,[]);
  assert.ok(rec.browser);
};

// Inspect the compressed images independently. The rest of the data must
// exactly match the rules, including the post-move hash for every opening.
export async function compareData(page,game){
  assert(page.includes('<meta name="game-build" content="'+game+'">'));
  const data=JSON.parse(page.split('<script type="application/json" id="register">')[1].split('</script>')[0]);
  const raw=JSON.parse(JSON.stringify(await register()));
  const {records}=await read('artifacts/phases/p7/models/report.json');
  const images=new Set();
  const index=await evidence('roster');
  assert.equal(index.sha256,digest(await readFile('artifacts/frontier/crew-register.jpg')));
  assert.deepEqual(new Set(Object.keys(index.images)),new Set(Object.keys(looks)));
  const closeups=await evidence('portraits');
  assert.equal(closeups.sha256,digest(await readFile('artifacts/frontier/crew-portraits.jpg')));
  assert.equal(closeups.gamePortraits,digest(await readFile('src/ui/art/outfits.webp')));
  assert.deepEqual(new Set(Object.keys(closeups.images)),new Set(Object.keys(looks)));
  for(const item of [...data.entries,data.veterans])for(const [index,band] of item.bands.entries()){
    const {image,cover,equipment}=band;
    const r=records.find(r=>r.id===band.factionId&&r.day===(item.day||1)&&r.position===index);
    assert.equal(equipment,r.role);assert.equal(cover,r.cover);
    assert(image.startsWith('data:image/webp;base64,'));
    const bytes=Buffer.from(image.split(',')[1],'base64');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.equal(digest(bytes),r.webp);
    const key=(item.day===143?'dallas143':r.id)+'-'+index+'.webp';
    assert.ok(bytes.equals(await readFile('artifacts/phases/p7/models/portraits/'+key)),key);
    if(!item.day)images.add(r.webp);
    delete band.image;delete band.cover;delete band.equipment;
  }
  assert.equal(images.size,78);
  for(const f of data.figures){
    assert(Object.hasOwn(raw.figures.find(x=>x.id===f.id),'role'));
    assert(f.still.startsWith('data:image/jpeg;base64,'));
    const bytes=await readFile('artifacts/frontier/studio/'+f.id+'.jpg');
    assert.equal(digest(Buffer.from(f.still.split(',')[1],'base64')),digest(bytes));
    assert.equal(digest(bytes),index.images[f.id]);
    delete f.still;
  }
  assert.deepEqual(data,raw);
  return raw;
}
function artistIndex(data){
  const expected=new Set(),track=(k,id,modes)=>{
    for(const mode of modes)expected.add([k,id,mode].join('/'));
  };
  for(const f of data.figures)track('legends',f.id,['']);
  for(const entry of data.entries){
    track('bands',entry.id,['0','1']);track('convoys',entry.id,['water','ammo','rations']);
  }
  track('bands','dallas143',['0','1']);
  for(const p of data.places){
    const forms=p.station?['intact','restored','stripped']:p.vault?['vault-sealed','vault-refuge','vault-emptied']:
      ['original',...p.home.flatMap(id=>['capital-'+id,'built-'+id])];
    track('places',p.id,forms);
  }
  return expected;
}
export async function checkAssignments(sha256){
  const records=await evidence('assignments');
  assert.equal(records.engine,'chromium');assert.equal(records.sha256,sha256);
  clean(records);assert.deepEqual(records.requests,[]);
  const s=newGame(records.seed,'tex_bos');
  assert.equal(records.baseline,stateHash(s));
  assert.deepEqual(records.changes.map(row=>row.id),[...Object.keys(looks),'']);
  const reloaded=[];
  for(const {id,hash,model,triangles} of records.changes){
    assert(issue(s,{type:'SetLook',bandId:'tex_bos-1',look:id,ink:false}).ok);
    assert.equal(hash,stateHash(s));
    assert(id?model.endsWith('@'+id):!model.includes('@'));assert(triangles>10000);
    if(id==='oracle'||id==='warden'||Object.hasOwn(suits,id))reloaded.push({id,hash});
  }
  assert.equal(stateHash(s),records.baseline);
  assert.deepEqual(records.reloaded,reloaded);
  assert.deepEqual(records.pictures.map(p=>p.id),['oracle','t51','recon','marshal','warden']);
  console.log('Replayed sixteen outfit changes, six reloads including Iris and all four suits, and the return to standard kit.');
}
// The two states are the opening menu and the longest band label in use.
// Restore the layout coverage without including a browser in the download.
export async function checkFittings(sha256){
  let coverage;
  for(const engine of ['chromium','firefox','webkit']){
    const rec=await evidence('fitting-'+engine);
    clean(rec);
    assert.equal(rec.engine,engine);
    assert.equal(rec.sha256,sha256);
    assert.equal(rec.fixtureOnly,false);
    assert.equal(rec.localNavigation,'measure.html');
    assert.deepEqual(rec.requests,[]);assert.deepEqual(rec.failures,[]);
    const sizes=new Set(rec.checks.map(r=>r.size.join('x')));
    assert.equal(rec.checks.length,sizes.size);
    assert(sizes.size>=57);
    for(const required of ['320x568','568x320','390x844','844x390','1366x768','1920x1080']){
      assert(sizes.has(required),engine+' '+required);
    }
    if(coverage)assert.deepEqual(sizes,coverage);
    coverage=sizes;
    for(const {models,longest} of rec.checks){
      assert.equal(models,Object.keys(looks).length);
      assert(longest.trim().length>5);
    }
    assert.equal(rec.measured,2*sizes.size*Object.keys(looks).length);
  }
  console.log('All sixteen models fit at',coverage.size,'sizes in both modes across three browser engines.');
}
export async function checkRegister(sha256){
  await checkAssignments(sha256);
  await checkFittings(sha256);
  const page=await readFile('dist/models.html','utf8');
  const standalone=await readFile('dist/studio.html'),studio=digest(standalone);
  const atlas=await readFile('dist/first-patrols.html');
  for(const body of [page,standalone,atlas,await readFile('dist/owb-texas-3d.html')])assert(body.includes(tabIcon));
  const expected=artistIndex(await compareData(page,sha256));
  const files={'/':sha256,'/models.html':digest(page),'/studio.html':studio,'/first-patrols.html':digest(atlas)};
  const site=await evidence('site');
  assert.deepEqual(site.paths,files,'The tested local files must match the published archive');
  assert.equal(site.access,'public');
  assert.equal(site.website,'https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/');
  assert.ok(Number.isInteger(site.version)&&site.version>=7);
  const engines=['chromium','firefox','webkit'];
  for(const engine of [...engines,'inventory']){
    const r=await evidence(engine),all=engine==='inventory';
    assert.equal(r.engine,all?'chromium':engine);
    assert.equal(r.mode,all?'inventory':'tour');
    assert.equal(r.sha256,files['/models.html']);assert.equal(r.build,sha256);
    clean(r);assert.deepEqual(r.requests,[]);
    const seen=new Set();
    for(const m of r.models){
      const tag=[m.kind,m.id,m.mode].join('/');
      assert(m.programsOK&&!m.warning&&m.gl===0&&m.frames>=1&&m.triangles>100&&m.draws>0,tag);
      assert(expected.has(tag),tag);
      seen.add(tag);
    }
    if(all){
      assert.equal(r.models.length,expected.size);
      assert.deepEqual(seen,expected);
      assert.deepEqual(r.names.map(n=>[n.kind,new Set(n.ids).size]),[['legends',16],['bands',40],['places',126],['convoys',39]]);
    }else{
      assert(r.models.length>=23&&r.layouts.length>=24);
      for(const layout of r.layouts)assert.deepEqual(layout.why,[]);
      const shots=await read('artifacts/frontier/advisor-figures-'+engine+'.json');
      assert.equal(shots.sha256,studio);
      const links=await evidence('links-'+engine);
      clean(links);assert.equal(links.engine,engine);
      assert.deepEqual(links.digests,files);assert.deepEqual(links.blocked,[]);
      for(const path of Object.keys(files))assert(links.visited.includes(path));
      assert.deepEqual(links.shots.map(s=>s.name),['choose-marshal','choose-armor']);
      assert.equal(links.practice,stateHash(newGame(2077,'eden')));assert(links.menuAfterReload);
      const s=newGame(links.seed,'tex_bos');
      assert(issue(s,{type:'SetLook',bandId:'tex_bos-1',look:'t51',ink:false}).ok);
      assert.equal(links.outfit,stateHash(s));assert.equal(links.restored,links.outfit);
      assert.deepEqual(links.patrols,{count:40,preview:'austin',save:links.outfit});
    }
  }
  console.log('Verified all',expected.size,'collection options, 80 band portraits and all four public files across three engines.');
}
