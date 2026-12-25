import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';

// Build with the same loft, patch, transform and material machinery as
// WebGL. Bypass the texture loader and the separate AO bake under Node.
const {outputFiles}=await build({
  stdin:{resolveDir:process.cwd(),contents:`
    import {StoneDraw} from './src/render/masonry.mjs';
    import {depot} from './src/render/ward.mjs';
    import {airstrip} from './src/render/airstrip.mjs';
    import {motorPool} from './src/render/motorpool.mjs';
    import {market} from './src/render/exchange.mjs';
    import {grain} from './src/render/elevator.mjs';
    StoneDraw.prototype.assemble=function(name){
      const o=this.bake(undefined,name);
      o.geometry.scale(.001,.001,.001);
      return o;
    };
    export function draw(id,status){
      const q={id,h(){return 0},lamp(){},traffic:[],extra:[],moves:[]};
      const style={sam:depot,dyess:airstrip,hood:motorPool,abilene:market,waxahachie:grain};
      style[id](q,status==='restored',status==='stripped');
      return q;
    }`},
  bundle:true,format:'esm',platform:'node',write:false,
  loader:{'.bin':'binary','.geojson':'json','.webp':'dataurl','.svg':'text'}});
const {draw}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
function inspect(site){
  let tris=0,maxY=-Infinity;
  for(let mesh of site.extra){
    const g=mesh.geometry,p=g.attributes.position;
    for(let attr of Object.values(g.attributes)){
      assert.ok(attr.array.every(Number.isFinite),mesh.name+' has an invalid vertex');
      assert.equal(attr.count,p.count,mesh.name+' has a partial attribute');
    }
    assert.ok(g.index.array.every(i=>i<p.count),mesh.name+' indexes a missing vertex');
    tris+=g.index.count/3;
    g.computeBoundingBox();
    mesh.updateMatrixWorld(true);
    const {min,max}=g.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
    assert.ok(Math.max(-min.x,max.x,-min.z,max.z)<.215,mesh.name+' escapes its site');
    assert.ok(min.y>-.033&&max.y<.393,mesh.name+' leaves the map height range');
    maxY=Math.max(maxY,max.y);
  }
  return {tris,maxY};
}
test('military sites stand on their footprints and contain valid indexed surfaces',()=>{
  for(const [id,limit,high] of [['sam',.145,.199],['dyess',.154,.214],['hood',.099,.146]]){
    const q=draw(id),{tris,maxY}=inspect(q);
    assert.equal(q.extra.length,1);
    assert.ok(tris>10000,id+' lost its structure');
    assert.ok(maxY>limit&&maxY<high,id+' has an implausible height '+maxY);
  }
});
test('stripping a grain bin removes machinery and restoring it turns only the drive',()=>{
  const off=draw('waxahachie'),damaged=draw('waxahachie','stripped'),live=draw('waxahachie','restored');
  assert.equal(off.moves.length,0);
  assert.equal(damaged.moves.length,0);
  assert.equal(live.moves.length,1);
  assert.ok(inspect(damaged).tris<inspect(off).tris);
  assert.ok(inspect(live).maxY>inspect(damaged).maxY);
  const [fan,silos]=live.extra;
  live.moves[0](1.5);
  assert.ok(fan.rotation.z>0);
  assert.equal(silos.rotation.z,0);
});
test('Abilene has separate market and wheel meshes and a repeatable time sample',()=>{
  const q=draw('abilene');
  assert.ok(inspect(q).maxY>.365);
  const [sails,market]=q.extra;
  assert.equal(q.traffic.length,3);
  const run=t=>{q.moves[0](t);return sails.rotation.z};
  const start=run(1.33);
  assert.notEqual(start,run(2.77));
  assert.equal(start,run(1.33));
  assert.equal(market.rotation.z,0);
});
