import {test} from 'node:test';
import assert from 'node:assert/strict';
import {terrainCoverage} from '../scripts/terrain-coverage.mjs';

for(const [width,height] of [[1366,768],[390,844]]){
  test('first move rejects labels over a missing map on '+width+' × '+height,()=>{
    const data=new Uint8Array(width*height*4);
    const image={width,height,data};
    // Emulate a painted HUD, a handful of dense text rectangles and a
    // vignette around an empty canvas. A global colour count misses this.
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const label=(x%166)<66&&(y%118)<17;
      const visible=label||y<height*.125||y>height*.65;
      const off=(x+y*width)*4;
      data[off]=visible?x%251:20;
      data[off+1]=visible?y%249:25;
      data[off+2]=visible?(x+y)%211:23;
      data[off+3]=255;
    }
    assert.equal(terrainCoverage(image).populated,0);
    for(let i=0;i<data.length;i+=4){
      data[i]=99+(i%67);
      data[i+1]=80+(i%59);
      data[i+2]=48+(i%23);
    }
    assert.deepEqual(terrainCoverage(image),{populated:32,tiles:32});
  });
}
