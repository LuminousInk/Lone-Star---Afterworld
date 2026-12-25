import * as T from '../../vendor/three.module.min.js';
import {centerLine,highwaySurvey} from './alignments.mjs';
import {spalling,weatherField} from './fractures.mjs';
import {clipGrid} from './patches.mjs';
import {gulfShore} from './tideline.mjs';
import {outskirts} from './horizon.mjs';
import {strata} from './strata.mjs';
import polylabel from '../../vendor/polylabel.mjs';
import rivers from '../../vendor/rivers.json';
import {contactField} from './contact.mjs';
import {ORIGINS,REGION_IDS,REGIONS,HIGHWAYS} from '../sim/canon_texas.mjs';
import {townAt} from '../sim/world.mjs';
import {boundary,centers,project,mapCanvas,trace,SIDE,ground,SEGMENTS} from './geo.mjs';
import {terrainVertex,terrainFragment,sideFragment,tableFragment} from './shaders/terrain.glsl.mjs';
import {waterVertex,gulfVertex,waterFragment} from './shaders/water.glsl.mjs';

export {centers,onLand} from './geo.mjs';
const distance=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2;
export function nearest(x,z){
  let best=null,min=Infinity;
  for(const id of REGION_IDS){
    const d=distance([x,z],centers[id]);
    if(d<min){min=d;best=id}
  }
  return best;
}
export const indexOf=id=>id?REGION_IDS.indexOf(id)+1:0;
export function regionAt(x,z){
  const bend=(p,q)=>Math.sin(q*13.4+Math.sin(p*8.1))*.018+Math.sin(q*27.8+Math.sin(p*20.2))*.010+Math.sin(q*76.7+p*28.)*.0043;
  return nearest(x+bend(x,z),z+bend(z,x));
}

