import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {newGame} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {FACTIONS,NODES} from '../src/sim/canon_texas.mjs';
import {bandsOf,capital,townAt} from '../src/sim/world.mjs';
import {U} from '../src/sim/constants.mjs';

// Panels contain inline SVG imports. Use the same loader as the game.
const bundle=await build({stdin:{contents:`
  export {panel} from './src/ui/panels.mjs';
  export {planNode} from './src/ui/trade-node.mjs';
`,resolveDir:process.cwd()},write:false,platform:'node',bundle:true,format:'esm',loader:{'.svg':'text'}});
const {panel,planNode}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));

test('all 39 origin councils can plan all five trade routes without overwriting a campaign',()=>{
  for(const id of FACTIONS){
    const s=newGame(1,id),h=stateHash(s),f=s.factions[id];
    const u={modal:'goals',band:bandsOf(s)[0].id};
    assert.equal(panel(s,u).match(/data-do="node:/g).length,5);
    u.modal='node';
    for(const node of Object.keys(NODES)){
      u.node=node;
      const body=panel(s,u);
      if(node===f.capital){assert.match(body,/Your people hold/);continue}
      assert.match(body,/Scout /);
      assert.doesNotMatch(body,/Local council|Charter fee|Reputation/);
      planNode('route',s,u,name=>assert.equal(name,'route'));
      assert.ok(u.region&&!f.seen.includes(u.region));
    }
    assert.equal(stateHash(s),h);
  }
});

test('a proposal for a nonstandard cargo amount shows the same selection as the actual command',()=>{
  const s=newGame(2077,'eden'),f=s.factions.eden,b=bandsOf(s)[0];
  const u={band:b.id,node:'austin',modal:'node'};
  f.seen.push('austin');
  s.weather.type='Drought';
  capital(s).stock.rations=U(57);
  for(const n of [12,24]){
    if(n===24)townAt(s,'austin').market.caps=0;
    planNode('convoy',s,u,modal=>{u.modal=modal;u.dest=u.region});
    assert.equal(u.amount,n);
    const body=panel(s,u);
    assert.ok(body.includes('<option value="'+n+'" selected>'));
    assert.ok(body.includes('&quot;amount&quot;:'+n));
  }
});
test('research is available while the selected band is on a trade mission',()=>{
  const s=newGame(2077,'eden'),b=bandsOf(s)[0];
  s.factions.eden.seen.push('austin');b.order={type:'Convoy',targetRegionId:'austin'};
  const body=panel(s,{band:b.id,node:'austin',modal:'node'});
  assert.match(body,/plan:ideas/);
  assert.doesNotMatch(body,/plan:convoy/);
});
