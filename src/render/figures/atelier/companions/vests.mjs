import {PI,TAU,both,sin,cos,abs,exp,pointAt,metal,cloth,leather,hide,suede,iron,brass,bronze,edge,black,
  tar,skin,lightGold,coffee,steel,silk,satin} from '../forge.mjs';
import {dress,neck,collar,fabric,dart,stitchLine} from '../tailoring.mjs';
import {trail,marshalStar} from './hats.mjs';

export function bandanna(k,c=0x941b18,h=150){
  const section=(a,t,e=0)=>{
    const s=sin(a),z=cos(a),u=Math.max(0,z)**5,drop=(1-t)*u;
    const w=7.04+(1-t)*2.84+e+.33*cos(4*PI*t+a);
    return [s*w+.72*drop,h+3.24-7.88*(1-t)-8.11*drop-.99*cos(2*a-4*t),z*(w-.81)+.37+1.95*drop];
  };
  k.sheet(c,cloth,k.fine?60:24,14,(u,t)=>section(u*TAU,t),null,true);
  for(let i=0;i<4;i++){
    const path=Array.from({length:38},(_,j)=>section(j*TAU/37,.035+.29*i,.04));
    k.seam(i?c:0x621318,cloth,path,i?.42:.24,48);
  }
  k.oval(c,cloth,[5.41,h-2,5.43],[3.03,3.18,2.81]);
  for(const n of [0,1]){
    k.sweep(c,silk,[[5.64,h-2,5.67],[8.26,h-5,8.82],[11.39+n*1.7,h-12,14.73],[14.65+n*3,h-19+3*n,17.31],[13.07+n*3,h-24+4*n,16.04]],[1.53,1.71,2.25,.39],.12,16,8,.41,[0,0,1]);
  }
}
export function westernTorso(k,id){
  const p=trail[id],center=id==='marshal',ribbon=id==='ribbon';
  const low=a=>center?115+3.62*abs(sin(2*a))-1.88*cos(5*a):110.58+2.62*cos(a-.73)-1.3*cos(a*3);
  const high=a=>131.4-3*exp(-((a/.18)**2))+6.96*abs(sin(a*2))*Math.max(0,cos(a))**2-1.74*sin(a);
  neck(k,p.skin);
  fabric(k,p.skin,skin,95,low,.06,-PI,PI,null,(c,u,t)=>c.clone().multiplyScalar(.92+.081*sin(PI*t)-.27*exp(-(((u-.5)/.011)**2+((t-.55)/.081)**2))));
  fabric(k,p.skin,skin,a=>high(a)-.49,151,-.18);
  const fold=(y,a,t)=>.12*cos(7*a-y*.92)*sin(PI*t)+.098*cos(9*a+y*1.68)*sin(PI*t);
  fabric(k,p.cloth,center?satin:hide,low,high,.64,-PI,PI,center?null:fold,(c,u,t)=>c.clone().multiplyScalar(.82+.15*cos(TAU*u*7)+.14*t));
  for(const f of [low,high]){
    const hem=stitchLine(k,center?brass:tar,center?bronze:leather,.78,-PI,PI,f,.29,98);
    k.stitch(hem.map(q=>pointAt(q,0,f===low?.52:-.52,.12)),p.trim,.052,1.04);
  }
  for(const s of both){
    for(const a of [.28,.68,1.06,1.34,2,2.42,2.92])dart(k,center?0x60412a:0x151b17,hide,.86,s*a,low(s*a),high(s*a),center?.11:.154,!center&&a===1.06);
    const lines=[dress(s*.03,128,.91),dress(s*.29,123.4,1.04),dress(s*.63,122.7,1.01),dress(s*1.03,124,1.03),dress(s*1.45,128,1.04)];
    k.seam(center?brass:iron,center?bronze:leather,lines,.34,32);
    const support=[dress(s*.59,131.24,1.06),dress(s*.66,135.72,.96),dress(s*.71,139,.74),dress(s*.79,142.25,.54),[s*11.26,147.91,4.91],[s*12.43,148.47,-1],[s*10.49,144.22,-8.6],dress(s*2.63,129,1.21)];
    k.sweep(center?coffee:p.cloth,hide,support,1.54,.18,21,10,.05,[0,.15,1]);
    k.buckle(support[1],3.84,4.59,[-.67,.21*s,-s*.27],center?brass:edge);
    for(const y of [114,118,121.5,125.25])if(y>low(.114*s)){
      k.stud(center?brass:steel,bronze,dress(.093*s,y,.94),.287);
    }
  }
  if(center){
    fabric(k,0x9d7339,bronze,a=>124.31+2.1*cos(4*a)-3*abs(sin(a*2)),high,1.02,-1.47,1.47,
      (y,a)=>.18*sin(a*2.2+1.2)*cos(y*.42),(c,u,t)=>c.clone().multiplyScalar(.81+.19*t+.12*cos(17*u)));
    const separator=[dress(0,123.58,1.75),dress(0,127.53,1.91),dress(0,130,2.08),dress(0,132,1.53)];
    k.seam(0x523d24,hide,separator,.39);
    for(const s of both){
      const q=dress(s*.55,117.99,1.81);
      k.seam(0x3c271a,hide,[q,[s*8,112,8.12],[s*8.9,105,9.22],[s*9.31,99.61,11.46]],.54,14);
      k.buckle([s*8.93,105.22,9.44],1.94,3.4,[0,s*.48,0],brass);
      k.stud(brass,bronze,q,1.03);
    }
    k.at([0,129.12,15.16],[0,0,0],()=>marshalStar(k,2.08,lightGold));
    for(let i=0;i<3;i++){
      const l=i*.96;
      k.seam(brass,bronze,[[-8,147.1,3.75],[-4,142.56,9.71],[0,139.34-l,12.42],[4,142.56,9.71],[8,147.1,3.75]],.172,22);
    }
    bandanna(k,0x22201c,150.72);
  }else{
    for(let i=0;i<5;i++){
      const y=115.04+i*2.78;
      k.stud(edge,metal,dress(0,y,1.13),.414);
    }
    collar(k,149,black,brass);
    if(ribbon)bandanna(k,0xae1916);
    else k.chain([[-8,148.6,2.7],[-7,144.4,7.2],[0,139.51,12.26],[7.26,144.61,6.55],[7.88,149.07,2.5]],.56,brass,1.36);
    jacket(k,p);
  }
}

