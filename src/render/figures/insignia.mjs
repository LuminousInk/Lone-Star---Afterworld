import * as T from '../../../vendor/three.module.min.js';
import {source} from '../../assets/symbols.mjs';
import {ORIGINS} from '../../sim/canon_texas.mjs';
import {cloth,paint,metal,leather,copper} from './sculpt.mjs';
import {coal,iron,brass,ivory,boot} from './kit.mjs';

const cache=new Map();
function embroidered(faction){
  if(cache.has(faction))return cache.get(faction);
  const origin=ORIGINS[faction],svg=source[origin.glyph];
  const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
  const c=canvas.getContext('2d');
  c.fillStyle='#1a2222';c.fillRect(0,0,192,192);
  c.strokeStyle=origin.color;c.lineWidth=7;c.setLineDash([4,3]);
  c.beginPath();c.arc(96,96,87,0,Math.PI*2);c.stroke();
  c.fillStyle=origin.color;c.save();c.translate(26,26);c.scale(140/512,140/512);
  for(const [,path] of svg.matchAll(/ d="([^"]+)"/g))c.fill(new Path2D(path),'evenodd');
  c.restore();
  c.globalAlpha=.18;c.strokeStyle='#100f0d';c.lineWidth=1.3;c.setLineDash([]);
  for(let i=-192;i<192;i+=4){
    c.beginPath();c.moveTo(i,0);c.lineTo(i+192,192);c.stroke();
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mat=new T.MeshStandardMaterial({map,roughness:.72,metalness:.16});
  mat.userData.keep=true;cache.set(faction,mat);return mat;
}
const ribbonColor={drill:0xce3423,guard:0x308d99,scav:0xecaa31,medic:0xe7ddc9,
  sentinel:0x3d67aa,scout:0x638338,raider:0xa55031};
export function decorations(chest,style,arm){
  const first=chest.p.length/3;
  const heavy=style.heavy,mutant=style.mutant&&!heavy;
  // Position the seal in the same shoulder space as the pauldron. The
  // stamped rim is part of the baked body and the stitched face follows it.
  const radius=heavy?5.41:4.04;
  let matrix;
  function seal(){
    chest.tube(heavy?iron:boot,heavy?metal:leather,[0,0,-1.52],[0,0,1.01],radius+.46,radius+.34,32);
    chest.hoop(heavy?brass:style.scarf,heavy?copper:cloth,[0,0,1.04],radius+.1,.33);
    matrix=chest.frame.clone().multiply(new T.Matrix4().makeTranslation(0,0,1.07));
  }
  if(heavy){
    if(style.armor==='t51')chest.at([36.84,148.21,18.14],[-.34,.128,.284],seal);
    else chest.at([43.68,146.49,15.61],[-.28,.78,.18],seal);
  }else{
    // Project a normal into the tilted sleeve's cross-section. The larger
    // mutant sleeve needs its own radius to stay clear of the upper arm.
    const axis=new T.Vector3(...arm.elbow).sub(new T.Vector3(...arm.shoulder)).normalize();
    const out=new T.Vector3(.77,0,.68);
    out.addScaledVector(axis,-out.dot(axis)).normalize();
    const center=new T.Vector3(...arm.shoulder).addScaledVector(axis,7.24)
      .addScaledVector(out,mutant?11.74:9.42);
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),out);
    chest.at(center.toArray(),q,seal);
  }
  arm.upper.push([first,chest.p.length/3]);
  matrix.premultiply(new T.Matrix4().makeTranslation(...arm.shoulder.map(x=>-x)));
  // One woven bar per earned Custom. The number of brass marks is its
  // current level, so both upgrades and new choices change the uniform.
  if(style.ribbons.length){
    const p=heavy?[7.61,131.71,22.19]:[-9.12,132.25,15.1];
    chest.at(p,[-.078,heavy?.34:-.28,.032],()=>{
      const rows=Math.ceil(style.ribbons.length/2);
      chest.box(coal,metal,[0,-1.47*(rows-1),0],[10.74,rows*2.95,.91],[0,0,0],.29);
      for(const [index,{id,level}] of style.ribbons.entries()){
        const x=index%2?2.55:-2.55,y=-2.94*Math.floor(index/2);
        chest.box(ribbonColor[id],cloth,[x,y,.6],[4.81,2.36,.76],[0,0,0],.15);
        for(const j of [-1,1])chest.box(id==='medic'?0xc53424:ivory,paint,[x+2.04*j,y,1],[.36,2.31,.26]);
        for(let n=0;n<level;n++)chest.box(brass,copper,[x+1.11*(n-(level-1)/2),y,1.15],[.61,1.12,.4],[0,0,.34]);
      }
    });
  }
  return upper=>{
    // A headless geometry export keeps the metal setting without the woven decal.
    if(typeof document==='undefined')return;
    const face=new T.Mesh(new T.CircleGeometry(radius,36),embroidered(style.faction));
    face.applyMatrix4(matrix);face.name='Faction emblem';face.userData.owned=true;
    face.receiveShadow=true;upper.add(face);
  };
}
