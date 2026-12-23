import * as T from '../../../vendor/three.module.min.js';
import {plant} from './atelier/stride.mjs';

// The stock boots are fitted in a wider stance than the five optional
// outfits. Fit the solver to each actual sole and weight the trouser folds
// into the bend. Buckles, straps, holsters and the belt remain rigid.
const {smoothstep}=T.MathUtils;
function sole(p,first,last,z){
  const points=[];
  for(let i=first;i<last;i++){
    if(p.getY(i)<4)points.push([p.getY(i)-10,p.getZ(i)-z]);
  }
  return tilt=>{
    const c=Math.cos(tilt),s=Math.sin(tilt);
    let bottom=-100;
    for(const [y,d] of points)bottom=Math.max(bottom,d*s-y*c);
    return bottom;
  };
}
export function walker(mesh,extents,kit){
  const g=mesh.geometry,p=g.attributes.position;
  const index=new Uint16Array(4*p.count),weight=new Float32Array(4*p.count);
  const rig=new T.SkinnedMesh(g,mesh.material);
  rig.name=mesh.name;rig.userData.owned=true;rig.receiveShadow=rig.castShadow=true;
  const bones=[],legs=[];
  function joint(name,parent,x,y,z){
    const node=new T.Bone();
    node.name=name;node.position.set(x,y,z);
    if(parent)parent.add(node);else rig.add(node);
    bones.push(node);return node;
  }
  const hips=joint('Hip',null,0,92,0);
  for(let i=0;i<p.count;i++)weight[4*i]=1;
  for(const {s,first,last,shinStart,ankleStart} of extents){
    if(shinStart!==undefined){
      const leg=bones.length;
      const thigh=joint('Hip.'+s,hips,s*11.91,-1,0);
      const shin=joint('Knee.'+s,thigh,s*1.85,-42,2.62);
      const ankle=joint('Ankle.'+s,shin,s*.37,-39,-2.62);
      legs.push({s,thigh,shin,ankle,support:sole(p,ankleStart,last,0)});
      for(let i=first;i<last;i++)index[4*i]=leg+(i<shinStart?0:i<ankleStart?1:2);
      continue;
    }
    const leg=bones.length,dz=s*8,x=5;
    const thigh=joint('Hip.'+s,hips,9*s,-2,0);
    const shin=joint('Knee.'+s,thigh,s*(3+x*.62),-40.3,dz+2.7);
    const ankle=joint('Ankle.'+s,shin,s*.38*x,-39.7,-2.7);
    legs.push({s,thigh,shin,ankle,support:sole(p,first,last,dz)});
    for(let i=first;i<last;i++){
      const y=p.getY(i),j=i*4;
      const a=smoothstep(y,12,26),k=smoothstep(y,44,56),h=smoothstep(y,78,95);
      index[j+1]=leg;index[j+2]=leg+1;index[j+3]=leg+2;
      weight[j]=h;weight[j+1]=k-h;weight[j+2]=a-k;weight[j+3]=1-a;
    }
  }
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(index,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4));
  rig.bind(new T.Skeleton(bones));
  // A dynamic bound can lag the instantaneous toe position on shadow passes.
  rig.boundingSphere=new T.Sphere(new T.Vector3(0,50,0),89);
  rig.userData.move=(t,w)=>{
    const phase=t*(Math.PI*2/1.2);
    if(!w){
      hips.position.set(0,92,0);
      for(const b of bones)b.quaternion.identity();
      return hips.position;
    }
    hips.position.set(-w*1.4*Math.cos(phase),92,0);
    hips.rotation.set(0,-.086*w*Math.sin(phase),-.032*w*Math.sin(phase));
    plant(hips,legs,phase,w,kit.heavy?.74:.94,kit.heavy);
    return hips.position;
  };
  return rig;
}
