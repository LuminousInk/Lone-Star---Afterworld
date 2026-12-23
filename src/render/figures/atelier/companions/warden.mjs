import {T,PI,TAU,both,sin,cos,lerp,pointAt,suede,leather,hide,metal,satin,bronze,lamp,paint,tar,iron,steel,
  edge,brass,bronzite,bone,coffee,chocolate,leatherRed,red} from '../forge.mjs';
import {glove} from '../gauntlets.mjs';
import {hub,skull} from '../armory.mjs';
import {armPiece} from './arms.mjs';
import {trailBoots} from './boots.mjs';
import {collarAndShell,pauldron,wardenHead} from './ashes.mjs';
const ironRed=0x4b3531,smoke=0x393131,mahogany=0x59352b,rust=0x8a603b,dust=0x99826b,oldGold=0xc9903d;
function habit(r){
  // A solid underskirt with separately swinging outer panels. The hem
  // sweeps out behind the ankle and leaves a walking slit in front.
  for(const s of both){
    const panel=r.panel('Habit.'+(s<0?'R':'L'),'Pelvis',[s*12,96,0],k=>{
      const position=(u,t,extra=0)=>{
        const a=PI*u+.107*t*t*(1-u);
        const texture=sin(37*u+1.1*t)+.36*cos(54*u-3*t);
        const ease=2.46*sin(PI*Math.min(.5,t)*2)+1.84*t;
        const w=17.47+15.64*t+(.41+2.12*t)*texture+extra+ease;
        const d=13.63+17.44*t+5.79*sin(t*PI)+(.68+1.78*t)*texture+extra+ease;
        const hem=84.87+3.31*sin(u*17.3)+1.07*cos(u*49)+s*.91;
        const height=98.01-hem*t+4.81*u*u*t**3;
        return [s*w*sin(a),height,d*cos(a)-1.83*t];
      };
      const detail=(c,u,t)=>c.clone().multiplyScalar(.91+.13*cos(29*u-2*t)+.079*cos(91*u+7*t)+.19*t**4);
      k.sheet(0x50423c,suede,71,29,(u,t)=>position(s>0?1-u:u,t),detail);
      for(const v of [.019,.432,.781])k.seam(tar,hide,Array.from({length:31},(_,i)=>position(v,i/30,.19)),.34,38);
      for(let i=0;i<3;i++){
        const strip=Array.from({length:62},(_,j)=>position(j/61,1-.0149*i,.13));
        k.seam(i===1?dust:smoke,i===1?suede:hide,strip,i===1?.26:.63,68);
      }
      for(let i=0;i<13;i++){
        const x=.04+.071*i,y=.57+k.rnd()*.23;
        const path=Array.from({length:11},(_,j)=>position(x+j*.0015,y+.015*j,.18));
        k.seam(i%2?0x615148:0x423635,suede,path,.156,16);
      }
    },.23);
    // On the stride, lift the leading panel with the working knee. Let it
    // fall clear of the ankle on the return rather than swinging into the shin.
    r.effects.push((t,w)=>{
      const lift=s*sin(t+.736);
      panel.rotation.x=(1-w)*panel.rotation.x-w*(.021+.304*Math.max(0,lift)+.083*Math.min(0,lift));
    });
  }
  for(const s of both)r.panel('Shoulder wrap.'+(s<0?'R':'L'),'Pelvis',[s*16,98,-2],k=>{
    const q=(u,t)=>{
      const a=.45+u*2.78+t*.44*(1-u),w=17.41+17.08*t+(.73+1.51*t)*sin(23*u+t*4.47);
      const drop=28.72+29*sin(PI*u)+14.02*u;
      return [s*w*sin(a),97-t*(drop+3.97*cos(35.76*u)+1.87*sin(46*u)+s*3.11),(.84*w+.47+4.86*sin(PI*t))*cos(a)-3.24*t];
    };
    k.sheet(smoke,suede,52,21,(u,t)=>q(s>0?1-u:u,t),(c,u,t)=>c.clone().multiplyScalar(.9+.19*sin(74*u+1.51*t)+.18*cos(23*u-8*t)));
    for(let i=0;i<21;i++){
      const u=(i+.5)/21,p=q(u,.97);
      const end=pointAt(q(u,1),s*(1.81-k.rnd()*4.6),-2.36-6.49*k.rnd(),1.5*k.rnd());
      k.sweep(i%3?smoke:0x554943,suede,[p,lerp(p,end,.56),end],[1.67,1.81,.083],.28,7,6,.82,[0,0,1]);
    }
  },.53);
}
function tokens(k){
  k.form(tar,hide,[[91.61,20.36,16.12],[94.48,20.39,16.11],[98,19.7,15.47],[100.3,18.52,14.57],[102.19,16.5,12.62]],.87,null,42);
  k.belt(tar,hide,98,20.46,16.84,7.59,.49,.33,-.6,rust);
  k.belt(mahogany,leather,95.61,21.01,17.24,4.66,-2.06,.28,-.48,bronzite);
  k.buckle([-.72,96.09,17.38],9.36,5.36,[0,0,-.21],rust);
  for(let i=0;i<3;i++)k.chain([[-19,97-i,4.31],[-14.62,93.72-3.1*i,16.45],[-4.11,91.39-3.83*i,21.87],
    [4.47,93.09-i*3.61,21.39],[14,97.63-i,14.13]],1.08,i%2?ironRed:rust,2.41);
  k.seam(mahogany,leather,[[-11.98,95.45,14.11],[-14.52,88.11,16.94],[-15.42,82.71,19.55]],.82);
  k.at([-15.21,76.13,23.41],[.21,-.26,-.24],()=>{
    skull(k,[0,0,0],[0,0,0],1.68,bone);
    k.ring(ironRed,metal,[0,1.11,0],5.89,.27,.73,[PI/2,.27,.07]);
    for(const s of both)k.stud(red,paint,[s*.42,4.9,3.48],.74,.29);
    k.plate(red,paint,[0,4.37,3.54],1.39,1.41,.21,.21,[0,0,PI/4]);
  });
  k.at([8.7,80.56,22.52],[-.273,.19,-.063],()=>{
    k.plate(coffee,hide,[0,0,0],11.51,20.18,5.4,1.28);
    k.plate(chocolate,leather,[0,-.69,1.94],11.13,19.49,4.63,1.27);
    k.plate(mahogany,hide,[0,5.89,3.57],12.16,8.34,3.08,1.43);
    for(const s of both){
      k.plate(leatherRed,hide,[3.43*s,-.62,4.98],2.14,24.18,.79,.24);
      k.buckle([3.42*s,2.82,5.56],3.14,4.61,[0,0,0],rust);
      for(let i=0;i<6;i++)k.stud(brass,bronze,[3.47*s,-1.51-i*1.5,5.36],.26);
    }
    k.stud(iron,metal,[0,.67,5.04],2.53,.76);
    for(let i=0;i<6;i++){
      const x=i*2.32-5.81,d=12.81+4.31*sin(i*1.71);
      const p=[x,-d,2.98];
      k.seam(0x40251b,leather,[[x,-9.65,2.46],[x+.62,-11.42,2.98],p],.47);
      k.ring(i%2?brass:bronzite,bronze,p,1.26,.29,1.42);
      const sign=i%2?1:-1;
      k.sweep(i%2?oldGold:0x9c351d,satin,[pointAt(p,0,-1),pointAt(p,sign*1.03,-3.11),pointAt(p,-sign*1.08,-5),
        pointAt(p,-sign*.61,-7.11),pointAt(p,sign*.98,-8.56)],[.21,1.02,1.14,.58,.01],.34,12,9,.27,[0,0,1]);
    }
  });
}
// A rigid, two-handed hold. The handle is in the same reference frame
// as the wrists while the pelvis, chest, head and skirt remain articulated.
function mace(k){
  const line=(x,y=0,z=0)=>[x,113.83+y,27.21+z];
  k.tube(iron,metal,line(-29),line(28),1.63,1.72);
  for(let i=0;i<35;i++){
    const x=-25.14+i*1.3;
    k.ring(i%3?ironRed:mahogany,leather,line(x),1.61,.36,1,[.09,PI/2+.26,.21]);
  }
  for(const x of [-29,-26,19,21,23])k.tube(x===19?edge:rust,bronze,line(x),line(x+1.24),2.48,2.43);
  k.stud(iron,metal,line(-30.63),3.29,3.58,[0,PI/2,0]);
  k.tube(tar,metal,line(22),line(37),5.07,3.02,10);
  for(let i=0;i<8;i++){
    const a=i*TAU/8;
    k.at(line(0),[a,0,0],()=>{
      const p=[[21,2.03,0],[24,7.06,0],[28,8.17,0],[36.78,4.19,0],[37.51,1.67,0]];
      k.sheet(i%2?ironRed:0x5c443b,metal,12,6,(u,t)=>{
        const z=u*3.999,j=Math.floor(z),a=lerp(p[j],p[j+1],z-j);
        return [a[0],1.61+(a[1]-1.61)*t,.06];
      });
      for(let j=0;j<4;j++)k.edge(i%2?steel:rust,metal,p[j],p[j+1],.83,.97,.31);
      k.spike([28.12,6.14,0],[28.42,9.69,0],1.31,steel);
      const q=[[20.86,2.68,0],[23.26,7.62,.76],[25.51,7.34,-.13],[26.43,9.02,.21],
        [29.91,8.42,-.58],[31.32,7.46,.77],[33.76,6.97,.03],[37.63,4.18,1.11],[39.23,1.74,0]];
      for(let j=0;j<q.length-1;j++)k.tube(i%2?0x11c4a9:0x13b3c2,lamp,q[j],q[j+1],.163,.116,6);
    });
  }
  k.spike(line(36),line(42.36),2.41,edge);
}
export function warden(r){
  r.stance([14.2,-7.21,.23],[12.28,7.71,.08],.61,.027,-.038);
  trailBoots(r,'warden');habit(r);
  r.sculpt('Head',k=>k.at([0,164.28,1.03],[0,0,0],()=>wardenHead(k)),'Salt and ash');
  r.sculpt('Pelvis',tokens,'Scored tokens');
  r.sculpt('Spine',k=>{collarAndShell(k);mace(k)},'Order plate and charged mace');
  const hold=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,-1,0),new T.Vector3(0,0,-1),new T.Vector3(1,0,0)));
  for(const s of both){
    const a=[s*18.94,141.46,.27],b=[s*27.04,115.44,2.7],c=[s*14.6,113.83-s*1.81,18.57];
    const arm=(upper)=>k=>armPiece(k,upper?a:b,upper?b:c,d=>{
      k.tube(tar,leather,[0,0,0],[0,d,0],upper?6.24:4.73,upper?6.62:5.91,20);
      k.oval(ironRed,metal,[0,d,0],[6.36,6.21,6.43]);
      for(let i=0;i<5;i++){
        const y=.63+i*d*.19,w=(upper?6.17:4.84)+i*(upper?.21:.51);
        k.form(upper||s>0?smoke:0x9d9083,metal,[[y,w+.27,w+.21],[y+.63,w+.47,w+.46],[y+d*.23,w+.26,w+.31]],.88,null,24,false);
        k.belt(i%2?rust:ironRed,satin,y+.52,w+.41,w+.48,1.12,.04,.16);
      }
      if(!upper)hub(k,[s*5.91,d-1.17,0],2.93,[0,s*PI/2,0],iron,brass);
    });
    r.arm(s,a,b,c,k=>{arm(true)(k);pauldron(k,s,a)},arm(false),k=>{
      k.at(c,hold,()=>glove(k,[0,0,0],s,{grip:true,c:mahogany,armor:ironRed}));
    });
  }
  r.effects.push(()=>{
    for(const joint of ['Arm','Forearm','Hand'])for(const side of ['L','R'])r.bones.get(joint+'.'+side).o.rotation.set(0,0,0);
  });
}
