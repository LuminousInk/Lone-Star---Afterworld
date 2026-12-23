import * as T from '../../../vendor/three.module.min.js';

// Centimetres, Y up, +Z forward. The barrel and both gloves are one
// rigid frame while carrying a weapon. Solve the two independently
// measured elbows against that frame, keeping the start pose's bend.
const {sin,cos,PI,sqrt}=Math;
const v=a=>new T.Vector3(...a);
const up=new T.Vector3(0,1,0);
function chain(data,spine,bind){
  const {j,elbow,shoulder,wrist,upper,fore,glove}=data;
  const side=j>0?'.L':'.R';
  const start=v(shoulder),end=v(wrist),rest=end.clone().sub(start);
  const a=v(elbow).sub(start),b=end.clone().sub(v(elbow));
  const arm=bind(spine,'Shoulder'+side,start.clone().sub(spine.position),upper);
  const elbowJoint=bind(arm,'Elbow'+side,a,[fore]);
  const hand=bind(elbowJoint,'Wrist'+side,b,[glove]);
  const lenA=a.length(),lenB=b.length();
  const pole=a.clone().addScaledVector(rest,-a.dot(rest)/rest.lengthSq()).normalize();
  const dir=new T.Vector3(),mid=new T.Vector3(),lower=new T.Vector3();
  const elbowQ=new T.Quaternion();
  a.normalize();b.normalize();
  function solve(goal,orientation){
    dir.subVectors(goal,start);
    const distance=T.MathUtils.clamp(dir.length(),Math.abs(lenA-lenB)+.001,lenA+lenB-.001);
    dir.normalize();
    const along=(lenA*lenA-lenB*lenB+distance*distance)/(2*distance);
    const height=sqrt(Math.max(0,lenA*lenA-along*along));
    mid.copy(pole).addScaledVector(dir,-pole.dot(dir)).normalize()
      .multiplyScalar(height).addScaledVector(dir,along);
    lower.copy(dir).multiplyScalar(distance).sub(mid);
    arm.quaternion.setFromUnitVectors(a,mid.normalize());
    elbowQ.setFromUnitVectors(b,lower.normalize());
    elbowJoint.quaternion.copy(arm.quaternion).invert().multiply(elbowQ);
    hand.quaternion.copy(elbowQ).invert().multiply(orientation);
  }
  return {j,start,end,rest,arm,solve};
}

// The torso, sleeves, seal, gloves and weapon share a single draw call.
// All indices are assigned from the sculpt's exact assembly boundaries.
export function carry(mesh,articulation,kit,mount){
  const g=mesh.geometry,n=g.attributes.position.count;
  const indices=new Uint16Array(n*4),weights=new Float32Array(n*4);
  for(let i=0;i<n;i++)weights[i*4]=1;
  const shell=new T.SkinnedMesh(g,mesh.material);
  shell.name=mesh.name;shell.userData.owned=true;
  shell.receiveShadow=shell.castShadow=true;
  const bones=[];
  const bind=(parent,name,offset,spans=[])=>{
    const joint=new T.Bone();joint.name=name;joint.position.copy(offset);parent.add(joint);
    for(const [first,last] of spans)for(let i=first;i<last;i++)indices[i*4]=bones.length;
    bones.push(joint);
    return joint;
  };
  const spine=bind(shell,'Spine',new T.Vector3(0,100,0));
  shell.userData.move=fitArms(articulation,kit,spine,bind,mount);
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  shell.bind(new T.Skeleton(bones));
  g.computeBoundingSphere();shell.boundingSphere=g.boundingSphere.clone();
  shell.boundingSphere.radius+=31;
  return shell;
}

// Field characters and distant markers share this solver, including
// their two-handed grip, even though their mesh budgets differ greatly.
export function fitArms(articulation,kit,spine,bind,mount){
  const {origin,sides,gun}=articulation;
  const limbs=sides.map(s=>chain(s,spine,bind));
  mount?.(limbs[1].arm);
  const pivot=v(origin),anchor=pivot.clone().sub(spine.position);
  const weapon=gun?bind(spine,'Weapon',anchor,[gun]):null;
  const goal=new T.Vector3(),delta=new T.Vector3();
  const angle=new T.Euler(),orientation=new T.Quaternion(),wristQ=new T.Quaternion();
  const load=kit.heavy?.76:1;
  return (time,w,stance)=>{
    const idle=time*PI/2,step=time*PI/0.6,still=1-w;
    const breath=still*sin(idle),survey=still*(1-cos(idle))*.5;
    const stride=w*sin(step),lift=w*sin(step*2-.4);
    if(weapon){
      delta.set(-.61*breath+stride*1.24,breath*.84+1.7*survey+w*2.32+lift*1.16,
        .52*survey+1.47*w-.65*stride).multiplyScalar(load);
      orientation.setFromEuler(angle.set(.024*breath+.044*stride,
        load*(-.067*survey+.044*stride),load*(.019*breath+.057*survey-.039*lift+.024*w),'YXZ'));
      // A display pose specifies the frame of the rifle. Reuse both
      // elbow solvers so neither glove floats off the stock in a portrait.
      if(stance){
        delta.set(...stance.shift);
        orientation.setFromEuler(angle.set(...stance.euler,'YXZ'));
      }
      weapon.position.copy(anchor).add(delta);
      weapon.quaternion.copy(orientation);
      for(const limb of limbs){
        goal.subVectors(limb.end,pivot).applyQuaternion(orientation).add(pivot).add(delta);
        limb.solve(goal,orientation);
      }
    }else{
      for(const {j,start,rest,solve} of limbs){
        // Opposing arms swing about the shoulders. The hand on the
        // forward stroke rises towards the belt as the elbow flexes.
        const swing=load*j*(.022*breath+.43*stride);
        orientation.setFromEuler(angle.set(swing,0,.034*w*j));
        goal.copy(rest).applyQuaternion(orientation).add(start);
        goal.y+=Math.max(0,-swing)*4+.55*survey;
        wristQ.setFromAxisAngle(up,j*(.07*survey+.15*stride)).multiply(orientation);
        solve(goal,wristQ);
      }
    }
  };
}
