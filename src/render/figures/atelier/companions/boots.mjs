import {TAU,both,cos,sin,abs,cloth,leather,hide,suede,metal,satin,chrome,brass,bronze,iron,edge,tar,steel,
  coffee,chocolate,leatherRed,oxblood,bronzite,bone,paint,pointAt} from '../forge.mjs';
import {boots} from '../gaiters.mjs';
import {hub} from '../armory.mjs';
const colors={marshal:0xa08351,flint:0x4d4930,ribbon:0x906e49,ranger:0x294465,witch:0x252030,duelist:0x43232a,warden:0x372e2b};
const leatherTone={marshal:chocolate,flint:0x422820,ribbon:0x33241f,ranger:0x663723,witch:0x211b23,duelist:0x2b2726,warden:0x3b3030};
const sheath=(k,s,c,h=0)=>{
  k.at([s*9.37,78.5+h,5.04],[.04,s*.93,-.224*s],()=>{
    k.plate(c,leather,[0,-.32,0],9.27,14.22,2.76,1.12);
    k.plate(tar,leather,[0,4.12,-.14],6.82,11.45,2.73,1.36);
    k.form(c,hide,[[-14,2.38,1.62,1.36],[-13,2.85,1.94,1.46],[-7,3,2.56,1.49],[-2,4.2,3.06,1.67],[4.02,4.52,2.93,1.54],[4.13,4.25,2.82,1.57]],.57);
    const trim=k.belt(coffee,hide,-1.24,4.26,3.32,3.21,.98,.15,1.67,leatherRed,.56);
    k.buckle(trim(-.12,0,.15),3.26,3.47,[0,-.06,-.16],brass);
    k.plate(iron,satin,[.33,5,1.6],4.42,4.27,3.64,.84);
    k.plate(bronzite,hide,[s*2.12,8.47,2.23],3.47,8.4,3.41,.98,[0,.04,-s*.62]);
    k.plate(brass,bronze,[s*4.45,11.63,2.28],3.58,.87,3.58,.26,[0,0,-s*.62]);
    for(const j of both){
      k.stitch([[j*2.06,-12.72,3.02],[j*2.56,-7.6,3.94],[j*3.28,-2.09,4.22],[j*3.81,3.54,3.81]],bone,.075,.66);
      k.stud(brass,bronze,[j*3.58,3.06,4.02],.36);
    }
  });
};
function thigh(k,s,id){
  const c=colors[id],boot=leatherTone[id],duel=id==='duelist',western=['flint','marshal','ribbon'].includes(id);
  const rows=[[44.52,5.89,6.18,2.58],[49.68,6.21,7.24,2.53],[52,6.01,7.23,2.39],[54.14,6.65,8.05,2.3],
    [55.97,6.27,7.61,2.31],[57.21,6.81,8.13,2.33],[61.28,7.56,9,2.02],[66.91,8.34,9.92,1.22],[73,9.15,10.76,.36],[79.08,9.78,11.39,-.16],
    [84,9.9,11.76,-.48],[89.51,9.47,11.48,-.53],[93.48,7.22,8.43,-1.02]];
  k.form(c,id==='witch'?leather:suede,rows,1,(p,a,i)=>{
    p[0]+=s*(1.36-1.88*i/rows.length);
    const w=Math.max(0,1-abs(p[1]-55)/10);
    p[1]+=w*sin(a+i*1.62)*1.28;p[2]+=(.13+.44*w)*cos(a*3-i*1.814);
  },duel?64:38,false,(col,p)=>{
    const angle=Math.atan2(p.x,p.z-1.35);
    const q=duel?(.69+.31*Math.tanh(sin(angle*8)*4)):(.91+.09*sin(p.y*.09+angle*4));
    return col.clone().multiplyScalar(q);
  });
  if(id==='warden')return;
  for(const a of [1.12,1.24]){
    const seam=rows.map(([y,w,d,z],i)=>[s*(1.36-1.88*i/rows.length+(w+.21)*sin(a)),y,z+(d+.24)*cos(a)]);
    if(a>1.2)k.stitch(seam,western?bone:bronzite,.086,.82);
    else k.seam(boot,hide,seam,.154);
  }
  for(const [y,w,d,h,lean,z] of [[69,9.18,10.86,duel?5.1:3.24,-2.01,.97],[79.47,10.26,11.91,3.86,1.51,-.22]]){
    if(!duel&&s>0&&y<70&&id!=='ribbon')continue;
    const b=k.belt(boot,hide,y,w,d,h,lean*s,.32,z,duel?iron:leatherRed,.95);
    k.buckle(b(.298*s,0,.14),4.18,4.38,[.06,.28*s,.1*lean*s],id==='witch'?brass:edge);
    for(let i=0;i<4;i++)k.stud(brass,bronze,b((.68+i*.16)*s,0,.16),.202,.11,[0,.83*s,0]);
    if(duel&&y<70)for(let i=0;i<4;i++){
      const a=(.73+i*.207)*s;
      const p=b(a,0,.25);
      k.tube(tar,hide,pointAt(p,0,-5.36),pointAt(p,0,2),.57,.85,8);
      k.tube(steel,metal,pointAt(p,0,2),pointAt(p,0,6.59),.71,.66,8);
      k.tube(brass,bronze,pointAt(p,0,5.44),pointAt(p,0,6.15),.8,.79);
    }
  }
  if(western&&s===(id==='ribbon'?-1:1))sheath(k,s,boot,-2);
  if(id==='ranger'&&s<0)k.at([-8.85,76.69,6.13],[0,-.85,.076],()=>{
    k.plate(chocolate,hide,[0,0,0],9.92,13.1,3.34,.81);
    k.plate(leatherRed,hide,[0,3.47,1.35],10.22,6.62,2.88,1);
    k.plate(brass,bronze,[0,-.4,2.74],2.01,4.95,1.21,.24);
    k.stud(edge,chrome,[0,.42,3.67],.55);
  });
}
function bootleg(k,s,id){
  const c=leatherTone[id],western=['flint','marshal','ribbon'].includes(id),duel=id==='duelist',ranger=id==='ranger';
  const trim=duel?iron:brass;
  k.form(colors[id],cloth,[[31,5.62,6.47,.02],[40,5.96,6.23,.88],[43,5.83,6.4,1.13],[46,6.27,6.98,2.14],[50.22,6.34,7.14,2.52]],1,(p,a,i)=>{p[0]-=s*(.1+i*.15);p[1]+=.81*sin(a+i)},30,false);
  k.form(c,hide,[[7.76,5.42,5.16,0],[11,5.53,5.67,-.34],[12,5.67,5.53,-.54],[14,5.32,5.43,-.84],[16,5.74,5.86,-.83],
    [22,5.39,6,-1.01],[29,6.47,7.26,-1.07],[34,6.87,7.74,-.89],[38,6.63,7.51,-.37],[41.94,6.81,7.64,.07]],.92,(p,a,i)=>{
      p[0]-=s*.049*i;p[1]+=(western&&i>7?2.15*cos(a*2):.57*cos(a+i*1.68));
      if(i>1&&i<6)p[2]+=.39*sin(3*a+i*1.47);
    },40,false);
  if(id==='warden')return;
  for(const y of [13.39,33,39.1]){
    const b=k.belt(y<32?tar:c,leather,y,y<32?5.95:7.19,y<32?6.12:8.01,y>37?4.12:3.1,y<30?1.16*s:.38,.28,y>37?.14:-.88,trim,.89);
    k.buckle(b(s*.87,0,.25),4.26,4.33,[0,s*.87,.1],trim);
  }
  if(western){
    k.form(c,hide,[[38.7,6.93,7.66,.08],[41.03,7.13,7.84,.13],[43.8,7.09,7.91,.55]],.94,
      (q,a,i)=>{q[1]+=i*1.12*cos(2*a);q[0]-=s*.37},36,false);
    k.seam(bronzite,leather,Array.from({length:37},(_,i)=>{
      const a=i*TAU/36;
      return [7.15*sin(a)-s*.37,43.82+2.22*cos(2*a),.55+7.96*cos(a)];
    }),.22,44);
    for(const j of both)for(let i=0;i<2;i++){
      const pts=[[j*.44,36,7.57],[j*3.44,31,5.81],[j*5.61,27,2.98],[j*4.19,29,4.82],[j*1.71,26,5.66],[j*.48,22,5.39],[j*1.26,19,4.93]];
      k.seam(i?bronzite:bone,leather,pts.map(([x,y,z])=>[x,y-3*i,z-.32*i]),.116,24);
    }
    if(id==='marshal'){
      k.stud(steel,metal,[0,10.88,-7.83],1.68,.88);
      k.tube(iron,metal,[0,10.88,-6.77],[0,10.88,-11.19],.81,.57);
      for(let i=0;i<7;i++)k.spike([0,10.71,-11.19],[0,10.71+2.47*cos(i*TAU/7),-11.19+2.47*sin(i*TAU/7)],.6,brass);
    }
  }else if(duel||id==='witch'){
    for(let i=0;i<8;i++){
      const y=14+i*3.3,z=5.24+.063*(y-14);
      for(const j of both){
        const p=[2.48*j,y,z-.33];
        k.ring(trim,bronze,p,.54,.15,.94);
        if(i<7)k.seam(duel?0x1d1917:oxblood,leather,[p,[0,y+1.53,z+.54],[j*-2.48,y+3.31,z-.09]],.21,6);
      }
    }
  }else{
    const arm=ranger?0xa65430:iron;
    k.form(arm,paint,[[13,3.6,1.21,4.88],[16,4.7,1.98,4.86],[22,4.81,2.29,4.71],[34,5.6,2.93,5.97],[41.4,6.41,2.82,6],[44,6.25,2.71,6.33]],.56,
      (p,a,i)=>{p[1]+=(i>3?2.74:1)*cos(a);p[2]+=.36*cos(4*a)},20);
    hub(k,[-s*.4,47.71,8.7],4.83,[-.1,0,.17*s],arm,steel);
    for(const j of both)for(let i=0;i<4;i++)k.stud(trim,metal,[(3.91-.34*i)*j,39.47-i*6.21,8.31-.68*i],.34);
    k.edge(bronzite,metal,[0,15,6.72],[0,42.6,9.45],.84,1.04,.19);
  }
}
export function trailBoots(r,id){
  r.sculpt('Pelvis',k=>k.form(colors[id],suede,[[82,13.69,9.57,-.93],[85,16.1,11.52,-.71],[91,17.79,12.43,-1],[97,17.19,11.84,-.58],[102,15.31,10.78,-.23]],.96,null,44),'Trouser yoke');
  for(const s of both){
    const side=s<0?'R':'L';
    r.sculpt('Foot.'+side,k=>boots(k,id==='warden'?'halo':id==='duelist'||id==='witch'?'mohawk':'scout',s));
    r.sculpt('Shin.'+side,k=>k.at([s*11.37,0,0],[0,0,0],()=>bootleg(k,s,id)));
    r.sculpt('Thigh.'+side,k=>k.at([s*9.29,0,0],[0,0,0],()=>thigh(k,s,id)));
  }
}