// Clip the Census perimeter against each perpendicular bisector. These cells
// are used for visual land control only. Roads use the authored Texas graph.
function cell(id) {
  const c=centers[id];
  let poly=boundary.slice(0,-1);
  for(const other of REGION_IDS){
    if(other===id)continue;
    const q=centers[other],out=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      const da=distance(a,c)-distance(a,q),db=distance(b,c)-distance(b,q);
      if(da<=0)out.push(a);
      if((da<=0)!==(db<=0)){
        const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
      }
    }
    poly=out;
  }
  return poly;
}
export const cells=Object.fromEntries(REGION_IDS.map(id=>[id,cell(id)]));
export const anchors=Object.fromEntries(REGION_IDS.map(id=>[id,polylabel([cells[id]],.006)]));
export const worldPoint=(id,offset=0)=>{
  const [x,z]=centers[id];return new T.Vector3(x,ground(x,z)+offset,z);
};
function canvasTexture(ctx,nearest=false) {
  const tex=new T.CanvasTexture(ctx.canvas);tex.flipY=false;
  if(nearest){tex.minFilter=tex.magFilter=T.NearestFilter;tex.generateMipmaps=false}
  return tex;
}
// The Texas road atlas also includes the eastern branch of I-35.
// Concatenate paths in each pass to avoid adding brightness at joins.
const interstates=[...Object.values(HIGHWAYS),'waco dallas denton'].map(path=>path.split(' '));
const roadKey=(a,b)=>a<b?a+'/'+b:b+'/'+a;
const paved=new Set(interstates.flatMap(path=>path.slice(1).map((v,i)=>roadKey(path[i],v))));
const tracks=REGION_IDS.flatMap(a=>REGIONS[a].links.filter(b=>a<b&&!paved.has(roadKey(a,b))).map(b=>[a,b]));
export const arterials=interstates.flatMap(path=>path.slice(1).map((v,i)=>[centers[path[i]],centers[v]]));
// One stable meander per unpaved connection, shared by ruts and vehicles.
export function roadPoint(a,b,t){
  const reverse=a>b,key=roadKey(a,b);
  if(reverse){[a,b]=[b,a];t=1-t}
  const [x,z]=centers[a],[u,v]=centers[b],dx=u-x,dz=v-z;
  if(paved.has(key))return centerLine(a,b,centers[a],centers[b],t);
  const angle=1.12*indexOf(a)+.337*indexOf(b);
  const k=Math.sin(Math.PI*t)*(.066*Math.cos(4*t+angle)+.032*Math.sin(9*t+angle))/
    Math.max(1,Math.hypot(dx,dz));
  return [x+dx*t+dz*k,z+dz*t-dx*k];
}
export const station=highwaySurvey(new Map(Object.entries(centers).map(([id,p])=>[p,id])));
const lanes=interstates.flatMap(path=>path.slice(1).map((b,i)=>{
  const a=path[i],n=64;
  return Array.from({length:n+1},(_,j)=>roadPoint(a,b,j/n));
}));
export const highways=lanes.flatMap(list=>list.slice(1).map((p,i)=>[list[i],p]));
const routes=tracks.map(([a,b])=>Array.from({length:19},(_,i)=>roadPoint(a,b,i/18)));
export const dirtRoads=routes.flatMap(route=>route.slice(1).map((b,i)=>[route[i],b]));
function roads(ctx,paths,passes){
  ctx.beginPath();
  for(const route of paths){
    const nodes=typeof route[0]==='string'?route.map(k=>centers[k]):route;
    ctx.moveTo(...nodes[0]);
    for(let i=1;i<nodes.length;i++)ctx.lineTo(...nodes[i]);
  }
  for(const [width,value,dash] of passes){
    ctx.lineWidth=width;ctx.strokeStyle='rgb('+value+',0,0)';
    ctx.setLineDash(dash||[]);ctx.stroke();
  }
  ctx.setLineDash([]);
}
function atlasTexture(streets){
  const ctx=mapCanvas(3072);
  trace(ctx,boundary);ctx.fillStyle='black';ctx.fill();ctx.clip();
  ctx.lineJoin=ctx.lineCap='round';ctx.globalCompositeOperation='lighten';
  for(const river of Object.values(rivers))for(const line of river){
    // Rounded bends at tributaries preserve the measured centerline at scale.
    const riverPath=line.map(project);
    ctx.beginPath();ctx.moveTo(...riverPath[0]);
    for(let i=1;i<riverPath.length-1;i++){
      const [x,z]=riverPath[i],q=riverPath[i+1];ctx.quadraticCurveTo(x,z,(x+q[0])*.5,(z+q[1])*.5);
    }
    ctx.lineTo(...riverPath.at(-1));
    ctx.lineWidth=.061;ctx.shadowBlur=35;ctx.shadowColor='#00fb00';ctx.strokeStyle='#006500';ctx.stroke();
    ctx.shadowBlur=0;ctx.lineWidth=.036;ctx.strokeStyle='#006268';ctx.stroke();
    ctx.lineWidth=.0235;ctx.strokeStyle='#008cff';ctx.stroke();
  }
  roads(ctx,streets,[[.035,32],[.026,59],[.018,83],[.01,95]]);
  roads(ctx,routes,[[.041,14],[.027,26],[.019,32],[.009,21]]);
  roads(ctx,lanes,[[.10,48],[.083,64],[.072,80],[.062,94],
    [.052,108],[.034,116],[.019,128],[.005,252,[.028,.023]]]);
  return canvasTexture(ctx);
}
function shoreline(){
  const ctx=mapCanvas(1024);trace(ctx,boundary);
  ctx.globalCompositeOperation='lighter';ctx.fillStyle='black';
  ctx.fillRect(-6,-6,12,12);
  ctx.shadowBlur=47;ctx.shadowColor='#00ff00';ctx.fill();
  ctx.shadowBlur=13;ctx.shadowColor='#ff0000';ctx.fill();
  ctx.shadowBlur=0;ctx.shadowColor='transparent';ctx.fillStyle='#0000ff';ctx.fill();
  return canvasTexture(ctx);
}
function districtTexture(stamps){
  const size=1536,ctx=mapCanvas(size),edge=mapCanvas(size);
  for(const [i,id] of REGION_IDS.entries()){
    trace(ctx,cells[id]);ctx.fillStyle='rgb('+((i+1)*2)+',0,0)';ctx.fill();
    trace(edge,cells[id]);edge.shadowBlur=14;edge.shadowColor='#00ff00';edge.lineWidth=.014;edge.strokeStyle='#0045ff';edge.stroke();
  }
  // Keep IDs exact even at shared antialiased borders and encode the inner
  // bevel independently so it cannot change the owner of a pixel.
  const field=ctx.getImageData(0,0,size,size),glow=edge.getImageData(0,0,size,size);
  for(let i=0;i<field.data.length;i+=4){
    const a=glow.data[i+3]/255;
    if(field.data[i+3]&&field.data[i+3]<255||field.data[i]%2){
      const pixel=i>>>2,x=((pixel%size+.5)/size-.5)*SIDE,z=((Math.floor(pixel/size)+.5)/size-.5)*SIDE;
      field.data[i]=indexOf(nearest(x,z))*2;
    }
    field.data[i+1]=Math.min(255,glow.data[i+1]*a*2.6);
    field.data[i+2]=glow.data[i+2]*a;
    field.data[i+3]=0;
  }
  const pixels=new Uint8Array(field.data.buffer);
  weatherField(pixels,size,SIDE,stamps);
  const t=new T.DataTexture(pixels,size,size);
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  t.generateMipmaps=true;t.needsUpdate=true;return t;
}
function noiseMap(){
  const n=512,raw=new Uint8Array(n*n*4);
  let k=213771;
  const rand=()=>{k=Math.imul(1664525,k)+1013904223|0;return (k>>>0)/4294967296};
  for(let i=0;i<raw.length;i+=4){raw[i]=rand()*255;raw[i+3]=255}
  const channels=[new Float32Array(n*n),new Float32Array(n*n)];
  for(let step=64;step>=1;step/=2){
    const m=n/step,samples=Float32Array.from({length:m*m},rand);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=Math.floor(x/step),j=Math.floor(y/step),a=(i+1)%m,b=(j+1)%m,u=(x%step)/step,v=(y%step)/step;
      const value=(samples[j*m+i]*(1-u)+samples[j*m+a]*u)*(1-v)+(samples[b*m+i]*(1-u)+samples[b*m+a]*u)*v;
      channels[0][y*n+x]+=(value-.5)*(.2+step/215);
      channels[1][y*n+x]+=(value-.5)*.22;
    }
  }
  for(let i=0;i<n*n;i++)for(let c=0;c<2;c++)raw[i*4+c+1]=Math.min(255,Math.max(0,128+channels[c][i]*227));
  spalling(raw,n);
  const t=new T.DataTexture(raw,n,n);
  t.wrapT=t.wrapS=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  t.generateMipmaps=true;t.needsUpdate=true;return t;
}
function elevationMesh(){
  const g=new T.PlaneGeometry(SIDE,SIDE,SEGMENTS,SEGMENTS).rotateX(-Math.PI/2);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,ground(p.getX(i),p.getZ(i)));
  g.computeVertexNormals();
  // Cull rectangular ocean and table faces before handing them to WebGL.
  const mask=mapCanvas(512);trace(mask,boundary);mask.fill();mask.lineWidth=.23;mask.stroke();
  const pixels=mask.getImageData(0,0,512,512).data;
  const old=g.index.array,tri=[];
  for(let i=0;i<old.length;i+=3){
    const j=old[i],u=Math.floor((p.getX(j)/SIDE+.5)*511),v=Math.floor((p.getZ(j)/SIDE+.5)*511);
    if(pixels[(v*512+u)*4+3])tri.push(old[i],old[i+1],old[i+2]);
  }
  g.setIndex(tri);return g;
}
// A height reference for the dust pass. Reproject treetops and the tops
// of rocks along the view ray so the same moving veil covers their bases.
function terrainHeight(surface){
  const p=surface.attributes.position,k=SEGMENTS+1,bytes=new Uint8Array(k*k);
  for(let i=0;i<p.count;i++)bytes[i]=Math.min(255,Math.round(p.getY(i)*200));
  const ref=new T.DataTexture(bytes,k,k,T.RedFormat);
  ref.minFilter=ref.magFilter=T.LinearFilter;
  ref.needsUpdate=true;
  return ref;
}
function rim(scene) {
  const pts=[],positions=[],indices=[];
  for(let j=1;j<boundary.length;j++){
    const a=boundary[j-1],b=boundary[j],steps=Math.ceil(Math.sqrt(distance(a,b))/.021);
    for(let i=0;i<steps;i++){
      const x=T.MathUtils.lerp(a[0],b[0],i/steps),z=T.MathUtils.lerp(a[1],b[1],i/steps);
      const h=ground(x,z);
      pts.push(new T.Vector3(x,h+.005,z));positions.push(x,h,z,x,-.315,z);
    }
  }
  for(let i=0;i<pts.length;i++){
    const j=i*2,k=(i+1)%pts.length*2;indices.push(j,k,j+1,k,k+1,j+1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);
  scene.add(new T.Mesh(g,new T.ShaderMaterial({vertexShader:waterVertex,fragmentShader:sideFragment,side:T.DoubleSide})));
  const brass=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xedb064,transparent:true,depthWrite:false}));
  scene.add(brass);
  const outline=mapCanvas(1024);trace(outline,boundary);outline.shadowBlur=22;outline.shadowColor='black';
  outline.shadowOffsetY=13;outline.fillStyle='#000';outline.fill();
  const shadow=new T.Mesh(new T.PlaneGeometry(SIDE,SIDE).rotateX(-Math.PI/2),new T.MeshBasicMaterial({
    map:canvasTexture(outline),transparent:true,opacity:.9,depthWrite:false
  }));
  shadow.material.map.flipY=true;shadow.position.y=-.316;shadow.renderOrder=-3;scene.add(shadow);return brass;
}
export function makeMap(scene,stamps=[],streets=[]) {
  const atlas=atlasTexture(streets),districts=districtTexture(stamps),rough=noiseMap();
  const previous=mapCanvas(768),current=mapCanvas(768);
  const ownership=new T.DataTexture(new Uint8Array(128*4),128,1);
  const uniforms={
    ...strata(),...contactField(),shoreline:{value:shoreline()},time:{value:0},range:{value:5},parched:{value:0},evening:{value:.54},night:{value:0},torch:{value:new T.Vector4(0,0,0,0)},atlas:{value:atlas},rough:{value:rough},districts:{value:districts},
    oldVision:{value:canvasTexture(previous)},vision:{value:canvasTexture(current)},ownership:{value:ownership},
    garden:{value:new T.Vector4(...centers.junction,-1,indexOf('junction'))},
    blend:{value:1},dust:{value:0},weather:{value:0},selected:{value:0},hovered:{value:0},
    political:{value:0},accent:{value:new T.Vector3(1,.71,.24)},sun:{value:new T.Vector3(-.82,.64,-.53).normalize()}
  };
  const surface=elevationMesh(),clip=clipGrid(surface,SEGMENTS,.01);
  uniforms.dustFloor={value:terrainHeight(surface)};
  const terrain=new T.Mesh(surface,new T.ShaderMaterial({uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),...uniforms},lights:true,vertexShader:terrainVertex,fragmentShader:terrainFragment}));
  terrain.receiveShadow=true;
  scene.add(terrain);
  const sea=new T.Mesh(new T.PlaneGeometry(14,14,174,174).rotateX(-Math.PI/2).translate(8,0,7),new T.ShaderMaterial({
    uniforms,vertexShader:gulfVertex,fragmentShader:waterFragment,transparent:true,depthWrite:true}));
  sea.position.y=.0465;sea.renderOrder=-2;scene.add(sea);
  const waves=clipGrid(sea.geometry,174,.005),bank=gulfShore(scene,uniforms);
  const table=new T.Mesh(new T.PlaneGeometry(70,70).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms,vertexShader:waterVertex,fragmentShader:tableFragment}));
  table.position.y=-.32;scene.add(table);
  const brass=rim(scene),background=outskirts(scene,uniforms);
  let seenKey='',lastState=null;
  function refresh(s,ui){
    const f=s.factions[s.player],key=f.seen.join(',');
    const first=lastState!==s;
    if(first||key!==seenKey){
      if(!first)previous.putImageData(current.getImageData(0,0,768,768),0,0);
      current.fillStyle='black';current.fillRect(-6,-6,12,12);
      current.shadowBlur=20;current.shadowColor='#fff';current.fillStyle='#fff';
      for(const id of f.seen){
        trace(current,cells[id]);current.fill();
        const [x,z]=centers[id];
        current.beginPath();current.ellipse(x,z+.048,.316,.365,0,0,Math.PI*2);current.fill();
      }
      current.shadowBlur=0;
      uniforms.vision.value.needsUpdate=uniforms.oldVision.value.needsUpdate=true;
      uniforms.blend.value=first?1:0;seenKey=key;lastState=s;
    }
    uniforms.garden.value.z=f.seen.includes('junction')?(s.factions.eden?.eden||0):-1;
    uniforms.dust.value=(s.seed%193)*.31;
    const sky=ui.photo&&ui.sky||s.weather.type;
    uniforms.weather.value=+(sky==='Rad-storm');
    uniforms.parched.value=+(sky==='Drought');
    uniforms.selected.value=indexOf(ui.region);uniforms.political.value=+ui.political;
    uniforms.accent.value.set(...(ui.theme==='green'?[.12,1,.28]:ui.theme==='contrast'?[1,.94,.44]:[1,.71,.24]));
    const data=ownership.image.data;data.fill(0);
    for(const id of f.seen){
      const t=townAt(s,id);if(!t)continue;
      const color=parseInt((ORIGINS[t.owner]?.color||'#b9d6c2').slice(1),16),off=indexOf(id)*4;
      data[off]=color>>16;data[off+1]=(color>>8)&255;data[off+2]=color&255;data[off+3]=255;
    }
    ownership.needsUpdate=true;
  }
  return {terrain,uniforms,refresh,update(dt,camera){
    clip(camera);
    waves(camera,.044);
    bank(uniforms.range.value,camera);
    background(uniforms.range.value,camera);
    brass.material.opacity=T.MathUtils.smoothstep(uniforms.range.value,1.55,4.96);
    uniforms.time.value+=dt;uniforms.blend.value=Math.min(1,uniforms.blend.value+dt*1.27)}};
}
