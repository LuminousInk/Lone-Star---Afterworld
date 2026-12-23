import {PI,TAU,both,sin,cos,exp,hair,bronze,satin,metal,leather,hide,steel,iron,brass,ivory,tar,paint} from '../forge.mjs';
import {lock,features} from '../visage.mjs';
import {dart,dress,fabric,neck,stitchLine} from '../tailoring.mjs';
import {hub,skull} from '../armory.mjs';
const sheet=0x363033,plate=0x453a3a,bronzeC=0x986743,hem=0x71513c,shade=0x302831,skinTone=0xe3aa86;
export function wardenHead(k){
  features(k,'warden',skinTone);
  const chalk=0xd9d1ba,frost=0xf5ead2,dark=0xb5ab9e;
  k.oval(dark,hair,[.05,4.29,-1.51],[9.49,10.16,11.74]);
  k.oval(dark,hair,[.13,-.53,-5.27],[9.21,9.34,7.19]);
  for(let i=0;i<18;i++){
    const a=.811+i*.269,s=a>PI?-1:1;
    const strand=(r,y,offset=0,z=0)=>[r*sin(a+.145*sin(.4*y+i*.31))+s*offset,y,r*cos(a+.145*sin(.4*y+i*.31))-1.86+z];
    const shade=i%3===0?dark:i%4===1?frost:chalk;
    for(const m of [0,1]){
      const lift=m===0?0:6.46+2*sin(2.43*i);
      const p=i%4*.68+lift;
      const tip=s<0?1.81:0;
      const points=[strand(3.18,12.44,.38),strand(8.11,10.91,1.23),strand(10.47,3.69+lift*.41,.43),
        strand(10.88,-1.94+p*.51,m*1.04),strand(10.47+m,-8.93+p,1.54,1.24),strand(11.37+m,-9.74+p,3.14+tip,1.51-2.91*m),strand(12.82+m,-8.64+p,4.29+tip,1.81-2.71*m)];
      lock(k,points,shade,2.1-m*.22,.85,.52,frost);
    }
  }
  for(const s of both){
    for(let i=0;i<6;i++){
      const t=i/5,offset=s>0?1.04:0;
      const strand=(x,y,z)=>[s*x,y-i*.27+offset,z];
      const q=2.37+3.62*t;
      const pts=[strand(.26,13.68+i*.08,3.18),strand(q,12.32,6.84),strand(q+1.44,8.82,10.19-t*2),
        strand(q+1.46+1.17*t,4.13,10.38-t*2),strand(q+1.89+2.03*t,2.73-1.34*t,9.91-1.36*t),strand(q+3.61+1.97*t,3.94-1.41*t,9.43-3.28*t)];
      lock(k,pts,i%2?frost:chalk,1.59,.61,-s*.14,frost);
    }
    const q=(x,y,z)=>[s*x,y,z];
    for(let i=0;i<3;i++){
      lock(k,[q(7.14,6.16,5.81),q(8.49,2.17,6.31),q(8.04,-1.19,6.77),q(6.67+i*.84,-4.81,8.72),
        q(5.83+i*1.31,-7.88-i,9.14),q(6.94+i*1.42,-9.54-i,9.61),q(7.64+i*1.56,-9.08-i,9.14)],i===0?frost:chalk,1.33,.62,-s*.6,frost);
    }
    lock(k,[q(.42,13.71,-1.28),q(5.2,13.64,.19),q(8.51,10.11,.74),q(13.17,7.61,.89),q(14.92,9.47,1.34)],frost,1.36,.72,.32,ivory);
  }
  lock(k,[[2.81,12.61,4.11],[1.29,11.11,8.34],[-.07,7.88,10.76],[-.82,5.36,11.43],[-1.31,2.26,10.82],[-.62,1.34,10.47]],chalk,2.03,.58,.26,frost);
  lock(k,[[3,11.91,1.11],[-1.01,13.81,2.42],[-2.96,15.61,3.73],[-2.98,17.34,5.62],[-1.69,18.67,5.82]],chalk,.81,.83,.36,frost);
}

