// From a clean checkout only Node and the game data are needed.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {routes} from './scouting.mjs';
import {tabIcon} from '../tab-icon.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
export async function checkAtlas(game,proof='artifacts/phases/p7/opening/'){
  const html=await readFile('dist/first-patrols.html','utf8');
  assert.ok(html.includes(tabIcon)&&html.includes(game.slice(0,12)));
  const cards=html.split('<article id="').slice(1);
  const match=await routes();
  const source=hash(JSON.stringify(match,null,2)+'\n');
  const external='https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/#nations-';
  assert.equal(cards.length,39);
  for(const [i,r] of match.entries()){
    const panel=cards[i].split('</article>')[0];
    assert.ok(panel.startsWith(r.id+'" '));
    assert.ok(panel.includes('href="'+r.file+'"'));
    assert.ok(panel.includes('href="'+external+r.id+'"'));
    assert.ok(panel.includes('Day '+r.out.arrived+'</i>'));
    assert.equal((panel.match(/<img /g)||[]).length,2);
    assert.equal((panel.match(/<summary>/g)||[]).length,2);
  }
  const states=match.reduce((n,r)=>n+2+!!r.out.cache,0);
  assert.equal(states,115);
  for(const engine of ['chromium','firefox','webkit']){
    const r=JSON.parse(await readFile(proof+'patrols-'+engine+'.json','utf8'));
    assert.equal(r.engine,engine);
    assert.equal(r.game,game);assert.equal(r.atlas,hash(html));
    assert.equal(r.routes,source);assert.equal(r.transitions,states);
    assert.deepEqual([r.errors,r.warnings,r.requests],[[],[],[]]);
    for(const size of ['1366x768','1081x700','767x800','620x720','390x844','320x568']){
      const w=Number(size.split('x')[0]);
      assert.deepEqual(r.sizes[size],{closed:w,expanded:w,controls:159,bad:[],clipped:[]});
    }
  }
  console.log('Replayed every first patrol, council stop, saved arrival and listed salvage order.');
}
