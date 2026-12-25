// A fixed palate and temple, independent lower jaw, rolling upper lip,
// orbital shelf and the gaze. These frames are shared by the tabletop
// and the closer negative. Reweigh after changing the skin tessellation.
import * as T from '../../../vendor/three.module.min.js';
const {sin,cos,abs,exp}=Math;
const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
const falloff=(x,d)=>exp(-((x/d)**2));
export function expressionWeights(p,features,face=features.face){
  const n=p.length/3,delta=face-features.face;
  const indices=new Uint16Array(n*4),weights=new Float32Array(n*4);
  for(let i=0;i<n;i++){
    const x=p[i*3],y=p[i*3+1],z=p[i*3+2],a=abs(x),slot=i*4;
    let joint=0,influence=0;
    if(i<face){
      if(y<-8.491){
        joint=1;influence=smooth((-y-8.491)/1.309)*smooth((z+2.54)/9.473)*smooth((y+17.62)/4.289);
      }else if(y<-3.94){
        joint=2;influence=.984*falloff(y+6.94,1.479)*falloff(a-2.114,2.734)*smooth((z-6.92)/4.341);
      }else if(y>-.198){
        joint=3;influence=falloff(y-1.011,1.332)*falloff(a-3.621,2.337)*smooth((z-6.951)/4);
      }
    }else{
      const h=i-delta;
      const {eyes,upper,lower}=features;
      if(eyes.some(([lo,hi])=>lo<=h&&h<hi)){joint=4;influence=1}
      else if(h>=lower[0]&&h<lower[2]){joint=1;influence=h<lower[1]?1:1-.46*smooth((a-3.361)/2.241)}
      else if(h>=upper[1]&&h<upper[2]){joint=2;influence=1-.88*smooth((a-3.591)/2.043)}
      else if(h<features.mouth&&y>.013&&a<6.921){joint=3;influence=.72}
    }
    indices[slot]=joint;
    weights[slot]=influence;
    weights[slot+1]=1-influence;
  }
  return {indices,weights};
}

export function expressions(mesh,features){
  if(!features)return mesh;
  const g=mesh.geometry;
  const {indices,weights}=expressionWeights(g.attributes.position.array,features);
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const face=new T.SkinnedMesh(g,mesh.material);
  face.castShadow=face.receiveShadow=true;
  face.userData.owned=true;
  face.name=mesh.name;
  face.userData.features=features;
  const bone=(name,x=0,y=0,z=0)=>{
    const pivot=new T.Bone();
    pivot.name=name;pivot.position.set(x,y,z);face.add(pivot);return pivot;
  };
  const base=bone('Temple'),jaw=bone('Mandible',0,-4.97,0),lip=bone('Upper lip'),
    brow=bone('Brow'),gaze=bone('Eyes');
  face.bind(new T.Skeleton([base,jaw,lip,brow,gaze]));
  face.boundingSphere=g.boundingSphere.clone();face.boundingSphere.radius+=1.16;
  face.userData.expression=(open=0,sneer=0,squint=0,pan=0,nod=0)=>{
    // Keep both rows in contact as the masseter tenses.
    jaw.rotation.x=.0037*open;
    jaw.position.z=.044*open;
    lip.position.y=.268*sneer;lip.rotation.z=-.028*sneer;
    brow.position.y=-.184*squint;
    gaze.position.x=.147*pan;gaze.position.y=nod*.096;
    gaze.position.z=-.017*pan*pan;
  };
  face.userData.look=(t,w,march=1.2,continuous=false)=>{
    const phase=Math.PI*t*.5;
    // The march is shorter than a watch cycle. Blend the individual
    // joint channels rather than accelerating the idle eye sweep. A film
    // shot can hold a longer glance across any number of strides.
    const q=continuous?0:w,rest=1-q,stride=2*Math.PI*t/march;
    face.userData.expression(.196+.177*sin(phase)*rest+.093*w+.066*sin(stride)*q,
      .204+.181*cos(phase)*rest+.067*cos(stride)*q,
      .474+.216*cos(2*phase)*rest+.087*cos(2*stride)*q,
      -.86*Math.tanh(4*sin(phase-.17))*rest-.17*sin(stride-.22)*q,
      .231*cos(phase)*rest+.112*cos(stride*2)*q);
  };
  return face;
}
