import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';

// Use the same mesh construction as the renderer, minus its image loaders
// and the occlusion bake. Test all vertices touching the slab or pavement.
const {outputFiles}=await build({
  stdin:{resolveDir:process.cwd(),contents:`
    import {StoneDraw} from './src/render/masonry.mjs';
    import {rocketPark} from './src/render/launch.mjs';
    import {onLand,centers,townScale} from './src/render/geo.mjs';
    StoneDraw.prototype.assemble=function(name){
      const o=this.bake(undefined,name);
      o.geometry.scale(.001,.001,.001);
      return o;
    };
    const g={moves:[],extra:[],traffic:[],lamp(){}};
    rocketPark(g,false);
    const [x,z]=centers.space,s=townScale.space;
    const dry=(dx,dz)=>onLand(x+s*dx,z+s*dz);
    export {dry,g};`},
  bundle:true,format:'esm',platform:'node',write:false,
  loader:{'.bin':'binary','.geojson':'json','.webp':'dataurl','.svg':'text'}});
const {dry,g}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
test('Clear Lake orbital exhibit stays on the inland side of the Gulf contour',()=>{
  const [hangar]=g.extra;
  const {position:p,normal:n}=hangar.geometry.attributes;
  const corners=new Set();
  let top=0;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    assert.ok(Number.isFinite(x+y+z+n.getX(i)+n.getY(i)+n.getZ(i)));
    if(y<.007){
      const key=[x,z].join();
      if(!corners.has(key))assert.ok(dry(x,z),'offshore support at '+key);
      corners.add(key);
    }
    top=Math.max(top,y);
  }
  assert.ok(corners.size>50);
  assert.ok(Math.abs(top-.397)<.001);
});
test('tracking dish turns on its bearing and returns to the same pose for the same time',()=>{
  const [,dish]=g.extra;
  const pose=t=>{for(const update of g.moves)update(t);return dish.quaternion.toArray()};
  const t=pose(0);
  assert.notDeepEqual(pose(5),t);
  assert.deepEqual(pose(0),t);
  assert.ok(dry(dish.position.x,dish.position.z));
});
