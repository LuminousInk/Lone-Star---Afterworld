import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {FACTIONS,ORIGINS} from '../src/sim/canon_texas.mjs';
import {looks} from '../src/sim/appearances.mjs';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {lineup,rear,direction,sittings} from '../scripts/opening/lineup.mjs';
import {portraits} from '../scripts/terminal/resources.mjs';

const bundle=await build({stdin:{contents:`
   export * from './src/ui/catalog.mjs';
   export * from './src/ui/title.mjs';
   export {esc} from './src/ui/common.mjs';
   export {standards} from './src/render/standards.mjs';
`,resolveDir:process.cwd()},write:false,platform:'node',bundle:true,format:'esm',loader:{'.svg':'text'}});
const {company,esc,standards,PAGE,frontTwo,catalog,browseNations,nationPage,stepNation,tuneTo,muster,titleScreen,resizeIndex,capacity}=
  await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const station=(id='tex_bos')=>{
  const u={origin:id,seed:2077};tuneTo(u,id);return u;
};
test('The 39 detents identify two different campaign rigs and one original standard apiece',()=>{
  assert.deepEqual(Object.keys(standards),FACTIONS);
  assert.deepEqual(Object.keys(lineup),FACTIONS);
  assert.equal(Object.keys(direction).length,78);
  assert.deepEqual(Object.keys(sittings).sort(),Object.keys(looks).sort());
  assert.equal(portraits.length,96);
  assert.equal(new Set(portraits).size,portraits.length);
  for(const [i,id] of FACTIONS.entries()){
    const u=station(id),o=ORIGINS[id];
    assert.deepEqual(company(id),['far-'+id,id]);
    assert.equal(frontTwo.has(id),lineup[id][0]===2);
    assert.equal(rear[id][0]+lineup[id][0],3);
    assert.equal(nationPage(u).id,id);
    const view=catalog(null,u);
    for(const sheet of [view,titleScreen(u)]){
      for(const actor of company(id))assert.ok(sheet.includes('data-portrait="'+actor+'"'));
    }
    assert.ok(view.includes('aria-valuenow="'+(i+1)+'"'));
    assert.ok(view.includes('data-ensign="'+id+'"'));
    assert.ok(view.includes('data-do="select:'+id+'"'));
    assert.ok(view.includes('aria-label="Choose '+esc(o.name)+'"'));
    assert.equal(view.match(/data-preview=/g),null);
  }
});

test('Browse and cancel restore the exact dial position, including after an empty search',()=>{
  for(const id of FACTIONS){
    const u=station(id);
    browseNations(u);
    assert.equal(u.browse,true);
    assert.equal(u.returnStation,id);
    assert.ok(catalog(null,u).includes('data-preview="'+id+'"'));
    u.query='zz unmapped';
    assert.equal(nationPage(u).matches.length,0);
    assert.match(catalog(null,u),/No matches/);
    assert.equal(stepNation(u,'ArrowDown',2),'');
    browseNations(u);
    assert.equal(u.browse,false);
    assert.equal(nationPage(u).id,id);
    assert.deepEqual(nationPage(u).matches,FACTIONS);
    assert.equal(u.origin,id);
  }
});

test('The roster supports accents, tags and page traversal in one and two columns',()=>{
  const u=station();browseNations(u);
  assert.equal(stepNation(u,'ArrowDown',2),'alamo');
  assert.equal(stepNation(u,'ArrowUp',1),'lon_star');
  assert.equal(stepNation(u,'PageDown',1),FACTIONS[1+PAGE]);
  assert.equal(stepNation(u,'End',2),FACTIONS.at(-1));
  assert.equal(stepNation(u,'ArrowRight',2),FACTIONS.at(-1));
  assert.equal(stepNation(u,'Home',2),'tex_bos');
  for(const [q,id] of [['torni','alamo'],['eden','eden'],['Hand Gang','hand'],['UOA','austin'],['Crusher','crusher']]){
    u.query=q;
    assert.ok(nationPage(u).matches.includes(id),q);
  }
  tuneTo(u,'eden');
  assert.equal(nationPage(u).matches.length,39);
  assert.equal(u.origin,'tex_bos');
  assert.equal(u.preview,'eden');
});

test('An optional outfit follows the first band even when it stands behind the second',()=>{
  for(const id of FACTIONS){
    const u=station(id),ref=newGame(2077,id),hash=stateHash(ref);
    const expected=bandsOf(ref).map(b=>b.id);
    for(const look of Object.keys(looks)){
      u.outfit={look,ink:true};
      const pair=company(id,u.outfit);
      const first=frontTwo.has(id)?0:1;
      assert.equal(pair[first],'look-'+look);
      assert.equal(pair[1-first],company(id)[1-first]);
      for(const image of pair)assert.ok(portraits.includes(image));
    }
    const pair=muster(u);
    assert.deepEqual(pair.map(b=>b.id),expected);
    assert.equal(pair[0].look,u.outfit.look);
    assert.equal(pair[0].ink,true);
    assert.deepEqual(pair[1],bandsOf(ref)[1]);
    assert.equal(stateHash(ref),hash);
    for(const recruit of [0,1]){
      const sheet=catalog(null,{...u,recruit,muster:true});
      for(const b of pair)assert.ok(sheet.includes(esc(b.name)));
      assert.ok(sheet.includes(esc(pair[recruit].prominentLeader.name)));
      assert.ok(sheet.includes('data-do="turn:whole"'));
    }
  }
});
test('Every station survives a rotation or resize while its name is selected',()=>{
  for(const id of FACTIONS){
    const u=station(id);browseNations(u);
    for(const [w,h] of [[390,844],[844,390],[320,568],[540,320],[800,800],[1366,768]]){
      resizeIndex(u,w,h);
      const {id:selected,rows}=nationPage(u);
      assert.equal(selected,id);
      assert.ok(rows.includes(id));
      assert.ok(rows.length<=capacity(w,h));
    }
    const u2=station();browseNations(u2);resizeIndex(u2,390,844);
    assert.equal(stepNation(u2,'PageDown',1),FACTIONS[u2.slots]);
    tuneTo(u2,id);assert.equal(nationPage(u2).id,id);
  }
});
