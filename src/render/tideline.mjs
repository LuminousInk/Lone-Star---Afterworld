// The cutaway board is still visible at strategic scale. In the road
// camera, a sloped bank and a scatter of salt-encrusted rubble meet the tide.
import * as T from '../../vendor/three.module.min.js';
import {boundary,ground} from './geo.mjs';

const vertexShader=/* glsl */`
varying vec3 world;
varying float depth;
attribute float wetness;
void main(){
  world=position;depth=wetness;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fragmentShader=/* glsl */`
varying vec3 world;
varying float depth;
uniform sampler2D gravel,basin,rough;
uniform float range,time,night;
void main(){
  vec2 p=world.xz;
  float m=texture2D(rough,p*1.38).g;
  float pebbles=texture2D(gravel,p*6.3).g;
  float base=texture2D(basin,p*1.64).r;
  float run=depth+.117*sin(m*7.+1.31*time+world.z*57.+world.x*31.);
  float wash=smoothstep(.12,.653,run);
  float foam=smoothstep(.664,.791,run)*smoothstep(.296,.62,m);
  float clods=clamp(.67*(pebbles-.431)+.318*(base-.52)+.064*(m-.5),-.195,.28);
  vec3 dry=vec3(.571,.458,.322)+clods;
  vec3 wet=vec3(.282,.245,.192)+clods*.69;
  vec3 c=mix(dry,wet,wash);
  c=mix(c,vec3(.71,.714,.668),foam);
  c*=mix(vec3(1.),vec3(.3,.431,.612),night);
  gl_FragColor=sRGBTransferEOTF(vec4(c,1.));
}`;
function geo(){
  const p=[],wet=[],faces=[],stones=[],timber=[];
  let seed=421152;
  const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
  // The outer-facing normal for a clockwise coastal segment is (dz, -dx).
  let continueRun=false,lastEnd;
  for(let i=1;i<boundary.length;i++){
    const [x,z]=boundary[i-1],[a,b]=boundary[i];
    if(Math.min(x,a)<2.16||Math.min(z,b)<.941||Math.max(z,b)>5.33){continueRun=false;continue}
    const l=Math.hypot(a-x,b-z);if(l<.00001)continue;
    const ux=(a-x)/l,uz=(b-z)/l,n=Math.ceil(l/.00833);
    for(let j=0;j<=n;j++){
      const u=x+j/n*(a-x),v=z+j/n*(b-z),y=ground(u,v);
      const extent=.0101+.016*rand()+.006*(.5+.5*Math.sin(u*16.3-v*19.31));
      const prev=p.length/3;
      const sx=u+extent*uz,sz=v-extent*ux;
      p.push(u-.004*uz,y+.00076,v+.004*ux,u,y+.0008,v,
        u+extent*.47*uz,y*.42+.0463*.58,v-extent*.47*ux,sx,.042,sz);
      wet.push(0,0,.51,1);
      if(j>0||continueRun){
        for(let k=0;k<3;k++)faces.push(prev+k-4,prev+k-3,prev+k,prev+k,prev+k-3,prev+k+1);
      }
      if(rand()<.62){
        const s=rand()*.84;
        stones.push([u+extent*s*uz,y+(.044-y)*s-.0014,v-extent*s*ux,.0015+rand()**2*.0076,rand()]);
      }
      if(rand()<.012&&(!lastEnd||Math.hypot(lastEnd[0]-u,lastEnd[1]-v)>.258)){
        lastEnd=[u,v];
        const n=2+Math.floor(rand()*5);
        for(let i=0;i<n;i++){
          const r=.036+i*.013;
          timber.push([u+r*uz,.04,v-r*ux,.0022+.0015*rand(),rand()]);
          if(rand()<.48)timber.push([u+r*uz+.018*ux,.04,v-r*ux+.018*uz,.0029,rand()]);
        }
      }
    }
    continueRun=true;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('wetness',new T.Float32BufferAttribute(wet,1));g.setIndex(faces);
  return {g,stones,timber};
}
function instances(geometry,items,posts){
  const mat=new T.MeshStandardMaterial({metalness:.037,roughness:.837,flatShading:true});
  const mesh=new T.InstancedMesh(geometry,mat,items.length),m=new T.Object3D(),c=new T.Color();
  items.forEach(([x,y,z,s,t],i)=>{
    m.position.set(x,y,z);
    if(posts){
      m.rotation.set(.43*(t-.57),i,.66*(.49-t));
      m.scale.set(s,.019+.037*t,s);
      c.setHex(i%4===0?0x673225:0x4c4033);
    }else{
      m.rotation.set(i*3,t*54.12,i*.155);
      m.scale.set(s*(.82+.88*t),s*.86,s);
      c.setHex(i%5===1?0x826b4e:i%2?0x6a5b4e:0x807d6b);
    }
    m.updateMatrix();mesh.setMatrixAt(i,m.matrix);mesh.setColorAt(i,c.multiplyScalar(.72+.44*t));
  });
  mesh.receiveShadow=true;mesh.castShadow=false;return mesh;
}
export function gulfShore(scene,uniforms){
  const {g,stones,timber}=geo(),group=new T.Group();
  const beach=new T.Mesh(g,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide}));
  const rocks=instances(new T.IcosahedronGeometry(1,0),stones,false);
  const posts=instances(new T.CylinderGeometry(.72,1,1,7),timber,true);
  group.add(beach,rocks,posts);scene.add(group);
  return (range,camera)=>{
    const p=camera.position;
    group.visible=range<5.65&&p.x>2.-range*1.43&&p.z>.9-range*1.52;
    if(!group.visible)return;
    group.position.y=-.114*T.MathUtils.smoothstep(range,4.11,5.63);
    rocks.visible=posts.visible=range<3.12;
  };
}
