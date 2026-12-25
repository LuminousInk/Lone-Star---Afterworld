// Small pieces of the Texas landscape. Vegetation is seeded once, independently
// of campaign rolls. The road corridor stays clear even before it is explored.
import * as T from '../../vendor/three.module.min.js';
import {images} from './images.mjs';
import chaparral from '../../vendor/terrain/chaparral.webp';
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
export function unoccupied(x,z){
  available??=landMask();
  return available(x,z);
}
export function openSpace(x,z,radius){
  return unoccupied(x,z)&&!pavement(x,z,radius+.042)&&!trails(x,z,radius+.012);
}
// The four quadrants contain a surviving mesquite, dry bunch grass,
// bare twigs and pine needles. Each joins a physical branch or tussock.
function atlas(){
  const tex=images.load(chaparral);
  tex.anisotropy=2;
  return tex;
}
// One vertex buffer for solid shapes and one for the leafy cutouts. No
// per-plant scene nodes or individual shadow renders are required.
class Batch{
  points=[];colors=[];uv=[];faces=[];
  vertex(x,y,z,color,u=0,v=0){
    this.points.push(x,y,z);this.colors.push(color.r,color.g,color.b);this.uv.push(u,v);
  }
  card(x,y,z,angle,pitch,w,h,color,tile=0){
    const start=this.points.length/3,c=new T.Color(color);
    for(const b of [0,1])for(const a of [0,1]){
      const side=(a-.5)*w,up=(b-.5)*h;
      const off=up*sin(pitch);
      this.vertex(x+cos(angle)*side+sin(angle)*off,y+up*cos(pitch),z-sin(angle)*side+cos(angle)*off,
        c.clone().multiplyScalar(b?1.21:.58),
        a*.494+(tile%2?.503:.003),b*.494+(tile>1?.003:.503));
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
// Bent, tapered snags with exposed roots, a broken leader and small
// asymmetric forks. A little foliage survives on the leeward branches.
function mesquite(solid,leaves,x,y,z,h,rand,burned,alive){
  const phase=TAU*rand(),extent=.1+.21*rand(),u=h*cos(phase)*extent,v=h*sin(phase)*extent;
  const bark=burned?0x3f332b:alive?0x64503b:0x827261;
  const palette=alive?[0x787a48,0x8b844b,0x5c6948,0x68704b]:[0x87724a,0x977c4e,0x9c865b];
  const top=h*(.75+rand()*.30),fat=h*(.032+.012*rand());
  const wood=burned?0x392c25:0x66523a;
  solid.trunk(x,y,z,phase,5,[[0,-h*.16,0,fat*1.86],[0,h*.123,0,fat*1.08],
    [u*.26,top*.369,v*.29,fat*.82],[u*.87,top*.608,v*.73,fat*.56],
    [u*.79,top*.82,v*.79,fat*.32],[u*1.25,top,v*1.23,fat*.111]],bark);
  for(let j=0;j<4;j++){
    const a=phase+2.3999*j,dx=h*cos(a),dz=h*sin(a);
    const s=.13+.183*j+rand()*.087,w=(.178+.244*rand())*(1.16-s*.56),sway=rand()-.4;
    const tx=u*s+dx*w,tz=v*s+dz*w,ty=top*s+h*(.14+.288*rand());
    const base=top*s;
    solid.trunk(x,y,z,a,4,[[u*s,base,v*s,fat*(.58-.31*s)],
      [tx*.62+dz*sway*.095,base+(ty-base)*.26,tz*.59-dx*sway*.124,fat*.29],
      [tx,ty,tz,fat*.088]],bark);
    const twig=a+.627+rand()*.93,tw=.07+.12*rand();
    solid.trunk(x,y,z,twig,3,[[tx*.69,base+(ty-base)*.49,tz*.69,fat*.22],
      [tx+h*tw*cos(twig),ty+.066*h,tz+h*tw*sin(twig),fat*.043]],wood);
    if(burned&&rand()<.53)continue;
    const live=alive&&rand()>.22,card=live?0:2;
    const tint=live?palette[Math.floor(rand()*palette.length)]:burned?0x43362d:0x78634a;
    const size=h*(live?.745:.473)*(.59+.54*rand());
    // The lowest vertex of each cutting sits at the start of its last fork.
    for(let i=0;i<(live?3:2);i++){
      const theta=a+1.76*i,pitch=(live?.81:.31)*(.56+rand()*.71);
      leaves.card(x+tx*.954,y+ty+.04*h,z+tz*.959,theta,pitch,size,size*(live?.83:.91),tint,card);
    }
  }
  if(!burned){
    leaves.card(x+u,y+top,z+v,phase,.43,h*.56,h*.62,alive?palette[2]:0x8a755c,alive?0:2);
  }
}
function pricklyPear(solid,x,y,z,h,rand){
  const a=TAU*rand();
  const pad=(cx,cy,cz,w,dy,dx,dz)=>{
    solid.trunk(x+cx,y+cy,z+cz,a,6,[[0,0,0,w*.43,w*.27],[dx*.54,dy*.51,dz*.54,w,w*.54],
      [dx,dy,dz,w*.43,w*.29]],rand()>.5?0x666542:0x808056);
  };
  pad(0,-.002,0,h*.16,h*.49,0,0);
  for(const i of [-1,1]){
    const dx=i*h*cos(a)*.18,dz=i*h*sin(a)*.18;
    pad(0,h*.26,0,h*.145,h*.39,dx,dz);
    pad(dx,h*.6,dz,h*.12,h*.33,dx*.34,dz*.34);
    solid.trunk(x+dx*1.34,y+h*.922,z+dz*1.34,a,5,[[0,0,0,.043*h],[0,h*.082,0,h*.032]],0xa74328);
  }
}
function ledge(solid,x,y,z,h,rand){
  const a=rand()*TAU,red=x<-1.26||z>2.5;
  const colors=red?[0x875436,0xb9855f,0x946548]:[0x776556,0x9a8466,0x665346];
  h*=.57;
  const r=h*(.68+rand()*.64);
  solid.trunk(x,y,z,a,7,[[0,-h*1.32,0,h*.77,r],[0,-h*.04,0,h,r*.97],
    [-h*.095,h*.21,0,h*.79,r*.82],[h*.12,h*.46,h*.033,h*.61,r*.6],
    [h*.16,h*(.485+.18*rand()),-.061*h,h*.27,r*.37]],colors[Math.floor(rand()*3)]);
  solid.trunk(x+h*.78,y,z-h*.44,2*a,4,[[0,-h*.96,0,h*.43],[.001,h*.19,0,h*.33]],colors[2]);
}
function pine(solid,leaves,x,y,z,h,rand,alive){
  const angle=rand()*TAU;
  const bark=alive?0x624635:0x483a31;
  const u=h*.061*cos(angle),v=h*.054*sin(angle);
  solid.trunk(x,y,z,angle,5,[[0,-h*.21,0,h*.047],[u*.22,h*.54,v*.22,h*.022],[u,h*1.024,v,h*.0036]],bark);
  const colors=[0x414c31,0x555736,0x5c6145,0x727355,0x727650];
  for(let i=0;i<6;i++){
    const w=h*(.242-.028*i),dy=h*(.292+.125*i);
    for(let j=0;j<3;j++){
      const phi=angle+2.16*j+i*.73,r=w*(.62+.44*rand());
      const rx=r*sin(phi),rz=r*cos(phi);
      solid.trunk(x,y,z,phi,3,[[u*i*.112,dy,v*i*.112,h*(.01-.0008*i)],
        [u*i*.112+rx,dy+w*.036,rz+v*i*.112,h*.0018]],bark);
      if(alive&&i>0)leaves.card(x+rx*.81,y+dy,z+rz*.81,phi,1.03,w*1.46,w*1.88,colors[i-1],3);
    }
  }
}
// A two-level plant canopy. Detailed branches and swaying seed heads draw
// only in the tiles near the lens. Wide views retain matching silhouettes.
function foliageMaterial(time){
  const mat=new T.MeshLambertMaterial({map:atlas(),vertexColors:true,alphaTest:.239,side:T.DoubleSide,
    emissive:0x0c0905});
  mat.onBeforeCompile=shader=>{
    // Turn the leaf normals towards the sky to soften the seam where two
    // sprays intersect. Keep their individual alpha-tested silhouettes.
    shader.uniforms.elapsed=time;
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      vec3 leafUp=mat3(viewMatrix)*vec3(0.,1.,0.);
      normal=normalize(normal*.46+leafUp*.741);`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      diffuseColor.rgb*=.86+.57*fract(vMapUv.y*2.);`);
    shader.vertexShader='uniform float elapsed;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float wind=sin(position.x*16.+position.z*12.+elapsed*1.5)*.55+sin(51.*position.z+elapsed*2.6)*.44;
      transformed.x+=.00116*wind*fract(uv.y*2.);
      transformed.z+=.00087*wind*fract(uv.y*2.); `);
  };
  mat.customProgramCacheKey=()=>'PrairieWind';
  return mat;
}
export function scatter(scene,time={value:0},rock,building){
  const rand=sequence(43573),tiles=new Map(),small=new Batch();
  const counts={oaks:0,pines:0,cacti:0,outcrops:0,grasses:0,snags:0};
  const surface=new T.MeshStandardMaterial({roughness:.9,metalness:.016,vertexColors:true,flatShading:true});
  surface.onBeforeCompile=shader=>{
    shader.uniforms.striations=rock;
    shader.vertexShader='varying vec3 worldRock;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworldRock=position;');
    shader.fragmentShader='uniform sampler2D striations; varying vec3 worldRock;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 u=worldRock;
    float grain=fract(sin(dot(floor(u*381.),vec3(9.21,7.35,26.515)))*7399.);
    float stripe=sin(u.y*514.+u.x*61.+1.4*sin(58.*u.z));
    vec3 local=texture2D(striations,vec2(u.x+u.z*.543,u.y+.31*u.z)*8.1).rgb;
    diffuseColor.rgb*=.904+.079*stripe+.214*(grain-.5)+1.77*(local.g-.182);`);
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
    const h=tree?(.033+rand()**1.4*.072)*(conifer?1.42:1):cactus?.026+.046*rand():.013+rand()**2*.066;
    if(!openSpace(x,z,h*.39)||building?.(x,z,h*.17))continue;
    const y=ground(x,z),slope=Math.max(Math.abs(ground(x+.026,z)-y),Math.abs(ground(x,z+.026)-y));
    const {solid,leaves:cutouts,small:proxy}=batches(x,z);
    if(tree&&slope<.023){
      const twigs=sequence(i*711181+928454);
      const oasis=sin(x*6.3+sin(z*21.)*.46)+cos(z*7.9+x*8.47);
      const alive=twigs()<Math.max(.018,Math.min(.65,.094+.051*wet+.22*oasis));
      const burned=!alive&&twigs()<.58-.24*oasis;
      if(!alive)counts.snags++;
      if(conifer){pine(solid,cutouts,x,y,z,h,twigs,alive);counts.pines++}
      else {mesquite(solid,cutouts,x,y,z,h,twigs,burned,alive);counts.oaks++}
      const tint=alive?(conifer?0x4b503e:0x716d4a):burned?0x473b32:0x775d41;
      // Retain the ragged outline in the distance. No faceted placeholder crowns.
      const tile=alive?(conifer?3:0):2,tilt=rand()*TAU;
      for(const batch of [proxy,small])for(let j=0;j<2;j++)
        batch.card(x,y+h*.54,z,tilt+j*1.54,.21+.36*j,h*(conifer?.672:1.02),h*1.23,tint,tile);
    }else if(cactus&&slope<.021){pricklyPear(solid,x,y,z,h,rand);counts.cacti++}
    else if(n<.56||slope>.019){ledge(solid,x,y,z,h,rand);counts.outcrops++}
    const num=Math.floor(rand()*5)+2;
    for(let j=0;j<num;j++){
      const a=rand()*TAU,w=.011+rand()*.028;
      const dx=x+.074*cos(a),dz=z+.074*sin(a);
      if(!openSpace(dx,dz,.002))continue;
      const tint=rand()<.27?0x967445:wet>1.18?(j%2?0x86734d:0xaaa068):0xc9a774;
      const py=ground(dx,dz)+.25*w;
      for(let k=0;k<2;k++)cutouts.card(dx,py,dz,a+k*1.59,.198,w,w*.74,tint,1);
      counts.grasses++;
    }
  }
  const low=small.finish(scene,leaves,false);
  for(const t of tiles.values()){
    t.wood=t.solid.finish(scene,surface);t.canopy=t.leaves.finish(scene,leaves);
    t.low=t.small.finish(scene,leaves,false);delete t.small;delete t.solid;delete t.leaves;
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
