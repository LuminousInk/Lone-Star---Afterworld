// Small pieces of the Texas landscape. Vegetation is seeded once, independently
// of campaign rolls. The road corridor stays clear even before it is explored.
import * as T from '../../vendor/three.module.min.js';
import {REGIONS} from '../sim/canon_texas.mjs';
import {ground,boundary,mapCanvas,trace,townScale,berths} from './geo.mjs';
import {centers,highways,dirtRoads} from './texas_mesh.mjs';
const {sin,cos,PI}=Math,TAU=2*PI;
function sequence(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const bin=(p)=>Math.floor((p+6)*4);
function corridor(segments){
  const cells=new Map();
  for(const [[a,b],[c,d]] of segments){
    const u=c-a,v=d-b,line=[a,b,u,v,1/(u*u+v*v)];
    for(let i=bin(Math.min(a,c)-.218);i<=bin(Math.max(a,c)+.218);i++)
      for(let j=bin(Math.min(b,d)-.218);j<=bin(Math.max(b,d)+.218);j++){
        const id=i+64*j;
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(line);
      }
  }
  return (x,z,radius)=>{
    const near=cells.get(bin(x)+64*bin(z));
    if(!near)return false;
    for(const [a,b,u,v,k] of near){
      const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)*k));
      const dx=x-a-u*t,dz=z-b-v*t;
      if(dx*dx+dz*dz<radius*radius)return true;
    }
    return false;
  };
}
const pavement=corridor(highways),trails=corridor(dirtRoads);
function landMask(){
  const ctx=mapCanvas(1024);
  trace(ctx,boundary);ctx.fill();
  ctx.fillStyle='black';
  const town=(x,z,r)=>{ctx.beginPath();ctx.arc(x,z,r,0,TAU);ctx.fill()};
  ctx.globalCompositeOperation='destination-out';
  for(const [key,[x,z]] of Object.entries(centers)){
    const back=!!REGIONS[key].site;
    town(x,z,(back?.149:.238)*townScale[key]);
    for(const [u,v] of berths[key])town(u,v,.119);
  }
  const map=ctx.getImageData(0,0,1024,1024).data;
  return (x,z)=>map[(Math.floor((x/11.4+.5)*1024)+Math.floor((z/11.4+.5)*1024)*1024)*4+3]===255;
}
let available;
export function isRoad(x,z,margin=0){
  return pavement(x,z,.049+margin)||trails(x,z,.017+margin);
}
export function openSpace(x,z,radius){
  available??=landMask();
  return available(x,z)&&!pavement(x,z,radius+.042)&&!trails(x,z,radius+.012);
}
// An atlas of flecked small leaves and a separate bunch of bent prairie
// grass. The cutouts meet at different angles in a three-dimensional canopy.
function atlas(){
  const rand=sequence(57388),c=document.createElement('canvas');c.width=512;c.height=256;
  const ctx=c.getContext('2d');
  const tone=v=>'rgb('+v+','+v+','+v+')';
  ctx.lineCap='round';
  // Fine outer branches cast individual leaf shadows. Concentrate the
  // darker leaves on the stems so a live oak has gaps in its silhouette.
  for(let i=0;i<32;i++){
    const a=rand()*TAU,r=(i<17?44:89)*Math.sqrt(.34+.66*rand());
    const x=128+r*cos(a),y=139+r*sin(a)*.93;
    ctx.beginPath();ctx.moveTo(129,222);ctx.quadraticCurveTo(113+x*.1,y+41,x,y);
    ctx.strokeStyle='#594a32';ctx.lineWidth=2.22;ctx.stroke();
    const value=137+rand()*49-(y-112)*.42;
    for(let j=0;j<29;j++){
      const theta=rand()*TAU,len=Math.sqrt(rand())*27,px=x+len*sin(theta),py=y+len*cos(theta)*.79;
      ctx.fillStyle=tone(Math.round(value+rand()*87-23));
      ctx.beginPath();ctx.ellipse(px,py,1.85+rand()*3.54,4.8+rand()*5.3,theta,0,TAU);ctx.fill();
    }
  }
  for(let i=0;i<115;i++){
    const x=384+(rand()-.5)*74,y=168*(1-rand())+23;
    const tx=384+(rand()-.5)*212,cx=x*.43+tx*.57;
    ctx.fillStyle=tone(Math.floor(104+151*rand()));
    ctx.beginPath();ctx.moveTo(x-5,255);ctx.quadraticCurveTo(cx-4,y+4,tx,y);
    ctx.quadraticCurveTo(cx+4,y+6,x+5,255);ctx.fill();
    if(i%7===0){
      ctx.beginPath();ctx.ellipse(tx,y,3.1,14,(tx-x)*.008,0,TAU);ctx.fill();
    }
  }
  const tex=new T.CanvasTexture(c);tex.anisotropy=2;
  return tex;
}
// One vertex buffer for solid shapes and one for the leafy cutouts. No
// per-plant scene nodes or individual shadow renders are required.
class Batch{
  points=[];colors=[];uv=[];faces=[];
  vertex(x,y,z,color,u=0,v=0){
    this.points.push(x,y,z);this.colors.push(color.r,color.g,color.b);this.uv.push(u,v);
  }
  card(x,y,z,angle,pitch,w,h,color,grass=false){
    const start=this.points.length/3,c=new T.Color(color);
    for(const b of [0,1])for(const a of [0,1]){
      const side=(a-.5)*w,up=(b-.5)*h;
      const off=up*sin(pitch);
      this.vertex(x+cos(angle)*side+sin(angle)*off,y+up*cos(pitch),z-sin(angle)*side+cos(angle)*off,
        c.clone().multiplyScalar(b?1.19:.51),a*.48+(grass?.51:.01),b*.995);
    }
    this.faces.push(start,start+1,start+3,start,start+3,start+2);
  }
  // Rings of a tapered trunk or a stack of eroded rock. Every ring holds
  // its own center and radii so the silhouette can bend with height.
  trunk(x,y,z,angle,n,rings,color){
    const start=this.points.length/3,c=new T.Color(color);
    for(let j=0;j<rings.length;j++){
      const [dx,dy,dz,w,d=w]=rings[j];
      const tint=c.clone().multiplyScalar(.54+.54*j/(rings.length-1));
      for(let i=0;i<n;i++){
        const a=angle+TAU*i/n,t=w*(1+.14*sin(4*a));
        this.vertex(x+dx+cos(a)*t,y+dy,z+dz+sin(a)*d,tint);
        const id=start+j*n+i,next=start+j*n+(i+1)%n;
        if(j)this.faces.push(id-n,id,next,next,next-n,id-n);
        if(j===rings.length-1&&i>0&&i<n-1)this.faces.push(id-i,next,id);
      }
    }
  }
  finish(scene,mat,shadow=true){
    if(!this.points.length)return;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.points,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    geo.setIndex(this.faces);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);
    mesh.castShadow=shadow;mesh.receiveShadow=true;
    scene.add(mesh);return mesh;
  }
}
function liveOak(solid,leaves,x,y,z,h,rand,dry){
  const phase=TAU*rand(),bark=0x5e422c;
  const palette=dry?[0xb17a37,0x857232,0xb39850]:[0x476841,0x8eac45,0x2e6342,0x5a7a3a];
  solid.trunk(x,y,z,phase,4,[[0,-h*.19,0,h*.108],[0,h*.34,0,h*.061],
    [h*.09,h*.77,-h*.059,h*.024]],bark);
  for(let j=0;j<5;j++){
    const a=phase+2.39*j,w=h*(.216+.13*rand()),dx=w*cos(a),dz=w*sin(a);
    const top=h*(.63+rand()*.162+(j===0?.18:0));
    solid.trunk(x,y,z,a,3,[[0,h*.23,0,h*.046],[dx,top,dz,h*.014]],bark);
    if(dry&&rand()<.28)continue;
    for(let i=0;i<3;i++){
      const color=palette[Math.floor(rand()*palette.length)];
      const pitch=-.24-.44*i,angle=a+2.08*i;
      const width=h*(.81+.23*rand());
      leaves.card(x+dx,y+top+h*.03*i,z+dz,angle,pitch,width,h*(dry?.49:.62),color);
      leaves.card(x+dx*1.52,y+top+h*.102*(i-1),z+dz*1.43,angle-.49,pitch+.17,width*.58,h*(dry?.26:.39),palette[(i+1)%palette.length]);
    }
  }
}
function pricklyPear(solid,x,y,z,h,rand){
  const a=TAU*rand();
  const pad=(cx,cy,cz,w,dy,dx,dz)=>{
    solid.trunk(x+cx,y+cy,z+cz,a,6,[[0,0,0,w*.43,w*.27],[dx*.54,dy*.51,dz*.54,w,w*.54],
      [dx,dy,dz,w*.43,w*.29]],rand()>.5?0x647635:0x72833e);
  };
  pad(0,-.002,0,h*.16,h*.49,0,0);
  for(const i of [-1,1]){
    const dx=i*h*cos(a)*.18,dz=i*h*sin(a)*.18;
    pad(0,h*.26,0,h*.145,h*.39,dx,dz);
    pad(dx,h*.6,dz,h*.12,h*.33,dx*.34,dz*.34);
    solid.trunk(x+dx*1.34,y+h*.922,z+dz*1.34,a,5,[[0,0,0,.043*h],[0,h*.082,0,h*.032]],0xcc4a31);
  }
}
function ledge(solid,x,y,z,h,rand){
  const a=rand()*TAU,red=x<-1.26||z>2.5;
  const colors=red?[0x99492c,0xc17b4a,0xac6937]:[0x776850,0x9f875e,0x695842];
  h*=.78;
  const r=h*(.68+rand()*.64);
  solid.trunk(x,y,z,a,7,[[0,-h*1.32,0,h*.77,r],[0,-h*.04,0,h,r*.97],
    [-h*.095,h*.21,0,h*.79,r*.82],[h*.12,h*.46,h*.033,h*.61,r*.6],
    [h*.16,h*(.485+.18*rand()),-.061*h,h*.27,r*.37]],colors[Math.floor(rand()*3)]);
  solid.trunk(x+h*.78,y,z-h*.44,2*a,4,[[0,-h*.96,0,h*.43],[.001,h*.19,0,h*.33]],colors[2]);
}
function pine(solid,leaves,x,y,z,h,rand){
  const angle=rand()*TAU;
  solid.trunk(x,y,z,angle,5,[[0,-h*.21,0,h*.066],[0,h*.98,0,h*.013]],0x54352a);
  const colors=[0x204439,0x2c5941,0x48704c,0x628253,0x537542];
  for(let i=0;i<5;i++){
    const w=h*(.255-.038*i),dy=h*(.35+.145*i);
    const tint=colors[i];
    solid.trunk(x,y+dy,z,angle+i,7,[[0,-h*.127,0,w*.67],[0,-h*.073,0,w],[0,h*.198,0,w*.055]],tint);
    for(let j=0;j<3;j++){
      const phi=angle+2.33*j+i*.6,r=w*.68;
      leaves.card(x+r*sin(phi),y+dy-.005,z+r*cos(phi),phi,-.71,w*1.43,w*1.5,tint);
    }
  }
}
// A two-level plant canopy. Detailed branches and swaying seed heads draw
// only in the tiles near the lens. Wide views retain matching silhouettes.
function foliageMaterial(time){
  const mat=new T.MeshLambertMaterial({map:atlas(),vertexColors:true,alphaTest:.316,side:T.DoubleSide,
    emissive:0x141607});
  mat.onBeforeCompile=shader=>{
    // Turn the leaf normals towards the sky to soften the seam where two
    // sprays intersect. Keep their individual alpha-tested silhouettes.
    shader.uniforms.elapsed=time;
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      vec3 leafUp=mat3(viewMatrix)*vec3(0.,1.,0.);
      if(vMapUv.x<.5)normal=normalize(normal*.31+leafUp*.8);`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      diffuseColor.rgb*=.86+.37*vMapUv.y;`);
    shader.vertexShader='uniform float elapsed;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float wind=sin(position.x*16.+position.z*12.+elapsed*1.5)*.55+sin(51.*position.z+elapsed*2.6)*.44;
      transformed.x+=.003*wind*uv.y;
      transformed.z+=.002*wind*uv.y; `);
  };
  mat.customProgramCacheKey=()=>'PrairieWind';
  return mat;
}
export function scatter(scene,time={value:0}){
  const rand=sequence(43573),tiles=new Map(),small=new Batch();
  const counts={oaks:0,pines:0,cacti:0,outcrops:0,grasses:0};
  const surface=new T.MeshStandardMaterial({roughness:.9,metalness:.016,vertexColors:true,flatShading:true});
  surface.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 worldRock;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworldRock=position;');
    shader.fragmentShader='varying vec3 worldRock;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 u=worldRock;
    float grain=fract(sin(dot(floor(u*381.),vec3(9.21,7.35,26.515)))*7399.);
    float stripe=sin(u.y*514.+u.x*61.+1.4*sin(58.*u.z));
    diffuseColor.rgb*=.94+.14*stripe+.315*(grain-.5);`);
  };
  const leaves=foliageMaterial(time);
  function batches(x,z){
    const span=1.02,a=Math.floor(x/span),b=Math.floor(z/span),key=a+32*b;
    if(!tiles.has(key))tiles.set(key,{solid:new Batch(),leaves:new Batch(),small:new Batch(),x:(a+.5)*span,z:(b+.5)*span});
    return tiles.get(key);
  }
  for(let i=0;i<20900;i++){
    const x=rand()*11.22-5.61,z=rand()*11.12-5.56;
    const wet=x+sin(z*4+x)*.52+.72*cos(7*x+z)-z*.21;
    const n=rand(),stand=cos(x*21+sin(z*9.4)*2)+sin(z*16+x*9.08);
    const tree=wet>1.39?n<.53+stand*.24:wet>-.94?n<.18+stand*.125:n<.042;
    const cactus=!tree&&wet<.88&&n>.77;
    const conifer=tree&&x>3.37&&rand()<.66;
    const h=tree?(.04+rand()**1.4*.081)*(conifer?1.32:1):cactus?.026+.046*rand():.013+rand()**2*.066;
    if(!openSpace(x,z,h*.39))continue;
    const y=ground(x,z),slope=Math.max(Math.abs(ground(x+.026,z)-y),Math.abs(ground(x,z+.026)-y));
    const {solid,leaves:cutouts,small:proxy}=batches(x,z);
    if(tree&&slope<.023){
      if(conifer){pine(solid,cutouts,x,y,z,h,rand);counts.pines++}
      else {liveOak(solid,cutouts,x,y,z,h,rand,wet<.6);counts.oaks++}
      const tint=conifer?0x36523a:wet<.6?0x90723c:0x537238;
      const shape=[[0,-.013,0,h*.27],[0,h*.59,0,h*(conifer?.26:.54)],[0,h,0,h*(conifer?.034:.22)]],tilt=rand()*TAU;
      proxy.trunk(x,y,z,tilt,5,shape,tint);small.trunk(x,y,z,tilt,5,shape,tint);
    }else if(cactus&&slope<.021){pricklyPear(solid,x,y,z,h,rand);counts.cacti++}
    else if(n<.56||slope>.019){ledge(solid,x,y,z,h,rand);counts.outcrops++}
    const num=Math.floor(rand()*5)+2;
    for(let j=0;j<num;j++){
      const a=rand()*TAU,w=.016+rand()*.04;
      const dx=x+.074*cos(a),dz=z+.074*sin(a);
      if(!openSpace(dx,dz,.002))continue;
      const tint=rand()<.27?0xac762f:wet>1.18?(j%2?0x778d47:0x9ba549):0xd0a252;
      const py=ground(dx,dz)+.25*w;
      for(let k=0;k<2;k++)cutouts.card(dx,py,dz,a+k*1.59,.27,w,w*.74,tint,true);
      counts.grasses++;
    }
  }
  const low=small.finish(scene,surface,false);
  for(const t of tiles.values()){
    t.wood=t.solid.finish(scene,surface);t.canopy=t.leaves.finish(scene,leaves);
    t.low=t.small.finish(scene,surface,false);delete t.small;delete t.solid;delete t.leaves;
  }
  const aim=new T.Vector3();
  function update(cam){
    const distance=cam.distance,far=distance>7.45;
    cam.camera.getWorldDirection(aim).multiplyScalar(distance).add(cam.camera.position);
    low.visible=far;
    for(const t of tiles.values()){
      const d=Math.hypot(t.x-aim.x,t.z-aim.z);
      const draw=!far&&d<(distance<2.3?1.96:Math.max(1.39,3.39-.42*distance));
      if(t.low)t.low.visible=!far&&!draw;
      if(t.wood){t.wood.visible=draw;t.wood.castShadow=d<Math.min(1.95,1.1+distance*.56)}
      if(t.canopy){t.canopy.visible=draw;t.canopy.castShadow=d<Math.min(1.59,1.05+distance*.46)}
    }
  }
  return {update,counts,dispose(){leaves.map.dispose()}};
}
