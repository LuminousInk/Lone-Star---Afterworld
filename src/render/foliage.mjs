import * as T from '../../vendor/three.module.min.js';
import {centers} from './texas_mesh.mjs';
import {height} from './geo.mjs';

function sequence(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
let material,geometry;
function leafTexture(){
  const c=document.createElement('canvas');c.width=c.height=192;
  const ctx=c.getContext('2d'),rand=sequence(352);
  ctx.translate(96,94);
  function shoot(l,size,angle,x,y){
    if(!l)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    const light=125+Math.round(126*rand());
    ctx.fillStyle='rgb('+light+','+light+','+light+')';
    ctx.strokeStyle='#766857';ctx.lineWidth=Math.max(1,size*.08);
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-size*.85);ctx.stroke();
    for(const j of [-1,1]){
      ctx.beginPath();
      ctx.moveTo(0,-size*.27);
      ctx.bezierCurveTo(j*size*.15,-size*.55,j*size*.52,-size*.36,j*size*.74,-size*.87);
      ctx.bezierCurveTo(j*size*.58,-size*.14,j*size*.3,-size*.22,0,-size*.16);
      ctx.fill();
    }
    ctx.beginPath();ctx.ellipse(0,-size*.8,size*.18,size*.56,.03,0,Math.PI*2);ctx.fill();
    if(l>1)for(let i=-1;i<=1;i++)shoot(l-1,size*(.58+.21*rand()),i*.94+rand()*.31,0,-size*.59);
    ctx.restore();
  }
  for(let i=0;i<22;i++)shoot(3,30+rand()*17,i*2.4,rand()*22-11,rand()*23-12);
  const tex=new T.CanvasTexture(c);tex.anisotropy=2;
  return tex;
}
function leafyBoughs(parts,group){
  if(!material){
    const map=leafTexture();
    material=new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.39,roughness:.93});
    material.userData.keep=true;
    geometry=new T.PlaneGeometry(1,1,3,3);
    const p=geometry.attributes.position;
    for(let i=0;i<p.count;i++)p.setZ(i,-.48*(p.getX(i)**2+p.getY(i)**2));
    geometry.computeVertexNormals();
  }
  const mesh=new T.InstancedMesh(geometry,material,parts.length),tmp=new T.Object3D();
  parts.forEach(([x,y,z,rot,size,color],i)=>{
    tmp.position.set(x,y,z);tmp.rotation.set(...rot);tmp.scale.setScalar(size);tmp.updateMatrix();
    mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,new T.Color(color));
  });
  mesh.castShadow=mesh.receiveShadow=true;
  group.add(mesh);
}
// A physical vault garden. Vegetation progresses from rust to green in the
// same order on every reload, independently of the simulation's RNG streams.
export function edenCanopy(stage,Kit){
  const k=new Kit(),rand=sequence(68488),health=stage/4,parts=[];
  const [x0,z0]=centers.junction,h0=height(x0,z0);
  for(let i=0;i<162;i++){
    const a=Math.PI*2*rand(),r=.31+.34*rand(),x=r*Math.sin(a),z=r*.82*Math.cos(a);
    if(z>.06&&Math.abs(x)<.29)continue;
    if(Math.abs(x+.79*z)<.05||Math.abs(x-.94*z)<.043)continue;
    const h=height(x+x0,z+z0)-h0,size=(.052+rand()*.1)*(1-health*.12),healthy=rand()<health;
    const crown=healthy?[0x7cae38,0xbac758,0x588541,0x749e41]:[0xdf4c28,0xcb3722,0xa62022,0xdf602b];
    k.cylinder(0x56362b,x,h+size*.34,z,size*.049,size*.8);
    for(let j=0;j<4;j++){
      const phi=a+2.4*j,p=size*(.60+j*.122),u=x+.23*size*Math.sin(phi),w=z+.23*size*Math.cos(phi);
      k.beam(0x53402b,[x,h+size*.37,z],[u,h+p,w],size*.034);
      const c=crown[Math.floor(rand()*4)];
      for(let l=0;l<3;l++){
        const q=phi+l*1.94;
        parts.push([u,h+p+l*.08*size,w,[-.54-.41*l,q,l*.67,'YXZ'],size*(.64+.39*rand()),c]);
      }
    }
  }
  const g=k.finish();leafyBoughs(parts,g);return g;
}