export function collarAndShell(k){
  neck(k,skinTone);
  fabric(k,tar,hide,95,151,.16);
  const low=a=>118+3.11*cos(3*a)+2.24*cos(7*a);
  fabric(k,sheet,metal,low,147,1.07,-PI,PI,(y,a)=>.49*cos(5.1*a)*exp(-(((y-131)/11.98)**2)));
  stitchLine(k,bronzeC,metal,1.54,-PI,PI,low,.66,96);
  for(const s of both){
    for(const r of [0,1]){
      const strip=[[s*.37,139.44,12.17],[s*2.64,136.32,14.61],[s*2.86,128.42,17.59],[s*5.27,123.84,15.43],
        [s*10.28,122.82,14.54],[s*14.53,126.57,14.41],[s*13.76,135.22,13.6],[s*9.62,140.41,11.16]];
      k.seam(r?hem:iron,metal,strip.map(([x,y,z])=>[x*(r?1:.923),y+r*.37,z+r*.26]),r?.37:.68,39);
    }
    for(const a of [.88,1.21,1.83,2.62])dart(k,hem,satin,1.47,s*a,low(s*a),143,.3);
    for(let j=0;j<4;j++)k.stud(steel,metal,dress(s*(.24+.38*j),low(s*(.24+.38*j))+1.34,1.52),.46,.54);
    k.seam(bronzeC,metal,[[0,119.21,12.03],[s*4.81,113.03,10.2],[s*10.61,107.31,7.39],[s*14.54,104.62,3.64]],.91);
  }
  for(let i=0;i<4;i++){
    const band=k.belt(i%2?plate:shade,metal,103.49+i*4.16,15.51-i*.49,11.07-i*.22,4.46,.46,.41,.14,bronzeC);
    for(const s of both)for(let j=0;j<3;j++){
      const a=s*(.34+j*.631);
      k.stud(steel,metal,band(a,.25,.08),.29,.32,[0,a,0]);
    }
  }
  k.form(plate,metal,[[137.51,14.22,11.54],[141.61,15.91,12.36],[146.48,15.47,11.67],[151.51,15.16,11.42],[153.88,15.83,11.66]],.78,(p,a,i)=>{p[1]-=cos(a)*(i<2?3.81:1.24)},40,false);
  for(let i=0;i<3;i++){
    const w=i===0?15.81:16.22;
    const path=Array.from({length:43},(_,j)=>{
      const a=j*TAU/42;
      return [w*sin(a),142.74+i*5.51-1.36*cos(a),(12.76-.36*i)*cos(a)];
    });
    k.seam(i===2?steel:bronzeC,satin,path,i===2?.76:.44,52);
  }
  k.belt(tar,leather,147.76,15.91,12.84,3.22,0,.26);
  hub(k,[0,143.32,12.71],5.46,[0,0,0],hem,0x3a2825);
  for(const s of both){
    k.seam(brass,bronze,[[s*2.34,141.1,15.74],[s*2.43,144.11,15.79],[s*1.57,145.47,15.74],[0,146.07,15.78]],.58,11);
    k.seam(hem,metal,[[s*4.21,140.43,14.53],[s*10.05,142.51,11.83],[s*14.02,147.87,7.36]],.86);
    for(let i=0;i<4;i++){
      const a=(.34+.241*i)*s;
      k.ring(hem,bronze,[15.77*sin(a),150.13,12.48*cos(a)],1.08,.21,1.11,[0,a,0]);
      k.stud(steel,metal,[16.42*sin(a),150.1,12.56*cos(a)],.35);
    }
  }
  k.tube(brass,bronze,[0,141.42,15.68],[0,145.58,15.75],.41,.39);
}
export function pauldron(k,s,a){
  k.at(a,[.03,-.09*s,-.59*s],()=>{
    k.form(plate,metal,[[-6.39,10.14,10.31],[-4.06,10.84,10.76],[1.81,10.63,10.61],[5.24,9.68,9.81],
      [8.23,7.61,8.26],[10.71,4.81,5.4],[11.41,1.84,2.33]],.81,(q,a,i)=>q[1]+=(i<2?1.72:.34)*sin(a*2),38);
    for(let j=0;j<3;j++)k.belt(j===2?hem:iron,satin,-3.61+j*1.29,11.18,11.23,1.36,.96*s,.21,0,bronzeC,.81);
    k.form(slate,paint,[[3.11,10.81,10.84],[5.14,10.57,10.51],[8.18,8.49,8.9],[10.97,5.54,6.52],[12.28,1.04,1.71]],.82,null,28);
    for(const off of [-.98,.05,.91]){
      const x=s*6.23*sin(off),z=6.87*cos(off);
      k.tube(iron,metal,[x,6.43,z],[x*1.17,10.61,z*1.12],2.29,1.61,10);
      k.spike([x*1.13,10.11,z*1.09],[x*1.52,14.73,z*1.32],1.63,steel);
    }
    k.stud(hem,metal,[s*3.44,2.61,10.45],3.72,1.49,[0,.31*s,0]);
    if(s<0)skull(k,[s*3.43,2.63,11.68],[0,s*.32,-s*.12],.66,ivory);
    else hub(k,[s*3.43,2.63,11.13],2.51,[0,s*.25,0],iron,bronzeC);
  });
}
const slate=0x4c3c39;
