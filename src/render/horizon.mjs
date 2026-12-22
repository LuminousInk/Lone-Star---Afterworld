// Visual continuation for the road camera. This mesh never participates in
// raycasts, district lookup, orders or the strategic state. At chart scale it
// sinks through the survey table, exposing the raised, cut Texas boundary.
import * as T from '../../vendor/three.module.min.js';
import {clipGrid} from './patches.mjs';
import {SIDE,SEGMENTS,ground,boundary,mapCanvas,trace} from './geo.mjs';

const vertexShader=/* glsl */`
varying vec3 w;
varying vec3 n;
uniform float drop;
void main(){
  n=normal;
  w=position;
  w.y-=drop;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);
}`;
const fragmentShader=/* glsl */`
varying vec3 n;
varying vec3 w;
uniform vec3 sun;
uniform sampler2D rough,basin,grass,shoreline,atlas;
uniform float evening,night;
void main(){
  vec2 p=w.xz;
  vec2 uv=p/11.4+.5;
  float onMap=1.-step(.5,max(abs(uv.x-.5),abs(uv.y-.5)));
  if(texture2D(atlas,uv).a*onMap>.48)discard;
  float basinR=texture2D(basin,p*.47).r;
  vec3 marks=texture2D(rough,p*.19).rgb;
  vec3 dust=texture2D(grass,p*.84).rgb;
  float coast=texture2D(shoreline,uv).g*onMap;
  float green=smoothstep(-.6,2.87,p.x+.6*marks.b-w.y-.05*p.y);
  float shade=.57+.69*max(.0,dot(sun,normalize(n+vec3(marks.b-.5,0.,marks.g-.5)*.31)));
  vec3 stone=mix(vec3(.67,.372,.19),vec3(.41,.443,.296),green);
  stone+=.29*(basinR-.46)+.25*(dust-vec3(.52,.433,.274))+.28*(marks.b-.5);
  stone*=shade*(1.-.23*evening);
  stone=mix(stone,vec3(.31,.308,.271),.36+min(.22,length(p-cameraPosition.xz)*.028));
  stone+=vec3(.068,.061,.022)*coast;
  stone*=mix(vec3(1.),vec3(.25,.412,.59),night);
  gl_FragColor=sRGBTransferEOTF(vec4(stone,1.));
}`;

// The first ring of vertices shares the same DEM samples and grid spacing
// as the board. Spread out the last rings to cover the distant landscape.
const gutter=21, grid=SEGMENTS+2*gutter;
function axis(i){
  const j=i-gutter,d=Math.max(0,-j,j-SEGMENTS);
  return (j/SEGMENTS-.5)*SIDE+Math.sign(j-SEGMENTS*.5)*d*d*.025;
}
function relief(x,z){
  const fade=Math.max(0,Math.min(1,(Math.max(Math.abs(x),Math.abs(z))-SIDE/2)*.53));
  const ridge=.098*Math.sin(x*1.67+Math.sin(z*2.63))+.052*Math.cos(z*3.12+x*1.33);
  const hill=ground(x+.47*fade*Math.sin(z*7),z+.27*fade*Math.cos(x*8));
  const distal=.285-.055*x+ridge+.075*Math.sin(z*6.5+x);
  const y=hill*(1-fade)+fade*Math.max(.07,distal);
  const gulf=Math.min(x-1.93,z-.73-.064*Math.sin(x*5)-.041*Math.sin(x*9),x+z-4.94,Math.max(x-2.26,5.62-z)*10+.58);
  const shore=Math.max(0,Math.min(1,gulf*7+.16*Math.sin(x*11+z*18)));
  return y-.005-shore*shore*(3-2*shore)*(y+.037);
}
export function outskirts(scene,uniforms){
  const g=new T.PlaneGeometry(1,1,grid,grid),p=g.attributes.position;
  const ctx=mapCanvas(512);trace(ctx,boundary);ctx.fill();
  ctx.globalCompositeOperation='destination-out';ctx.lineWidth=.27;ctx.stroke();
  const occupied=ctx.getImageData(0,0,512,512).data;
  const tris=[];
  for(let j=0;j<=grid;j++)for(let i=0;i<=grid;i++){
    const k=i+j*(grid+1),x=axis(i),z=axis(j);
    p.setXYZ(k,x,relief(x,z),z);
    if(i===grid||j===grid)continue;
    const u=Math.floor((x/SIDE+.5)*512),v=Math.floor((z/SIDE+.5)*512);
    if(u>=0&&v>=0&&u<512&&v<512&&occupied[(v*512+u)*4+3]===255)continue;
    tris.push(k,k+grid+1,k+1,k+grid+1,k+grid+2,k+1);
  }
  g.setIndex(tris);g.computeVertexNormals();
  const clip=clipGrid(g,grid),drop={value:0};
  const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...uniforms,drop},vertexShader,fragmentShader}));
  scene.add(mesh);
  return (range,camera)=>{
    mesh.visible=range<5.68;
    if(!mesh.visible)return;
    drop.value=T.MathUtils.smoothstep(range,4.18,5.64)*2.04;
    clip(camera,-drop.value);
  };
}