function jacket(k,p){
  const fold=(y,a,t)=>.47*cos(a*8.15-y*.11)*sin(t*PI)+.21*cos(y*.84-a*1.41);
  for(const s of both){
    const inner=(u,t)=>{
      const a=s*(1.066+.164*sin(PI*t)-.51*Math.max(0,(t-.76)/.24));
      const angle=a+(s*PI-a)*u,y=98.46+48.62*t+1.75*cos(u*11);
      const q=dress(angle,y,1.69+fold(y,angle,t)+1.8*(1-t));
      q[0]+=s*(1-u)*1.54;q[2]+=(1-u)*2.33;
      return q;
    };
    k.sheet(p.coat,suede,k.fine?41:19,25,(u,t)=>inner(s<0?1-u:u,t), (c,u,t)=>c.clone().multiplyScalar(.82+.1*cos(28*u)+.11*t));
    const edgeAt=(t,r=.26)=>pointAt(inner(0,t),s*r,0,r);
    const line=Array.from({length:26},(_,i)=>edgeAt(i/25));
    k.seam(p.lining,hide,line,.53,33);
    k.stitch(line.map(q=>pointAt(q,s*.56,0,.39)),p.trim,.083,1.09);
    const lapel=[[s*10.11,146.69,7.62],[s*16.1,145.21,8.12],[s*11.29,141.2,11.72],[s*16.57,137.92,11.65],[s*14.51,129.14,15.24],[s*15.22,119.29,7.36]];
    for(let i=1;i<lapel.length;i++){
      k.sheet(p.coat,hide,12,5,(u,t)=>{
        const q=lapel[i-1].map((v,j)=>v*(1-u)+lapel[i][j]*u);
        const y=q[1],end=edgeAt(Math.max(0,Math.min(1,(y-98.46)/48.62)));
        return q.map((v,j)=>v*(1-t)+end[j]*t+(j===2?sin(PI*t)*.89:0));
      });
      k.edge(p.lining,leather,lapel[i-1],lapel[i],.34,.37);
    }
    k.stud(brass,bronze,[s*15.26,136.8,12.29],.62);
  }
}
export function duster(r,id){
  const p=trail[id],long=id==='ribbon';
  for(const s of both)r.panel('Duster.'+(s<0?'R':'L'),'Pelvis',[s*14,97,-5],k=>{
    const edgeAt=(u,t,z=0)=>{
      const a=(1-u)*(1.22+.57*t+.07*s)+u*(PI+.09-.14*t);
      const wave=cos(6*PI*u+t*2.7+s)*(.51+1.74*t);
      const w=20.89+13.1*t+wave;
      const end=long?19.11+4.95*sin(PI*u):53.47+10.88*s+6.42*sin(PI*u);
      const y=103.43+(end-103.43)*t+2.12*cos(10.37*u)*t*t;
      return [s*w*sin(a)+s*.95*t,y,(16.71+7*t+wave)*cos(a)-.72-(long?6.4:4.2)*t+z];
    };
    k.sheet(p.coat,suede,32,18,(u,t)=>edgeAt(s>0?1-u:u,t), (c,u,t)=>c.clone().multiplyScalar(.91+.11*cos(u*32+3*t)-.38*t**4));
    k.sheet(p.lining,cloth,32,18,(u,t)=>edgeAt(s>0?u:1-u,t,.31));
    const line=Array.from({length:26},(_,i)=>edgeAt(0,i/25,.13));
    k.seam(p.lining,hide,line,.45,31);
    k.stitch(line.map(q=>pointAt(q,s*.27,0,.31)),p.trim,.081,1.29);
    k.seam(p.lining,hide,Array.from({length:33},(_,i)=>edgeAt(i/32,1,.1)),.43,36);
  },long?.97:.68);
}
