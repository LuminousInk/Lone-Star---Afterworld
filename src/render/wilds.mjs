// Small pieces of the Texas landscape. Vegetation is seeded once, independently
// of campaign rolls. The road corridor stays clear even before it is explored.
import * as T from '../../vendor/three.module.min.js';
import {ground} from './geo.mjs';
import {centers,onLand,highways,dirtRoads} from './texas_mesh.mjs';
const {sin,cos,PI}=Math,TAU=2*PI;
function sequence(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function corridor(segments){
  const lines=segments.map(([[a,b],[c,d]])=>{
    const u=c-a,v=d-b;
    return [a,b,u,v,1/(u*u+v*v)];
  });
  return (x,z,radius)=>lines.some(([a,b,u,v,k])=>{
    const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)*k));
    return (x-a-u*t)**2+(z-b-v*t)**2<radius**2;
  });
}
const pavement=corridor(highways),trails=corridor(dirtRoads),towns=Object.values(centers);
function openSpace(x,z,radius){
  return !pavement(x,z,radius+.079)&&!trails(x,z,radius+.05)&&
    !towns.some(([a,b])=>(x-a)**2+(z-b)**2<(.29+radius)**2)&&onLand(x,z);
}
// An atlas of flecked small leaves and a separate bunch of bent prairie
// grass. The cutouts meet at different angles in a three-dimensional canopy.
function atlas(){
  const rand=sequence(57388),c=document.createElement('canvas');c.width=512;c.height=256;
  const ctx=c.getContext('2d');
  const tone=v=>'rgb('+v+','+v+','+v+')';
  ctx.lineCap='round';
  for(let i=0;i<90;i++){
    const a=rand()*TAU,r=86*Math.sqrt(rand());
    const x=128+r*cos(a),y=131+r*sin(a)*.81;
    ctx.beginPath();ctx.moveTo(128,198);ctx.lineTo(x,y);ctx.strokeStyle='#5a4740';ctx.lineWidth=2.3;ctx.stroke();
    const value=168+rand()*50-(y-117)*.37;
    for(let j=0;j<45;j++){
      const theta=rand()*TAU,len=rand()*23,px=x+len*sin(theta),py=y+len*cos(theta);
      ctx.fillStyle=tone(Math.round(value+rand()*68-31));
      ctx.beginPath();ctx.ellipse(px,py,2.3+rand()*4.8,5.3+rand()*7.6,theta*.9,0,TAU);ctx.fill();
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
  finish(scene,leaves){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.points,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    geo.setIndex(this.faces);geo.computeVertexNormals();
    const mat=leaves?new T.MeshLambertMaterial({map:atlas(),vertexColors:true,alphaTest:.39,side:T.DoubleSide,
      emissive:0x121205}):new T.MeshStandardMaterial({roughness:.89,metalness:.015,vertexColors:true,flatShading:true});
    const mesh=new T.Mesh(geo,mat);
    mesh.castShadow=true;mesh.receiveShadow=true;
    scene.add(mesh);
  }
}
function liveOak(solid,leaves,x,y,z,h,rand,dry){
  const phase=TAU*rand(),bark=0x5e422c;
  const palette=dry?[0x947334,0x706633,0x9f853d]:[0x667538,0x819642,0x385438,0x57682a];
  solid.trunk(x,y,z,phase,4,[[0,-h*.19,0,h*.108],[0,h*.34,0,h*.061],
    [h*.09,h*.77,-h*.059,h*.024]],bark);
  for(let j=0;j<5;j++){
    const a=phase+2.39*j,w=h*(.216+.13*rand()),dx=w*cos(a),dz=w*sin(a);
    const top=h*(.63+rand()*.162+(j===0?.18:0));
    solid.trunk(x,y,z,a,3,[[0,h*.23,0,h*.046],[dx,top,dz,h*.014]],bark);
    if(dry&&rand()<.28)continue;
    for(let i=0;i<3;i++){
      const color=palette[Math.floor(rand()*palette.length)];
      leaves.card(x+dx,y+top+h*.03*i,z+dz,a+2.08*i,-.32-.46*i,h*(.85+.3*rand()),h*(dry?.52:.69),color);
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
  const r=h*(.57+rand()*.64);
  solid.trunk(x,y,z,a,5,[[0,-h*.48,0,h,r],[0,h*.21,0,h*.91,r*.86],
    [h*.21,h*.47,h*.033,h*.64,r*.6]],colors[Math.floor(rand()*3)]);
  solid.trunk(x+h*.78,y,z-h*.44,2*a,4,[[0,-h*.26,0,h*.43],[.001,h*.19,0,h*.33]],colors[2]);
}
export function scatter(scene){
  const solid=new Batch(),cutouts=new Batch(),rand=sequence(43573);
  const counts={oaks:0,cacti:0,outcrops:0,grasses:0};
  for(let i=0;i<6600;i++){
    const x=rand()*11.2-5.6,z=rand()*10.98-5.49;
    const moisture=x+sin(z*4+x)*.32+.4*cos(7*x+z)-z*.25;
    const n=rand(),oak=moisture>1.09?n<.54:moisture>-.9?n<.21:n<.06;
    const cactus=!oak&&moisture<1.33&&n>.78;
    const h=oak?.035+rand()**2*.077:cactus?.026+.057*rand():.014+rand()**2*.045;
    if(!openSpace(x,z,h*.92))continue;
    const y=ground(x,z);
    if(oak){liveOak(solid,cutouts,x,y,z,h,rand,moisture<1.4);counts.oaks++}
    else if(cactus){pricklyPear(solid,x,y,z,h,rand);counts.cacti++}
    else if(n<.7){ledge(solid,x,y,z,h,rand);counts.outcrops++}
    const num=Math.floor(rand()*5)+1;
    for(let j=0;j<num;j++){
      const a=rand()*TAU,w=.012+rand()*.029;
      const dx=x+.066*cos(a),dz=z+.066*sin(a);
      if(!openSpace(dx,dz,w*.5))continue;
      const tint=rand()<.36?0xae873e:moisture>1.2?0x888940:0xc79f57;
      for(let k=0;k<2;k++)cutouts.card(dx,ground(dx,dz)+.25*w,dz,a+k*1.59,.27,w,w*.81,tint,true);
      counts.grasses++;
    }
  }
  solid.finish(scene,false);cutouts.finish(scene,true);return counts;
}
