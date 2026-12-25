import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../vendor/three.module.min.js';
import {highPoints,clearLabel} from '../src/render/label-height.mjs';

test('near labels clear the highest projected structure in each orbit',()=>{
  const marks=highPoints('dallas',new Vector3(0,0,0),.89);
  for(let j=0;j<16;j++){
    const a=Math.PI*j/8;
    const screen=v=>({y:414-620*v.y+155*(Math.sin(a)*v.x+Math.cos(a)*v.z),visible:true});
    const top=Math.min(...marks.map(v=>screen(v).y));
    const moved=clearLabel({distance:2.18,screen},marks,211,20);
    assert.ok(top>=moved+26);
    assert.ok(moved>=84);
  }
  assert.equal(highPoints('wasteland',new Vector3()),null);
});
test('do not lift labels under the top controls or displace distant pins',()=>{
  const marks=highPoints('austin',new Vector3());
  assert.equal(clearLabel({distance:6},marks,172,20),172);
  assert.equal(clearLabel({distance:1.71,screen:()=>({y:89,visible:true})},marks,130,20),130);
  assert.equal(clearLabel({distance:1.71,screen:()=>({y:134,visible:true})},marks,166,20),107);
});
