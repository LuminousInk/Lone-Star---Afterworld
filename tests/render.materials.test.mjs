import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PNG} from 'pngjs';
import * as T from '../vendor/three.module.min.js';
import {abrasion,millSurface} from '../src/render/abrasion.mjs';
import {equipmentFinish} from '../src/render/figures/finish.mjs';
import {illustratedFinish} from '../src/render/figures/atelier/ink.mjs';
import {GEAR_KEYS} from '../src/sim/constants.mjs';
import {parts,plate} from '../scripts/terminal/resources.mjs';

const hash=raw=>createHash('sha256').update(raw).digest('hex');

async function dimensions(dir,name,alpha){
  const path=dir+'/'+name+'.webp';
  const b=await readFile(path);
  assert.equal(b.toString('ascii',0,4),'RIFF',path);
  assert.equal(b.readUInt32LE(4)+8,b.length,path);
  assert.equal(b.toString('ascii',8,12),'WEBP',path);
  const format=b.toString('ascii',12,16);
  if(format==='VP8X'){
    if(alpha)assert.ok(b[20]&16,'No alpha in '+path);
    return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];
  }
  assert(!alpha,'Expected a transparent part '+path);
  assert.equal(format,'VP8 ',path);
  return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];
}

test('The case, ink, equipment renders and sixteen model portraits ship at full resolution',async()=>{
  assert.deepEqual(await dimensions('src/ui/art','outfits'),[4096,256]);
  const folder='src/ui/art/terminal';
  const sizes={enamel:[2048,2048],resin:[1024,1024],screw:[192,192],red:[384,384],
    down:[384,384],vent:[512,256],abrasion:[1792,896],bloom:[384,480]};
  assert.deepEqual(new Set(plate),new Set(Object.keys(sizes)));
  assert.deepEqual(parts,[...plate,...GEAR_KEYS]);
  for(const key of parts){
    const actual=await dimensions(folder,key,key!=='resin'&&key!=='enamel');
    assert.deepEqual(actual,sizes[key]||[784,384],key);
  }
  const {width,height,data}=PNG.sync.read(await readFile('src/ui/art/wear.png'));
  assert.deepEqual([width,height],[768,768]);
  let opaque=0,clear=0;
  for(let j=3;j<data.length;j+=4){
    if(!data[j])clear++;
    if(data[j]>200)opaque++;
  }
  assert.ok(clear>.81*width*height&&opaque>.012*width*height,'Stencil must preserve the letterforms');
});

test('The nine scanned materials have matching scales for paired maps',async()=>{
  for(const [size,set] of [[2048,'rust pitting'],[1536,'pebbles pebbles-normal roadbed playa'],
    [1280,'meadow drainage ironstone']]){
    for(const name of set.split(' ')){
      assert.deepEqual(await dimensions('vendor/terrain',name),[size,size],name);
    }
  }
});

test('Cuts have signed rims, higher-frequency grit than dirt and continuous tile boundaries',()=>{
  const tex=abrasion();
  assert.equal(tex,abrasion());
  assert.equal(tex.generateMipmaps,true);
  assert.equal(tex.wrapS,T.RepeatWrapping);assert.equal(tex.wrapT,T.RepeatWrapping);
  assert.equal(tex.minFilter,T.LinearMipmapLinearFilter);
  const {data,width:n,height}=tex.image;
  assert.deepEqual([n,height,data.length],[1024,1024,4194304]);
  assert.equal(hash(millSurface()),hash(data));
  let score=0,lip=0,mean=0;
  const across=[0,0,0,0],edge=[0,0,0,0];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4,dx=x?4:4-4*n,dy=y?4*n:4*n*(1-n);
    for(let c=0;c<4;c++){
      const u=Math.abs(data[i+c]-data[i+c-dx]),v=Math.abs(data[i+c]-data[i+c-dy]);
      across[c]+=u+v;
      if(!x)edge[c]+=u;
      if(!y)edge[c]+=v;
    }
    const cut=data[i+3];
    if(cut>166)score++;
    if(cut<90)lip++;
    mean+=cut;
  }
  assert.ok(score>12000&&lip>12000&&score+lip<n*n*.097,'Keep gouges sparse');
  assert.ok(Math.abs(mean/(n*n)-128)<1.2,'Far mip levels should tend towards zero displacement');
  assert.ok(across[2]>across[1]&&across[1]>across[0]*3);
  for(let c=0;c<4;c++){
    assert.ok(edge[c]*n<across[c]*1.55,'Large seam in channel '+c);
  }
});

test('Metal and Ink share one data texture with separate lighting programs',()=>{
  const field=equipmentFinish(),ink=illustratedFinish();
  assert.notEqual(field.customProgramCacheKey(),ink.customProgramCacheKey());
  for(const mat of [field,ink]){
    const shader={...T.ShaderLib.standard,uniforms:{}};
    mat.onBeforeCompile(shader);
    assert.equal(shader.uniforms.patina.value,abrasion());
    assert.ok(shader.fragmentShader.includes('float roughnessFactor=clamp'));
    assert.equal(shader.fragmentShader.includes('float strength=vFinish.z*.53;'),mat===ink);
    mat.dispose();
  }
});

test('A temporary outfit inspection can release metal and ink without releasing the campaign texture',()=>{
  const field=abrasion();
  const temporary=field.clone();
  assert.equal(temporary.image.data,field.image.data);
  assert.notEqual(temporary,field);
  let fieldReleases=0,localReleases=0;
  const release=()=>{fieldReleases++};
  field.addEventListener('dispose',release);
  temporary.addEventListener('dispose',()=>{localReleases++});
  const surface=()=>temporary;
  for(const mat of [equipmentFinish(false,surface),illustratedFinish(surface)]){
    const shader={...T.ShaderLib.standard,uniforms:{}};
    mat.onBeforeCompile(shader);
    assert.equal(shader.uniforms.patina.value,temporary);
    mat.dispose();
  }
  temporary.dispose();
  field.removeEventListener('dispose',release);
  assert.equal(fieldReleases,0);
  assert.equal(localReleases,1);
});
