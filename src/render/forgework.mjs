// Baked civic sculptures. Draw in millimetres on the model, then scale
// down once after the directional cavity pass. Each assembly draws once.
import * as T from '../../vendor/three.module.min.js';
import {Sculpt} from './figures/sculpt.mjs';
import {bakeFigureShadow} from './figures/occlusion.mjs';
import {weatheredMetal} from './oxide.mjs';

let shared;
export class Foundry extends Sculpt{
  constructor(fine=true){super(fine);this.seam=[];this.grain=[]}
  put(g,color,finish,pos,rot,scale,tint){
    const {position,uv}=g.attributes;
    const salt=(this.p.length*.00019577)%1;
    for(let i=0;i<position.count;i++){
      this.seam.push(uv?.getX(i)??.5,uv?.getY(i)??.5);
      this.grain.push(salt);
    }
    return super.put(g,color,finish,pos,rot,scale,tint);
  }
  assemble(name,shadow=true){
    if(!shared){shared=weatheredMetal(true);shared.userData.keep=true}
    const obj=this.bake(shared,name),g=obj.geometry;
    g.setAttribute('uv',new T.Float32BufferAttribute(this.seam,2));
    g.setAttribute('grain',new T.Float32BufferAttribute(this.grain,1));
    if(shadow)bakeFigureShadow(obj);
    else g.setAttribute('cavity',new T.BufferAttribute(new Uint8Array(this.p.length/3),1,true));
    g.scale(.001,.001,.001);
    return obj;
  }
}
