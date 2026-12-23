import {PI,TAU,both,abs,cos,sin,pointAt,skin,suede,silk,hide,leather,metal,bronze,lamp,lens,iron,brass} from '../forge.mjs';
import {neck,fabric,dress,stitchLine,dart} from '../tailoring.mjs';
import {glove} from '../gauntlets.mjs';
import {armPiece} from './arms.mjs';
import {trailBoots} from './boots.mjs';
import {utility} from './belts.mjs';
import {geigerHead,kite,plum,amethyst,hemp,velvet,skinTone,lichen,trim,glow} from './geiger.mjs';
const grape=0x56213f;
function jack(k){
  const top=a=>132.51+5.98*abs(sin(2.13*a))*Math.max(0,cos(a))**2+1.56*sin(a);
  neck(k,skinTone);
  fabric(k,skinTone,skin,a=>top(a)-1.03,151,-.17);
  fabric(k,velvet,hide,96,top,.48,-PI,PI,(y,a,t)=>.11*cos(5*a+.67*y)*sin(t*PI));
  for(const s of both){
    for(const a of [.21,.55,.98,1.48,2.26,2.71]){
      const curve=y=>s*(a+.085*sin((y-97)*.107));
      dart(k,amethyst,leather,.68,curve,98,top(s*a),a===.21?.29:.164,a===.98);
    }
    const strap=[[s*13.52,140.44,7.58],dress(s*.49,136.02,1.51),dress(s*.28,131.27,1.37),
      dress(s*.1,127.07,1.48),dress(-s*.23,123.18,1.45),dress(-s*.71,118.89,1.54),dress(-s*1.38,114.12,1.31)];
    k.sweep(grape,hide,strap,1.46,.27,28,10,.31,[0,0,1]);
    k.seam(plum,silk,strap.map(q=>pointAt(q,.81,0,.25)),.114,24);
    for(let j=0;j<4;j++){
      const y=101.5+j*4.08;
      kite(k,dress(s*.31,y,1.42),.61,[0,s*.22,0]);
    }
  }
  stitchLine(k,trim,bronze,.74,-PI,PI,top,.31,95);
  // Upturned, reinforced collar. Curved edges sit clear of the mouth and nose.
  const lip=(a,t)=>{
    const w=8.11+6.83*t,front=Math.max(0,cos(a));
    return [w*sin(a),144.04+t*(11.39-5.36*front**3),(.72*w+1.51)*cos(a)-.83];
  };
  k.sheet(hemp,hide,51,8,(u,t)=>lip(u*TAU,t),null,true);
  for(let j=0;j<3;j++){
    const path=Array.from({length:44},(_,i)=>lip(i*TAU/43,.041+.47*j));
    k.seam(j===2?brass:velvet,j===2?bronze:silk,path,j===2?.23:.57,49);
  }
  for(const s of both){
    for(let i=0;i<3;i++)kite(k,lip(s*(.41+.38*i),.64),.91,[-.2,s*.64,0]);
    const p=[s*16.89,143.18,.43];
    k.at(p,[.14,.13*s,-s*.25],()=>{
      k.form(velvet,hide,[[-4.34,8.46,8.51],[-3,8.67,9.04],[.81,8.41,8.94],[4.36,6.69,6.92],[6.16,4.02,4.71],[6.71,2.11,2.64]],.91,
        (q,a,i)=>q[1]-=(i<2?1.81:.34)*cos(3*a),31);
      k.belt(trim,bronze,-1.66,8.69,9.14,1.26,0,.26,0,brass,.92);
      kite(k,[1.72*s,.41,8.81],1.76,[.13,s*.13,0]);
    });
  }
  k.chain([[-14.18,144.47,7.31],[-8.45,141.09,10.72],[0,138.73,12.52],[8.61,141.11,10.73],[14.36,144.66,7.36]],.57,brass,1.33);
  kite(k,[0,137.98,12.79],1.76);
  k.stud(glow,lens,[0,137.99,13.27],.66,.59);
  kite(k,[0,126.37,15.77],1.49);
}
function skirts(r){
  for(const s of both){
    r.panel('Hem.'+(s<0?'R':'L'),'Pelvis',[s*13,96,-6.62],k=>{
      const point=(u,t,h=0)=>{
        const a=.48+u*(PI-.426)+t*(1-u)*(.61-.22*s);
        const lower=21.57+18.4*(1-u)+7.21*cos(5.46*u+.74)+6.91*s;
        const d=t**1.38;
        const w=20.02+15.19*d+(.54+2.41*d)*cos(19.64*u-2.23*t)+h;
        return [w*s*sin(a),96.41+(lower-96.41)*t+3.6*sin(31*u)*t*t,
          (.784*w+2)*cos(a)-2.21*d-.68];
      };
      k.sheet(amethyst,suede,39,24,(u,t)=>point(s>0?1-u:u,t),(c,u,t)=>c.clone().multiplyScalar(.83+.16*cos(23*u+t)-.28*t*t));
      k.sheet(0x4b1734,silk,39,24,(u,t)=>point(s>0?u:1-u,t,-.31));
      for(let j=0;j<3;j++)k.seam(j===1?trim:plum,j===1?bronze:hide,Array.from({length:32},(_,i)=>point(j*.028,i/31,.14)),j===1?.138:.35,33);
      for(let j=0;j<4;j++)kite(k,point(.075,.09+j*.22,.57),1.39,[0,s*.87,s*.18]);
    },1.03);
    r.panel('Veil.'+(s<0?'R':'L'),'Spine',[s*11,147,-4],k=>{
      const path=(u,t,h=0)=>{
        const angle=PI/2+.18-.48*t+u*(PI/2+.51*t);
        const w=13.46+12.27*sin(t*PI*.78)+8.32*t+(1+1.49*t)*cos(21*u-4*t)+h;
        const end=57.76-20.27*u+6.14*s;
        return [s*w*sin(angle),149.83+(end-149.83)*t+t*t*(9*sin(18*u)+3.87*cos(29*u)),
          .81*w*cos(angle)-3.17-17.93*t-5.44*sin(t*PI)+1.81*sin(5*u+2*t)];
      };
      k.sheet(0x6e8c31,silk,34,23,(u,t)=>path(s>0?1-u:u,t),(c,u,t)=>c.clone().multiplyScalar(.56+.34*t+.15*cos(u*30+t)));
      for(const j of [1,2,3]){
        const line=Array.from({length:24},(_,i)=>path((j-.29)/3.36,i/23,.24));
        k.seam(0x4b6526,silk,line,.29,34);
      }
      k.seam(lichen,silk,Array.from({length:24},(_,i)=>path(0,i/23)),.56,31);
      k.seam(trim,hide,Array.from({length:35},(_,i)=>path(i/34,1)),.31,42);
      k.seam(lichen,silk,Array.from({length:35},(_,i)=>path(i/34,.96,.42)),.34,42);
      for(let i=0;i<4;i++)kite(k,path(.81,.08+.093*i,.35),1.54-i*.14,[0,s*2.76,0]);
    },.76);
  }
}
function gauntlet(k,s,a,b,fore){
  armPiece(k,a,b,d=>{
    if(fore){
      k.form(velvet,hide,[[-.22,3.23,3.41],[2.03,3.64,3.82],[6.23,3.79,4.33],[14.71,4.59,4.76],[d-4,6.14,6.31],[d+1,7.67,7.82]],.82,
        (q,a,i)=>{if(i>3)q[1]-=sin(a*3)*1.97},30);
      for(const y of [1.17,5.72,14.78,d-4.41]){
        const w=y>15?6.4:y>7?5.16:4.04;
        k.belt(y===5.72?plum:trim,y===5.72?leather:bronze,y,w,w+.33,y===5.72?2.63:1.31,.7*s,.24);
      }
      kite(k,[0,10.21,4.41],1.68);
    }else{
      k.form(skinTone,skin,[[-.91,4.41,4.67],[6.44,5.09,5.43],[15.69,5.67,5.83],[d-2.57,5.89,6.03],[d+2,4.99,5.56]],1,null,29);
      k.form(amethyst,silk,[[8,6.07,6.28],[12,6.78,6.97],[14.62,6.12,6.24],[16,6.78,6.44],[d-3,7.22,7.61],[d+1,6.49,6.8]],1,
        (q,a,i)=>q[1]+=sin(a*3+i*.27)*1.31,30);
      k.belt(velvet,leather,10.74,6.85,6.99,4.83,s*1.22,.31,0,trim);
      k.buckle([0,10.86,7.11],4.61,5.21,[0,.043,.2*s],brass);
    }
    k.oval(velvet,leather,[0,fore?d:0,0],[5.57,5.61,5.61]);
    if(!fore)k.belt(grape,hide,4.29,5.39,5.72,2.31,.45*s,.21,0,trim);
  });
}
// A glowing sample captive in a brass cage. Its scale and bracket are
// attached to the glove and move with it, even in the reduced map rig.
function sample(k){
  k.tube(iron,metal,[0,0,0],[0,-9.74,0],1.61,1.42,12);
  for(const y of [-8,-2])k.tube(brass,bronze,[0,y,0],[0,y-1,0],2.16,2.34);
  k.seam(brass,bronze,[[0,-9.45,0],[1.15,-13.43,0],[.33,-16.08,0]],.73,11);
  k.ring(brass,bronze,[0,-20.18,0],5.31,.51,1.08);
  k.ring(trim,bronze,[0,-20.26,0],4.77,.37,1.12,[0,1.27,.42]);
  k.oval(0x72e217,lens,[0,-19.94,0],[3.64,3.79,3.74]);
  for(const s of both)k.seam(glow,lamp,[[s*.51,-17.21,2.5],[s*1.51,-19.3,3.34],[s*1.01,-20.77,3.71],[0,-22.32,2.88]],.244,14);
  k.stud(0xd7ff9e,lamp,[0,-20.44,3.52],.72);
}
export function diviner(r){
  r.stance([13.34,13.73,.28],[12.91,-7.14,.12],2.49,-.021,.083);
  trailBoots(r,'witch');
  r.sculpt('Head',k=>k.at([0,164.28,1.06],[0,0,0],()=>geigerHead(k)),'Geiger lenses and cone');
  r.sculpt('Spine',jack,'Bolero and lattice');
  r.sculpt('Pelvis',k=>utility(k,'witch'),'Field case');
  skirts(r);
  for(const s of both){
    const a=[s*18.76,141.14,-.09],b=s<0?[-35.11,123.13,10.52]:[27.72,115.13,2.1];
    const c=s<0?[-38.32,144.79,23.87]:[23.03,94.44,17.94];
    r.arm(s,a,b,c,k=>gauntlet(k,s,a,b,false),k=>gauntlet(k,s,b,c,true),k=>{
      k.at(c,s<0?[-.41,.16,-2.61]:[.22,.06,-.31],()=>{
        glove(k,[0,0,0],s,{grip:s<0,c:velvet,armor:hemp});
        if(s<0)k.at([1.62,-8.23,.66],[.22,0,.31],()=>sample(k));
      });
    });
  }
  r.effects.push((t)=>{
    r.bones.get('Arm.R').o.rotation.set(-.043+.041*sin(t),0,-.06-.021*cos(t));
    r.bones.get('Forearm.R').o.rotation.x=.068*cos(t);
    r.bones.get('Hand.R').o.rotation.z=-.131+.067*sin(t);
  });
}
