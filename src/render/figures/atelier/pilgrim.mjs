// Two asymmetrical arms. The right closes around the haft, the left
// terminates in five individually pivoted mechanical fingers.
import {sin,cos,v,both,pointAt,lerp,axis,skin,leather,hide,cloth,metal,satin,bronze,rubber,lens,black,tar,coffee,
  jet,iron,edge,gold,brass,bronzite,oxblood,ivory} from './forge.mjs';
import {hub,cylinderPack} from './armory.mjs';
import {linen,shade,pale} from './swathe.mjs';
import {staff} from './lampstaff.mjs';
const gunmetal=0x44342d,cast=0x64442e;
function sleeve(k,s,a,b){
  const h=v(a).distanceTo(v(b));
  k.at(b,axis(b,a),()=>{
    k.form(pale,skin,[[-1.33,3.21,3.52],[1.71,3.61,3.73],[5.67,4.11,4.34],[9.45,4.81,5.07],
      [h-7.66,4.97,5.37],[h-3.76,5.14,5.27],[h,4.93,4.22]],1,null,24);
    for(let i=0;i<4;i++)k.belt(i%2?0xe8e2d6:linen,cloth,h-11.04+i*2.27,5.3+.11*i,5.44+.12*i,2.82,
      .72-.46*i,.18,.05,shade,.948);
    k.belt(coffee,hide,h-12.78,5.36,5.49,2.93,.16,.23,0,brass,.95);
    k.buckle([.61,h-12.84,5.72],3.09,2.59,[0,.11,.19],brass);
    k.oval(jet,leather,[0,.61,0],[5.31,5.03,5.28]);
    for(let i=0;i<4;i++){
      k.tube(i===3?brass:gunmetal,i===3?bronze:metal,[0,1.24+i*1.16,0],[0,2.21+i*1.16,0],5.16-.06*i,5.23-.04*i);
    }
    hub(k,[s*4.33,.03,.17],3.94,[0,s*1.31,0],gunmetal,brass);
    if(s>0){
      k.plate(gunmetal,metal,[.21,5.91,4.47],6.19,7.41,3.38,.53);
      k.stud(iron,metal,[.27,5.87,6.14],2.31);
      k.ring(brass,bronze,[.27,5.87,6.62],1.84,.27);
      for(const j of both)k.cable([[j*2.93,3.81,3.44],[j*3.57,7.91,4.09],[j*3.36,11.94,3.63]],.53,tar,bronzite,.72);
    }
  });
}
function vambrace(k,s,b,d){
  const h=v(b).distanceTo(v(d));
  k.at(d,axis(d,b),()=>{
    k.tube(black,rubber,[0,-1.82,0],[0,h+1.87,0],3.03,4.32);
    k.form(gunmetal,metal,[[1.19,3.15,3.33],[3.77,3.79,3.99],[11.61,4.47,5.16],[h-7.04,5.29,5.41],
      [h-3.47,5.93,5.38],[h-.56,4.36,4.72]],.82,null,27);
    for(let i=0;i<6;i++){
      const y=4.12+i*(h-8)/6,r=3.91+i*.34;
      k.belt(i%2?jet:cast,satin,y,r,r+.32,1.36,.78-.14*i,.27,.11,i===3?brass:iron);
    }
    for(const j of both){
      cylinderPack(k,[j*2.91,2.32,-2.03],[j*4.36,h-4.34,-3.48],1.14,iron);
      k.cable([[j*2.56,-.77,1.87],[j*3.84,7.19,2.34],[j*4.38,h-6.19,3.4],[j*2.3,h+1,1.93]],.61,black,bronzite,1.1);
    }
    k.plate(black,metal,[.07,h*.57,4.54],5.29,h-.94,1.94,1.04,[-.087,0,0]);
    k.plate(gunmetal,satin,[.17,h*.57,5.22],4.27,h-3.17,.96,.56,[-.087,0,.06]);
    for(let j=0;j<7;j++)k.plate(j===3?brass:jet,metal,[.13,5.69+j*1.44,5.31+.127*j],3.23,.64,.63,.03);
    hub(k,[0,h-4.7,6.09],3.21,[.066,.07,.17],cast,brass);
    for(const y of [.32,1.74,h-2.14]){
      const r=y<4?3.89:6.23;
      k.tube(y===.32?brass:iron,satin,[0,y-.61,0],[0,y+.6,0],r,r-.11,25);
    }
    if(s<0){
      for(let i=0;i<3;i++)k.belt(i%2?linen:ivory,cloth,10.1+2.21*i,5.39+i*.14,5.93+i*.22,2.54,-1.04,.26,0,shade);
    }
  });
}
function palm(k,p){
  k.at(p,[-.21,-.28,.17],()=>{
    k.oval(black,rubber,[0,0,0],[3.07,3.01,3.33]);
    k.form(jet,leather,[[-.72,2.41,2.57],[1.47,3.19,2.11],[4.66,4.51,2.19],[7.24,4.43,2.14],[8.33,3.72,1.64]],.83);
    k.plate(gunmetal,satin,[.07,4.57,-1.74],8.23,6.27,1.18,.57);
    for(let i=-1;i<=1;i++)k.plate(iron,metal,[i*2.07,4.01,2.11],1.69,5.81,.81,.34,[-.08,.02,-.11*i]);
    k.ring(brass,bronze,[0,4.71,2.37],1.77,.31);
    k.stud(oxblood,lens,[0,4.72,2.57],1.41,.62);
    for(const i of [-1.5,-.5,.5,1.5]){
      k.tube(bronzite,metal,[i*1.46,2.83,-2.14],[i*1.96,7.36,-2.63],.37);
    }
  });
}
function finger(k,p,i){
  const f=i===4,l=[9.41,10.57,9.51,7.33,7.51][i],s=(i-1.51)*.89;
  const q=f?[[0,0,0],[-2.44,.82,1.21],[-4.11,2.12,3.08],[-4.52,4.61,4.01]]:
    [[0,0,0],[s*.72,l*.39,-.51],[s*.91,l*(i===1?.61:.76),i===2?2.4:1.37],[s*.74-.71,l,i===1?4.13:2.44]];
  k.at(p,[-.12,-.34,.13+(i===3?.23:0)],()=>{
    for(let j=0;j<3;j++){
      const a=q[j],b=q[j+1];
      k.oval(black,rubber,a,[1,1.13,1.06]);
      k.tube(iron,metal,a,b,.92,j===2?.071:.86,13);
      k.tube(j%2?bronzite:edge,satin,lerp(a,b,.14),lerp(a,b,.72),.94,j===2?.34:.88,11);
      k.tube(gunmetal,metal,lerp(a,b,.09),lerp(a,b,.31),1.04,.94,11);
      k.stud(brass,bronze,pointAt(a,0,0,.81),.54);
      k.stud(black,rubber,pointAt(a,0,0,1.12),.17);
    }
    if(i===1||f)k.tube(gold,bronze,lerp(q[0],q[1],.29),lerp(q[0],q[1],.61),1.11,1.11);
  });
}
export function pilgrimage(r){
  const a=[18.73,141.24,-.27],b=[36.71,156.81,9.18],d=[42.56,178.71,19.98];
  const hand=r.arm(1,a,b,d,k=>sleeve(k,1,a,b),k=>vambrace(k,1,b,d),k=>palm(k,d));
  const digits=[];
  for(let i=0;i<5;i++){
    const p=i===4?pointAt(d,-4.67,2.77,-.14):pointAt(d,-4.14+1.96*i,7.97+.33*i,-2.47+.56*i);
    const bone=r.joint('Signal '+(i+1),'Hand.L',p,k=>finger(k,p,i));digits.push(bone);
  }
  const start=[-18.44,140.36,-.54],elbow=[-28.84,116.23,10.76],wrist=[-36.72,124.37,31.74];
  const pole=r.arm(-1,start,elbow,wrist,k=>sleeve(k,-1,start,elbow),k=>vambrace(k,-1,elbow,wrist),
    k=>staff(k,pointAt(wrist,3.74,-.29,2.63)));
  r.effects.push((phase,w)=>{
    hand.rotation.x=.071+.112*sin(phase+.38);
    hand.rotation.z=.093+.092*sin(phase-.51);
    for(let i=0;i<digits.length;i++){
      digits[i].rotation.x=[.13,.026,.46,.29,-.19][i]+.19*sin(phase+i*.56);
      digits[i].rotation.z=.06*cos(phase+i*.34);
    }
    pole.rotation.z=.014*sin(phase+.71);
    pole.rotation.x=-.021+.046*w*cos(phase);
  });
}
