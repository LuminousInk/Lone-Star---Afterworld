// The pointed cap is several layers of cloth on the same curved brim.
// A wire lattice, little brass pendants and survey lenses sit above the lining.
import {PI,TAU,both,abs,sin,cos,lerp,bronze,brass,lightGold,metal,silk,suede,hide,leather,lens,hair,ebony,
  chrome,black,jet,ivory} from '../forge.mjs';
import {features,lock} from '../visage.mjs';
export const lichen=0xa6d631,plum=0x77234c,amethyst=0x352948,hemp=0x30283d,velvet=0x211c2d,
  skinTone=0xedc4a1,glow=0x70ed12,trim=0x9a7740,violet=0x725279;
const sampler=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));
export function kite(k,p,size=1,rot=[0,0,0],shade=trim){
  k.at(p,rot,()=>{
    k.plate(shade,bronze,[0,0,0],size*1.91,size*1.91,.41,.13,[0,0,PI/4]);
    k.plate(velvet,hide,[0,0,.184],size*1.46,size*1.46,.18,.088,[0,0,PI/4]);
    k.plate(brass,chrome,[0,0,.31],size*1.12,size*1.12,.24,.12,[0,0,PI/4]);
    k.stud(lightGold,bronze,[0,0,.44],size*.28);
  });
}
function tail(k,p,h,s){
  k.at(p,[.16,.24*s,-.31*s],()=>{
    k.ring(brass,bronze,[0,0,0],1.19,.16,1.17);
    kite(k,[0,-1.91,0],.87);
    for(let j=0;j<3;j++)k.sweep(j===1?0xaf3c5b:plum,silk,[[0,-2.9,0],[.21*j,-h*.36,.38],
      [s*(j-1)*.78,-h*.61,-.54],[(j-1)*1.31,-h*.86,-1.44],[(j-1.32)*1.86,-h+j*1.18,-1.98]],
      [.17,.53,.53,.33,.02],.19,10,7,.34,[0,0,1]);
  });
}
function brim(k){
  // Left side lifted, right dipped. The underside has a bright green lining.
  const shape=(a,t,y=0)=>{
    const x=sin(a),z=cos(a),outer=abs(x)**1.71;
    const front=Math.max(0,z)**3;
    const bend=outer*(4.14-9.94*x)+2.31*front+3.61*cos(3*a-.73);
    return [x*(10.84+25.61*t)+t*t*(3.15+1.9*sin(a*3)),7.06+1.94*front*t+(.4+.89*t)*bend*t+1.27*sin(PI*t)+y,
      z*(12.28+17.64*t)-1.51-2.37*t+1.33*cos(4*a)*t*t];
  };
  const n=k.fine?93:40;
  // Winding faces up on the outer surface and down underneath.
  k.sheet(velvet,suede,n,15,(u,t)=>shape(-u*TAU,t), (c,u,t)=>c.clone().multiplyScalar(.89+.096*sin(42*u)+.13*t),true);
  k.sheet(lichen,silk,n,15,(u,t)=>shape(u*TAU,t,-.81),(c,u,t)=>c.clone().multiplyScalar(.84+.41*t+.11*sin(u*23.71+t)),true);
  const around=(t,y,c,r)=>k.seam(c,hide,sampler(86,u=>shape(u*TAU,t,y)),r,92);
  around(1,-.31,jet,.56);
  around(.994,.12,trim,.127);
  around(.81,.07,plum,.29);
  around(.52,.09,plum,.29);
  around(.27,.14,plum,.27);
  for(let i=0;i<19;i++){
    const a=i*TAU/19;
    const path=sampler(14,t=>shape(a+.166*t,t,.45));
    k.seam(plum,silk,path,.29,18);
    if(i%2)kite(k,shape(a+.156,.91,.18),.94,[-PI/2,0,a]);
  }
  for(const [a,d,s] of [[1.08,13,1],[1.67,10,1],[2.63,14,1],[-1.41,15,-1],[-1.84,9,-1],[-2.52,12,-1]]){
    tail(k,shape(a,.997,-.52),d,s);
  }
}
function point(k){
  const rows=[[5,12.81,13.01,-1.11],[6.8,12.89,13.18,-1.17],[9,12.38,12.48,-1.25,.22],
    [10.86,12.11,12.51,-1.43,.86],[12.63,11.53,11.81,-1.73,1.74],[15.43,11.66,11.27,-1.92,2.66],
    [18.04,10.67,10.37,-2.41,3.97],[21.14,9.39,9.41,-3.08,5.66],[23.31,9.17,9.02,-3.66,6.74],
    [24.54,8.61,8.76,-3.87,7.41],[26.23,8.9,8.39,-4.38,8.62],[27.39,8.43,8.01,-4.79,10.35],
    [29.81,7.42,6.77,-5.36,12.36],[32.62,6.64,6.36,-5.91,15.82],[35.6,6.18,5.44,-5.45,18.86],
    [38.51,4.78,4.5,-4.61,22.29],[41.26,3.31,3.22,-3.29,24.96],[43.31,1.91,2.51,-2.64,26.45],[44.87,.74,.71,-2.31,26.94]];
  const warp=(q,a,i)=>{q[1]+=(1+sin(PI*i/18))*sin(a*2+i*.31)*.53+.16*sin(a*5);q[2]+=.36*sin(a*3+i*.71)};
  k.form(hemp,suede,rows,.94,warp,50,true,(c,p)=>c.clone().multiplyScalar(.85+.11*sin(p.y*1.74+p.z*.46)+.14*cos(p.x*1.51)));
  const position=(i,a,r=0)=>{
    const [y,w,d,z,x=0]=rows[i],p=[x+(w+r)*sin(a),y,z+(d+r)*cos(a)];
    warp(p,a,i);return p;
  };
  for(const a of [0,PI/2,PI,PI*1.5])k.seam(0x584164,leather,rows.map((r,i)=>position(i,a+.09*i,.21)),.216,34);
  for(const [low,high] of [[1,4],[8,10],[12,14],[15,16]]){
    for(let i=low;i<high;i++){
      k.sheet(amethyst,hide,48,2,(u,t)=>lerp(position(i,u*TAU,.39),position(i+1,u*TAU,.39),t),null,true);
    }
    for(const i of [low,high])k.seam(i===1||i===10?trim:plum,silk,sampler(56,u=>position(i,u*TAU,.5)),.34,63);
    for(let j=0;j<9;j++)k.stud(brass,chrome,position(low,j*TAU/9,.68),.29);
  }
  for(const s of both){
    k.seam(plum,hide,sampler(31,t=>{
      const j=t*16,i=Math.floor(j);
      return lerp(position(i,TAU*t*s,.64),position(i+1,TAU*t*s,.64),j-i);
    }),.35,62);
  }
  kite(k,[.37,10.92,11.94],2.29,[.19,0,.15]);
  k.sweep(violet,silk,[[26.32,43.6,-2.73],[27.96,44.58,-1.81],[29.66,41.13,-.63],[29.07,37.91,.42],[26.07,33.72,1.22],[27.98,30.35,1.6]],[.65,1.37,1.09,1.53,.97,.03],.23,20,10,.64,[0,0,1]);
  k.ring(trim,bronze,[28.26,43.1,-1.76],.9,.196,1.2);
}
export function geigerHead(k){
  features(k,'witch',skinTone);
  k.oval(velvet,hair,[0,2.63,-1.08],[8.41,9.73,9.81]);
  for(let i=0;i<17;i++){
    const a=1.13+i*.252;
    const q=(y,w,g=0)=>[w*sin(a)+g,y,w*cos(a)-1.51];
    lock(k,[q(7,8.2),q(.4,9.28),q(-6.5,9.44),q(-10.9,9.68,1.27),q(-14.68+1.86*cos(3*a),10.34,.59)],i%4?0x201c28:0x3d2f43,1.84,.69,.23,violet);
  }
  // Open lower half of the face, three independent glass lenses.
  k.form(velvet,ebony,[[-3.36,8.48,10.81,.41],[-2.42,8.96,11.01,.27],[1.81,9.06,10.93,.08],[4.33,8.76,10.54,-.12],[6.71,8.43,10.26,-.14]],.85,
    (q,a,i)=>{q[1]-=(i<2?1.6:0)*abs(sin(a));q[2]+=(i===0?.47:.13)*Math.max(0,cos(a))**8},44,false);
  for(const s of both){
    k.seam(trim,metal,[[s*.27,4.17,10.94],[s*4.56,3.94,10.24],[s*7.84,4.26,6.92],[s*9.37,3.66,.36]],.22);
    k.seam(plum,leather,[[s*.36,-3.47,11.88],[s*3.83,-4.1,10.52],[s*7.31,-4.71,7.62],[s*8.71,-4.97,2.31]],.17);
    kite(k,[s*6.77,2.18,8.56],.83,[0,s*.65,0]);
  }
  for(const [x,y,z,r] of [[0,2.17,11.14,1.19],[-3.81,-.75,10.42,1.26],[3.81,-.75,10.42,1.26]]){
    k.at([x,y,z],[0,x*.079,0],()=>{
      k.stud(black,rubberC,[0,0,0],r*1.63,.85);
      k.ring(trim,bronze,[0,0,.51],r*1.19,.24);
      k.stud(glow,lens,[0,0,.64],r,.89);
      k.stud(ivory,lens,[-.24,.36,1.43],.34,.16);
    });
  }
  k.at([0,.26,-.31],[-.06,.08,-.18],()=>{brim(k);point(k)});
}
const rubberC=[.64,.08,.29,0];
