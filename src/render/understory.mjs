// The leaf is a folded surface, not a silhouette facing the camera. Shared
// templates supply the rib, cupped edge and a different lip for each species.
import * as T from '../../vendor/three.module.min.js';
const {sin,cos,PI,pow}=Math,TAU=2*PI;
export function stream(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
const library=new Map();
function simpleBlade(kind){
  const spike=kind===1,split=kind===2,small=kind===3;
  const far=kind===4,n=far?3:small?6:spike?7:split?17:11,columns=small||far?2:4;
  const xyz=[],tex=[],indices=[],dye=[];
  for(let j=0;j<=n;j++){
    const t=j/n,angle=sin(t*PI);
    const breadth=(far?.327:spike?.12:small?.242:.247)*(.018+pow(Math.max(0,angle),spike?.78:.591))*
      (1.13-t*.37)*(split&&j%2&&j>1&&j<n-1?.592:.95+.064*sin(j*2.22));
    const y=(spike?.34:small?.37:.27)*sin(t*2.46)-.36*t*t;
    for(let i=0;i<=columns;i++){
      const a=2*i/columns-1,u=Math.abs(a);
      const x=breadth*a+.043*sin(4*t)*t-.018*t*t;
      const lip=split?.045*cos(t*18.84+2*a):.027*sin(11.2*t+a*1.5);
      xyz.push(x,y+breadth*u*(.331+lip*4.+a*.105)+lip*.214,t-u*breadth*.27);
      tex.push((a+1)*.5,t);
      const v=(.412+.437*t+.196*angle)*(u<.2?1.26:u>.9?.936:1);
      dye.push(v,v*(.881+.17*t),v*(1.01-.26*t));
      if(i&&j){
        const b=xyz.length/3-1,p=b-columns-2;
        indices.push(p,b-1,b,p,b,p+1);
      }
    }
  }
  const g=new T.BufferGeometry();
  for(const [name,a,size] of [['position',xyz,3],['color',dye,3],['uv',tex,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,size));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
function leafMaterial(time){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.644,metalness:0});
  mat.onBeforeCompile=s=>{
    s.uniforms.leafClock=time;
    s.vertexShader='uniform float leafClock; varying vec2 leafST; varying float sunFacing;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      leafST=uv;
      vec3 root=instanceMatrix[3].xyz;
      float wind=sin(leafClock*1.59+root.x*17.6-root.z*23.7)
        +.43*sin(root.z*46.13+leafClock*2.88+position.z*2.31);
      transformed.y+=wind*.036*uv.y*uv.y;
      transformed.x+=wind*.021*uv.y;
      vec3 n=normalize(mat3(instanceMatrix)*normal);
      sunFacing=.14+.86*abs(dot(n,normalize(vec3(-.83,.342,-.6))));`);
    s.fragmentShader='varying vec2 leafST;varying float sunFacing;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        float d=abs(leafST.x-.5),t=leafST.y;
        float rib=t*14.-d*(2.9+3.6*t)+d*d*2.67;
        float aa=max(.001,fwidth(leafST.x));
        float mid=1.-smoothstep(.003,.011+.42*aa,d);
        float stroke=pow(abs(cos(3.141593*rib)),14.)*(1.-d*1.79);
        float textureWeight=1.-smoothstep(.024,.146,aa);
        float ridges=.063*sin(rib*6.2831)+.17*stroke;
        float edge=smoothstep(.374,.512,d+.065*sin(t*38.43));
        diffuseColor.rgb*=1.-edge*(.151+.174*sin(t*31.67+leafST.x*.53));
        diffuseColor.rgb+=edge*vec3(.038,.008,.0005);
        float speckle=sin((t+leafST.x)*153.)*cos(93.*t-193.*leafST.x);
        diffuseColor.rgb*=1.+textureWeight*(ridges+.072*speckle);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.533,.262,.038),textureWeight*(.33*stroke+.63*mid));
        totalEmissiveRadiance+=diffuseColor.rgb*sunFacing*(.049+(gl_FrontFacing?.068:.224));
      `);
  };
  mat.customProgramCacheKey=()=> 'EdenLeaves1';
  return mat;
}
export function nursery(time){
  const buckets=[[],[],[],[]],tmp=new T.Object3D();
  function grow(kind,p,l,w,tint,angle,lift,roll=0){
    tmp.position.set(...p);tmp.scale.set(w,l,l);
    tmp.rotation.set(-lift,angle,roll,'YXZ');tmp.updateMatrix();
    buckets[kind].push([tmp.matrix.clone(),new T.Color(tint)]);
  }
  function plant(r,kind,p,radius,palette,count,tip=.48,turn=0){
    const a=r()*TAU;
    for(let i=0;i<count;i++){
      const t=i/count,phi=a+i*2.39996;
      grow(kind,p,radius*(1.2-.67*t)*(.92+r()*.293),radius*(.669+.353*r()-.24*t),palette[i%palette.length],
        phi,turn+tip*t+r()*.284,r()*.86-.43);
    }
  }
  function draw(group,shadows=true,thin=false){
    const mat=leafMaterial(time);
    buckets.forEach((bucket,i)=>{
      if(!bucket.length)return;
      const key=thin?4:i,stride=thin?2:1;
      if(!library.has(key))library.set(key,simpleBlade(key));
      const inst=new T.InstancedMesh(library.get(key),mat,Math.ceil(bucket.length/stride));
      inst.castShadow=shadows;inst.receiveShadow=true;
      for(let j=0;j<bucket.length;j+=stride){
        const [matrix,c]=bucket[j];
        inst.setMatrixAt(j/stride,thin?matrix.clone().scale(new T.Vector3(1.37,1.1,1.09)):matrix);
        inst.setColorAt(j/stride,c);
      }
      inst.name=['Wax leaf','Yucca','Serrated frond','Leaflet'][i];group.add(inst);
    });
  }
  return {grow,plant,draw};
}
