import assert from 'node:assert/strict';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf,capital,free} from '../src/sim/world.mjs';
import {issue} from '../src/sim/commands.mjs';
import {advanceOrder} from '../src/sim/orders.mjs';

export function camp(origin='tex_bos',seed=2077){
  const s=newGame(seed,origin),[b,b2]=bandsOf(s),t=capital(s),f=s.factions[s.player];
  function order(type,fields={}){
    const cmd={type,bandId:b.id,...fields};
    const r=issue(s,cmd);
    assert.ok(r.ok,JSON.stringify(cmd)+' → '+r.reason);
    return cmd;
  }
  function finish(band=b){
    for(let i=0;!free(band)&&i<250;i++)advanceOrder(s,band);
    assert.ok(free(band),'Order did not complete.');
  }
  function travel(type,targetRegionId,fields={}){
    order(type,{targetRegionId,...fields});finish();
  }
  const move=dest=>travel('Move',dest);
  return {s,b,b2,t,f,order,finish,travel,move};
}
