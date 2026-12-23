// A rest-space mesh per section of the articulated model. Children are
// attached at actual joint centres. The same pivots drive the game, studio
// and exported glTF animations, including swaying cloth at the rear.
import {plant} from './stride.mjs';
import {Forge,T,v,both,PI,TAU,sin,cos} from './forge.mjs';
export const cadence=1.2;
export function rig(mat,fine,style){
  const model=new T.Group(),bones=new Map(),scraps=[],effects=[];
  model.name=style.name;
  const joint=(key,parent,position,mesh=null)=>{
    const o=new T.Group(),base=bones.get(parent),origin=v(position);
    o.name=key;
    o.position.copy(origin);if(base)o.position.sub(base.origin);
    (base?.o||model).add(o);
    o.userData.pivot=position;
    bones.set(key,{origin,o});
    if(mesh)sculpt(key,mesh);return o;
  };
  function sculpt(key,draw,name=key){
    const {origin,o}=bones.get(key),k=new Forge(fine);
    k.frame.makeTranslation(-origin.x,-origin.y,-origin.z);
    draw(k);if(k.p.length===0)return;
    const piece=k.bake(mat,name+' • shell');
    o.add(piece);return piece;
  }
  function panel(name,parent,position,draw,strength=1){
    const cloth=joint(name,parent,position,draw);
    scraps.push({cloth,strength,phase:scraps.length*.937});
    return cloth;
  }
  const hips=joint('Pelvis',null,[0,92,0]);
  const chest=joint('Spine','Pelvis',[0,106,0]);
  const head=joint('Head','Spine',[0,154,1]);
  const feet=[],heavy=style.look==='halo',priest=style.look==='oracle';
  for(const s of both){
    const side=s<0?'R':'L';
    feet.push({s,thigh:joint('Thigh.'+side,'Pelvis',[s*8.74,91,0]),
      shin:joint('Shin.'+side,'Thigh.'+side,[s*10.59,49,2.6]),
      ankle:joint('Foot.'+side,'Shin.'+side,[s*11.71,10,0])});
  }
  let balance=null;
  function stance(right,left,shift=1.43,lean=.031,yaw=-.088){
    feet[0].rest=right;feet[1].rest=left;
    balance={shift,lean,yaw};
  }
  const arms=[];
  function arm(side,shoulder,elbow,wrist,upper,lower,glove){
    const prefix=side<0?'R':'L';
    const a=joint('Arm.'+prefix,'Spine',shoulder,upper);
    const b=joint('Forearm.'+prefix,'Arm.'+prefix,elbow,lower);
    const c=joint('Hand.'+prefix,'Forearm.'+prefix,wrist,glove);
    arms.push({s:side,arm:a,elbow:b,hand:c});return c;
  }
  function pose(t=0,walking=0){
    const w=Math.min(1,Math.max(0,walking)),phase=t*TAU/cadence,cycle=w*phase+(1-w)*t*PI/2;
    const u=sin(phase),breath=sin(cycle);
    const amp=heavy?.81:style.look==='warden'?.61:1;
    const turn=.11,idle=1-w,scout=style.look==='scout';
    hips.position.set(idle*(balance?.shift??1.43)-1.78*w*cos(phase),92,.24*w*u);
    hips.rotation.set(.009+.018*w,idle*(balance?.yaw??-.088)-turn*u*w,(balance?.lean??.031)*idle-w*.034*u);
    chest.rotation.set(.026+.012*breath+.024*w,.088*idle-.034*cos(cycle)+turn*1.76*w*u,-.07*idle+.023*w*u);
    head.rotation.set(.003-.022*breath+w*.033*sin(2*phase),.115+.119*sin(cycle)*amp+.073*w*u,.018+.012*breath);
    plant(hips,feet,phase,w,amp,heavy);
    for(const {s,arm,elbow,hand} of arms){
      const aiming=style.look==='mohawk'||(priest&&s<0);
      const resting=aiming?0:.015*(1-w)*sin(cycle+s);
      const swing=aiming?0:amp*w*u*s*.188;
      arm.rotation.set(swing+resting+(scout&&s<0?-.075:0),0,resting+(scout?s*.048:0));
      elbow.rotation.set(swing*.41-(scout&&s<0?.128:0),0,scout&&s>0?.13:0);
      hand.rotation.set(resting*.52,0,0);
    }
    for(const {cloth,strength,phase:q} of scraps){
      cloth.rotation.set(strength*(.025*sin(cycle+q)+w*(.128+.088*sin(phase+q))),.035*strength*cos(cycle+q),.035*strength*sin(cycle+q));
    }
    for(const fn of effects)fn(cycle,w);
    model.updateMatrixWorld();
  }
  model.userData={pose,style};
  return {model,sculpt,joint,panel,arm,bones,pose,effects,stance};
}
