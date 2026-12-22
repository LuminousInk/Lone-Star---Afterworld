import {createScene} from '../src/render/scene.mjs';
import {newGame} from '../src/sim/state.mjs';
import {issue} from '../src/sim/commands.mjs';
import {tick} from '../src/sim/tick.mjs';
import {bandsOf} from '../src/sim/world.mjs';
import {restoreEden} from '../src/sim/legacy.mjs';
import {centers,anchors,nearest} from '../src/render/texas_mesh.mjs';
import {REGION_IDS} from '../src/sim/canon_texas.mjs';

let s,view;
const hits=[];
const ctrl=createScene(document.querySelector('canvas'),document.querySelector('section'),{
  enabled:()=>true,hover(){},select({region,band}){hits.push({region,band:band||null})}
});
function init(origin='tex_bos',dist=4.6){
  s=newGame(2077,origin);
  const region=s.factions[origin].capital;
  view={region,band:bandsOf(s)[0].id,theme:'amber',political:false};
  ctrl.cam.center(region,dist,true);
  ctrl.active(true);ctrl.sync(s,view);
}
function command(cmd){
  const result=issue(s,cmd);
  if(!result.ok)throw Error(result.reason);
  ctrl.sync(s,view);
}
function day(){
  if(!tick(s))throw Error('Clock paused.');
  ctrl.sync(s,view);
}
function stage(){
  // Renderer fixture for both endpoints. The economy tests independently
  // exercise all intermediate states and their gameplay prerequisites.
  const f=s.factions.eden;
  f.seen.push('austin','odessa','stockton');
  s.towns.find(t=>t.regionId==='junction').buildings.push('cistern');
  f.ideas.find(i=>i.id==='clinics').researched=true;
  restoreEden(s);ctrl.sync(s,view);
}
const badAnchors=REGION_IDS.filter(id=>nearest(...centers[id])!==id||nearest(...anchors[id])!==id);
init();
window.board={ctrl,init,hits,day,command,stage,badAnchors,position:id=>ctrl.unitScreen(id),
 seen:()=>s.factions[s.player].seen,stats:ctrl.stats};
