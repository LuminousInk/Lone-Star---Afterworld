import * as T from '../vendor/three.module.min.js';
import {boundary, SIDE, height, mapCanvas, trace} from '../src/render/geo.mjs';
const renderer=new T.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
document.body.append(renderer.domElement);
const camera=new T.PerspectiveCamera(40,innerWidth/innerHeight,.05,100);
camera.position.set(.15,12.1,9.2);
camera.lookAt(0,0,.5);
const scene=new T.Scene();
scene.background=new T.Color(0x151c1e);
const grid=new T.GridHelper(48,64,0x374243,0x242f30);
grid.position.y=-.33;
scene.add(grid);
const ctx=mapCanvas();
trace(ctx,boundary);
ctx.fillStyle='#fff';ctx.fill();
const mask=new T.CanvasTexture(ctx.canvas);
mask.flipY=false;
const geometry=new T.PlaneGeometry(SIDE,SIDE,210,210).rotateX(-Math.PI/2);
const p=geometry.attributes.position;
for(let i=0;i<p.count;i++) p.setY(i,height(p.getX(i),p.getZ(i)));
geometry.computeVertexNormals();
const selected={value:new T.Vector2(2.5,-1.5)},time={value:0};
const common=`
  varying vec3 wp;
  varying vec3 n;
  uniform sampler2D mask;
  uniform vec2 selected;
  uniform float t;
`;
const mesh=new T.Mesh(geometry,new T.ShaderMaterial({
  uniforms:{mask:{value:mask},selected,t:time},
  vertexShader:common+`
    void main(){ wp=position; n=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:common+`
    float noise(vec2 uv){
      vec2 p=floor(uv);vec2 f=fract(uv);f=f*f*(3.-2.*f);
      vec4 q=fract(sin(dot(p,vec2(41.,289.))+vec4(0.,41.,289.,330.))*40753.21);
      return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);
    }
    void main(){
      vec2 uv=wp.xz/11.4+.5;
      if(texture2D(mask,uv).r<.45) discard;
      float sun=clamp(dot(normalize(n),normalize(vec3(-.7,.48,-.5))),0.,1.);
      vec3 col=mix(vec3(.34,.38,.21),vec3(.85,.5,.23),smoothstep(.04,.6,wp.y));
      col*=.58+.72*sun;
      float d=distance(wp.xz,selected);
      vec2 st=wp.xz*1.85+vec2(t*.07,0.);
      float cloud=noise(st)*.6+noise(st*3.)*.25+noise(st*7.)*.15;
      col=mix(col,vec3(.66,.54,.4)*cloud,smoothstep(.85,1.8,d+cloud*.7)*.72);
      col+=vec3(1.,.72,.3)*exp(-abs(d-.88)*60.);
      gl_FragColor=vec4(col,1.);
    }`
}));
scene.add(mesh);
const outline=new T.BufferGeometry().setFromPoints(boundary.map(([x,z])=>new T.Vector3(x,height(x,z)+.02,z)));
scene.add(new T.Line(outline,new T.LineBasicMaterial({color:0xffbc5c})));
const ray=new T.Raycaster();
const gl=renderer.getContext();
window.proof={webgl2:gl instanceof WebGL2RenderingContext, renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),clicks:0,highlight:selected.value.toArray()};
renderer.domElement.onclick=e=>{
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);
  const hit=ray.intersectObject(mesh)[0];
  if(hit){
    const {x,z}=hit.point;trace(ctx,boundary);
    if(!ctx.isPointInPath((x/SIDE+.5)*1024,(z/SIDE+.5)*1024))return;
    selected.value.set(x,z);
    window.proof.highlight=[x,z];window.proof.clicks++;
  }
};
renderer.setAnimationLoop(ms=>{time.value=ms*.001;renderer.render(scene,camera);window.proof.glError=gl.getError()});
