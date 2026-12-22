import * as T from '../../../vendor/three.module.min.js';
import {bakeFigureShadow} from './occlusion.mjs';

// The five fixed outfits are baked by the art tools. Store two 4-bit samples
// per byte and compress repeated pairs on the seams. The format has only
// literal and repeated runs. It needs no browser codec or worker.
export function unpackShadows(packed,n){
  const samples=new Uint8Array(n);
  let i=0,out=0;
  while(i<packed.length){
    const code=packed[i++],repeat=code>=128;
    const count=repeat?code-125:code+1;
    if(i+(repeat?1:count)>packed.length||out+count*2>n+1)throw Error('Invalid shadow run');
    for(let j=0;j<count;j++){
      const pair=packed[repeat?i:i++];
      samples[out++]=(pair>>4)*17;
      if(out<n)samples[out++]=(pair&15)*17;
    }
    if(repeat)i++;
  }
  if(out!==n)throw Error('Incomplete shadow map');
  return samples;
}
export function castings(figure){
  const meshes=[];
  figure.traverse(o=>{
    const g=o.geometry;
    if(o.isMesh&&g.index&&g.attributes.finish&&!meshes.includes(g))meshes.push(g);
  });
  return meshes;
}
export function packedLayout(meshes){
  let n=0,key=0;
  for(const g of meshes){
    const p=g.attributes.position;
    n+=p.count;
    key=Math.imul(key^p.count,65599)+g.index.count;
    // Sample positions as well as counts. A changed profile must not use
    // visibility data from a different sculpt with the same face count.
    for(let i=0;i<p.array.length;i+=71)key=Math.imul(key^Math.round(p.array[i]*100),65599);
  }
  return [n,key>>>0];
}
function records(bytes){
  const index=new Map(),stream=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  for(let i=0;i<bytes.length;){
    const id=String.fromCharCode(...bytes.subarray(i+1,i+1+bytes[i]));
    i+=1+bytes[i];
    const n=stream.getUint32(i,true),key=stream.getUint32(i+4,true),length=stream.getUint32(i+8,true);
    i+=12;index.set(id,{n,key,packed:bytes.subarray(i,i+length)});
    i+=length;
  }
  return index;
}
export function illumination(bytes){
  const stock=records(bytes),recent=new Map();
  return (figure,kit)=>{
    const meshes=castings(figure),[n,key]=packedLayout(meshes);
    const preset=stock.get(kit.look);
    if(preset&&preset.n===n&&preset.key===key){
      figure.userData.visibility='baked';
      const samples=unpackShadows(preset.packed,n);
      let offset=0;
      for(const g of meshes){
        const end=offset+g.attributes.position.count;
        g.setAttribute('cavity',new T.BufferAttribute(samples.subarray(offset,end),1,true));
        g.userData.shaded=true;
        offset=end;
      }
    }else{
      // Band kit changes during the campaign. Reuse its last few fitted
      // outfits when the player returns to the inspector or zooms in again.
      const stamp=kit.key+'|'+n+'|'+key;
      const previous=recent.get(stamp);
      if(previous){
        figure.userData.visibility='cached';
        meshes.forEach((g,i)=>{
          g.setAttribute('cavity',new T.BufferAttribute(previous[i],1,true));
          g.userData.shaded=true;
        });
        recent.delete(stamp);recent.set(stamp,previous);
      }else{
        figure.userData.visibility='computed';
        bakeFigureShadow(figure);
        recent.set(stamp,meshes.map(g=>g.attributes.cavity.array));
        if(recent.size>12)recent.delete(recent.keys().next().value);
      }
    }
    return figure;
  };
}
