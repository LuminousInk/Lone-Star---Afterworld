// A patch of close ground built in world coordinates. The seed belongs to
// the cell, so even a long moving shot keeps the same stones at a crossing.
import * as T from '../../vendor/three.module.min.js';
import {salvagePatch,rebuildSalvage} from './litter.mjs';
import {isRoad} from './wilds.mjs';
import {onLand,ground} from './geo.mjs';
const {sin,cos,PI}=Math,TAU=2*PI;
const unit=.129;
const dirt=new T.DodecahedronGeometry(1,0);
const dry=[0x957042,0x9b7754,0xa78c67,0xc69f6c,0xb58e6b,0x614f3a];
const fresh=[0x514333,0x8c7759,0x998756,0x766c44,0xae8d49,0x8e8452];

function patch(u,v,material,stones){
  const x0=unit*u,z0=unit*v;
  let seed=31001^Math.imul(u,147839)^Math.imul(v,982327);
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const data=[],tints=[],tri=[];
  function point(p,q,r,tint,strength){
    data.push(p,q,r);tints.push(tint.r*strength,tint.g*strength,tint.b*strength);
  }
  function tuft(x,y,z,w,tint,count=9){
    const shade=.48+rnd()*.36;
    for(let i=0;i<count;i++){
      const phi=TAU*(i*.382+rnd()*.16),a=cos(phi),b=sin(phi);
      const h=w*(.61+.72*rnd()),r=w*(.18+rnd()*.35),lean=rnd()*.62;
      const width=w*(.019+.02*rnd()),o=data.length/3;
      for(let j=0;j<3;j++){
        const t=.5*j,c=1.03-t,l=r+h*lean*t*t;
        const q=y+h*t-w*.151;
        point(x+l*a+width*b*c,q,z+l*b-width*a*c,tint,shade*(.53+.91*t));
        point(x+l*a-width*b*c,q,z+l*b+width*a*c,tint,shade*(.53+.91*t));
        const n=o+j*2;
        if(j)tri.push(n-2,n-1,n,n,n-1,n+1);
      }
      if(i%7===1&&rnd()>.61){
        const e=data.length/3,tx=x+(r+lean*h)*a,tz=z+(r+lean*h)*b;
        point(tx+1.29*width*b,y+h*.83,tz-1.29*width*a,tint,.97);
        point(tx-1.29*width*b,y+h*.83,tz+1.29*width*a,tint,1.15);
        point(tx+.17*h*a,y+h*1.22,tz+.17*h*b,tint,1.66);
        tri.push(e,e+1,e+2);
      }
    }
  }
  for(let i=0;i<124;i++){
    const x=x0+unit*rnd(),z=z0+unit*rnd();
    const mixed=sin(86*x+z*134)*.5+cos(x*175-z*85)*.5;
    const chance=rnd(),wet=x+cos(z*8.17)+sin(x*3.4-z*2.4)>1.7;
    const stone=i<47;
    if(!stone&&chance>mixed*.62+.51)continue;
    if((x>1.5&&z>.2||Math.abs(z)>3||Math.abs(x)>4)&&!onLand(x,z))continue;
    const track=isRoad(x,z,-.004),y=ground(x,z);
    if(stone){
      if(track&&rnd()>.4)continue;
      const r=(.00034+rnd()**3*.00224)*(track?.41:1);
      const tint=new T.Color([0x6a5647,0x47392a,0xb79054,0x736456,0x968064][Math.floor(5*rnd())]);
      tint.multiplyScalar(1.16-.54*rnd());
      const object=[x,y-.12*r,z,r,r*(.36+.47*rnd()),r*(.52+.71*rnd()),rnd()*PI,tint];
      stones.push(object);continue;
    }
    if(track)continue;
    const color=new T.Color((wet?fresh:dry)[Math.floor(rnd()*6)]);
    const height=.00143+rnd()**1.34*.0069;
    tuft(x,y,z,height,color);
    if(mixed>.19)for(let j=0;j<3;j++){
      const a=x+(rnd()-.5)*.011,b=z+(rnd()-.5)*.011;
      tuft(a,ground(a,b),b,height*(.36+rnd()*.43),color,4);
    }
  }
  if(!data.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  g.setIndex(tri);g.computeVertexNormals();
  return new T.Mesh(g,material);
}
export function wayside(scene,clock){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x181305});
  mat.onBeforeCompile=s=>{
    s.uniforms.clock=clock;
    s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float sweep=sin(position.x*59.+position.z*42.-clock*1.7)*.42+sin(116.*position.z+clock*3.1)*.56;
      transformed.x+=.00076*sweep*max(color.r,color.g);`);
  };
  const gravel=new T.MeshLambertMaterial({flatShading:true});
  const root=new T.Group(),pebbles=new T.InstancedMesh(dirt,gravel,47*25);
  const p=new T.Vector3(),tmp=new T.Object3D();
  pebbles.castShadow=pebbles.receiveShadow=true;
  pebbles.frustumCulled=false;root.add(pebbles);scene.add(root);
  let prev='',scrap;
  const cells=new Map();
  function update(cam){
    root.visible=cam.distance<.504;
    if(!root.visible)return;
    cam.camera.getWorldDirection(p).multiplyScalar(cam.distance).add(cam.camera.position);
    const u=Math.floor(p.x/unit),v=Math.floor(p.z/unit);
    if(prev===u+'-'+v)return;
    prev=u+'-'+v;
    // Keep overlapping patches while tracking a band across tile edges.
    // Only the thin leading strip needs fresh geometry and height samples.
    const stones=[],active=new Set();
    for(let i=u-2;i<=u+2;i++)for(let j=v-2;j<=v+2;j++){
      const key=i+':'+j;
      let cell=cells.get(key);
      if(!cell){
        const local=[],tuft=patch(i,j,mat,local);
        if(tuft){tuft.castShadow=tuft.receiveShadow=true;root.add(tuft)}
        cell={tuft,local,scrap:salvagePatch(i,j,unit)};cells.set(key,cell);
      }
      stones.push(...cell.local);active.add(key);
    }
    for(const [key,{tuft}] of cells)if(!active.has(key)){
      if(tuft){tuft.removeFromParent();tuft.geometry.dispose()}
      cells.delete(key);
    }
    scrap=rebuildSalvage(root,cells.values(),scrap);
    pebbles.count=stones.length;
    for(const [i,[x,y,z,w,h,d,a,color]] of stones.entries()){
      tmp.position.set(x,y,z);tmp.rotation.y=a;tmp.scale.set(w,h,d);tmp.updateMatrix();
      pebbles.setMatrixAt(i,tmp.matrix);pebbles.setColorAt(i,color);
    }
    pebbles.instanceMatrix.needsUpdate=true;
    if(pebbles.instanceColor)pebbles.instanceColor.needsUpdate=true;
  }
  return {update};
}
