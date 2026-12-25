// The hero inserts use the game's head sculpt with two additional levels
// of curved subdivision. Work only on the face and leave all attachment
// points, skinning, eye glasses and headgear in their original space.
import {readFileSync} from 'node:fs';
import {sharpen} from '../../src/render/figures/creases.mjs';
import {T,sin,abs,clamp,surface} from './soundstage.mjs';
const reference=readFileSync(new URL('../../vendor/survivor-heads.bin',import.meta.url));
const vertices=reference.readUInt16LE(0),edges=reference.readUInt16LE(2);
const spot=(q,b,w)=>Math.exp(-(((q-b)/w)**2));
export function makeup(kind){
  return (g,piece,style)=>{
    if(piece.name!=='Head')return;
    if(style.mutant){
      // The scar channels, mouth and orbital folds have already been
      // sampled at twice the resolution of the in-game head.
      for(let i=0;i<piece.userData.features.face;i++){
        g.wrap[5*i+2]=surface.dermis;
        g.wrap[5*i+4]=.011;
        g.m[4*i]=.571;
      }
      return;
    }
    const {pos,tint,faces}=sharpen(g,vertices,edges),n=pos.length/3;
    const tone=new T.Color(),cut=new T.Color(0x7e3726);
    if(kind==='passenger')for(let i=0;i<n;i++){
      const x=pos[3*i],y=pos[3*i+1];
      const scar=x+.346*y+4.268+.069*sin(y*3.147);
      const slash=spot(scar,0,.149)*spot(y,-1.46,3.666);
      const bruise=spot(x,-4.615,2.664)*spot(y,-1.47,1.471);
      tone.fromArray(tint,i*3);
      tone.lerp(cut,clamp(bruise*.817+1.62*slash));
      tone.multiplyScalar((.751-.257*bruise)*(1.04+.191*sin(1.373*x+y)*sin(y*1.41)));
      tone.toArray(tint,i*3);
    }
    const head=new T.BufferGeometry();
    head.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    head.setIndex(faces);head.computeVertexNormals();
    function join(front,back,start){
      const result=new Float32Array(front.length+back.length-start);
      result.set(front);result.set(back.subarray(start),front.length);return result;
    }
    g.p=join(pos,g.p,vertices*3);g.n=join(head.attributes.normal.array,g.n,vertices*3);g.c=join(tint,g.c,vertices*3);
    const f=new Float32Array(n*4),w=new Float32Array(n*5);
    for(let i=0;i<n;i++){
      f.set([.572,.024,0,0],4*i);w.set([0,0,surface.dermis,0,.013],5*i);
    }
    g.m=join(f,g.m,vertices*4);g.wrap=join(w,g.wrap,vertices*5);
    const index=new Uint32Array(faces.length+g.tri.length-edges);index.set(faces);
    for(let i=edges;i<g.tri.length;i++)index[faces.length+i-edges]=g.tri[i]-vertices+n;
    g.tri=index;
  };
}
