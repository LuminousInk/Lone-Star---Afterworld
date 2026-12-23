// Hand-blocked felt. The crown, bound brim and sweatband share their crease.
import {PI,TAU,both,sin,cos,abs,hair,suede,hide,cloth,metal,goldLeaf,black,tar,iron,chrome,bronze,brass,
  lightGold,edge,leatherRed,leather,oxblood,jet,color,lens,glass} from '../forge.mjs';
import {features,lock} from '../visage.mjs';

export const trail={
  flint: {felt:0x917039,binding:0x5f3919,radius:30,front:22,rise:5.75,peak:15,tilt:.144,roll:.129,
    shade:0x713a27,streak:0xd58246,skin:0xb06f4a,coat:0x766344,lining:0x383021,cloth:0x32453f,trim:0x968451},
  marshal: {felt:0xbb8844,binding:0x7d4520,radius:26,front:20,rise:5.84,peak:17.85,tilt:.183,roll:-.042,
    shade:0x21171a,streak:0x694432,skin:0xc18355,coat:0x443122,lining:0x2b251e,cloth:0x232c26,trim:0xb78235},
  ribbon: {felt:0x655e38,binding:0x3c341f,radius:24.8,front:20,rise:7.24,peak:15.67,tilt:.051,roll:-.122,
    shade:0x592611,streak:0xce773a,skin:0xd49464,coat:0x2c3f36,lining:0x161f1c,cloth:0x27352b,trim:0x9c7b3b},
  ranger: {felt:0x674430,binding:0x3c2417,radius:19.42,front:18.88,rise:2.06,peak:15.44,tilt:.067,roll:.068,
    shade:0x7d4f2f,streak:0xe6bd75,skin:0xe2ae8a,coat:0x965032,lining:0x4d291b,cloth:0x2e4d6c,trim:0xebaf32}
};
const loop=(p,n=46)=>Array.from({length:n+1},(_,i)=>p(TAU*i/n));
export function marshalStar(k,r,c=brass){
  const pts=Array.from({length:11},(_,i)=>[r*(i%2?.484:1)*sin(i*PI/5),r*(i%2?.484:1)*cos(i*PI/5),.02]);
  for(let i=0;i<10;i++){
    k.edge(c,goldLeaf,[0,0,.2],pts[i],r*(i%2?.43:.26),r*.21,.065);
    k.edge(c,bronze,pts[i],pts[i+1],r*.13,r*.18,.05);
    if(!(i%2))k.stud(c,goldLeaf,pts[i],r*.11);
  }
  k.stud(c,bronze,[0,0,.1],r*.42);
  k.stud(lightGold,goldLeaf,[0,0,.26],r*.28);
}
function emblem(k,id){
  const ranger=id==='ranger';
  for(const s of both){
    if(!ranger)for(let i=0;i<3;i++){
      const dx=4.48-i*.52;
      k.edge(brass,bronze,[s*.74,0.36-.53*i,0],[s*dx,1.05-.65*i,-.53],.42,.45,.092);
      k.stud(lightGold,goldLeaf,[s*dx,1.05-.65*i,-.53],.22);
    }
  }
  k.stud(id==='flint'?oxblood:tar,leather,[0,0,.03],1.79);
  k.ring(brass,bronze,[0,0,.46],1.65,.17);
  k.at([0,0,.87],[0,0,0],()=>marshalStar(k,1.38));
}
function brim(k,id,p){
  const ranger=id==='ranger',left=id==='flint';
  const {felt,binding,radius,rise,peak}=p;
  const point=(a,t,h=0)=>{
    const x=sin(a),z=cos(a);
    const tilt=rise*x*x*(.81+.19*x)-.9*Math.pow(Math.max(0,z),4)+.54*cos(3*a+.8);
    return [(8.72+(radius-8.72)*t)*x,5.91+tilt*t*t-.44*sin(PI*t)+h,(10.42+(p.front-10.42)*t)*z-.55];
  };
  const n=k.fine?76:30;
  k.sheet(felt,suede,n,10,(u,t)=>point(u*TAU,t), (c,u,t)=>c.clone().multiplyScalar(.72+.27*t+.035*sin(102*u)),true);
  k.sheet(left?0x223d37:binding,suede,n,7,(u,t)=>point(-u*TAU,t,-.24),null,true);
  k.seam(binding,hide,loop(a=>point(a,1,-.09)),.256,64);
  if(k.fine)k.stitch(loop(a=>point(a,.96,.052)),0xd6a469,.048,1.17);
  const h=peak-5.66;
  k.form(felt,suede,[[5.44,9.63,11.34,-.52],[5.92,10.04,11.76,-.56],[7.07,10,11.64,-.66],
    [5.66+h*.48,9.37,11.11,-.89],[peak-1.02,8.56,10.53,-.66],[peak,8.06,9.72,-.62],
    [peak+.26,7.52,9.27,-.54],[peak-.16,6.56,8.45,-.49],[peak-.91,5.38,6.89,-.75],[peak-1.49,3.13,4.61,-1.47],
    [peak-1.69,1.23,2.84,-1.49]],.88,(q,a,i)=>{
      const w=i<3?0:i===3?.55:1,high=abs(sin(a)),front=Math.max(0,cos(a));
      q[0]*=1-w*(ranger?.083:.295)*Math.pow(front,2);
      q[1]+=w*(left?1.79:1.28)*(high**2.45-.25)+.13*sin(a*5);
      q[2]+=w*(front**11*1.22-.28);
    },n);
  for(const i of [0,1]){
    const y=6.48+2.48*i;
    k.seam(i?brass:binding,i?bronze:leather,loop(a=>[sin(a)*(10.49-i*.4),y+.22*cos(a-.6),(12.07-i*.39)*cos(a)-.58]),i?.112:.28,48);
  }
  const strap=k.belt(id==='marshal'?0x482b20:ranger?choc:0x3c2d1e,hide,7.61,10.29,11.95,2.69,-.2,.25,-.56,null,.89);
  for(let i=0;i<20;i++){
    const a=i*TAU/20;
    if(!i||i===1||i===19)continue;
    k.stud(i%2?brass:edge,bronze,strap(a,0,.16),i%2?.431:.308,.23,[0,a,0]);
  }
  k.at([-.05,7.74,11.54],[.11,0,.03],()=>emblem(k,id),ranger?[.71,.71,.71]:[1,1,1]);
  if(id==='ribbon'){
    k.sweep(0xbc2122,cloth,[[8.58,7.07,5],[10.71,10.02,3.13],[13.07,12.34,1.04],[14.34,14.22,-2.88]],[.31,1.18,.84,.02],.17,14,9,.62,[0,0,1]);
    k.buckle([9.82,7.63,3.55],3.85,2.96,[0,1.18,0],brass);
  }
}
const choc=0x432820;

export function spectacles(k,id){
  const sun=id==='marshal'||id==='ranger',yellow=id==='marshal';
  const glow=id==='duelist'?0x602122:0xdf1004;
  for(const s of both){
    if(sun){
      k.at([s*3.63,-.08,9.81],[-.094,s*.24,s*.083],()=>{
        const lensPoint=(a,m,h=0)=>{
          const z=cos(a);
          return [m*(3.25*sin(a)+.46*s*Math.min(z,0)),m*(2.69*z+.2*cos(2*a)),h+.38-.41*m*m];
        };
        for(const side of both)k.sheet(yellow?0x171819:0x302329,glass,k.fine?38:18,6,(u,t)=>lensPoint(side*u*TAU,t*.995+.005,side*.093),
          (c,u,t)=>c.clone().lerp(color(0x9d6d4d,1),.16*t+.19*Math.max(0,-cos(u*TAU))),true);
        k.seam(yellow?brass:steelTint,chrome,loop(a=>lensPoint(a,1)),.132,30);
        k.plate(edge,chrome,[3.26*s,.78,0],.71,.34,.35);
      });
    }else{
      k.at([s*3.7,.17,9.27],[0,s*.211,s*.056],()=>{
        k.tube(black,hide,[0,0,-1.82],[0,0,1.52],3.82,3.56,28);
        k.tube(id==='duelist'?0x5f5040:leatherRed,metal,[0,0,.8],[0,0,2.17],3.39,3.2,28);
        for(let i=0;i<3;i++)k.ring(i===2?brass:jet,bronze,[0,0,.89+i*.73],3.43-i*.2,.178);
        k.stud(glow,id==='duelist'?glass:[.24,.29,.03,.83],[0,0,2.17],2.83,.72);
        k.ring(id==='duelist'?oxblood:0xe43309,lens,[0,0,2.51],2.56,.091);
        k.stud(0xff9471,lens,[-1.29,1.21,2.77],.335,.04);
        if(k.fine)for(let i=0;i<10;i++)k.stud(brass,chrome,[3.03*sin(i*PI/5),3.03*cos(i*PI/5),2.42],.097);
      });
    }
    const attach=[[s*6.55,.52,8.36],[s*7.7,.84,4.62],[8.36*s,1.39,.83],[8.16*s,.42,-3.21]];
    k.sweep(sun?brass:choc,sun?chrome:leather,attach,sun?.233:1.32,sun?.75:.225,11,8,0,[1,0,0]);
    if(!sun)k.stud(brass,bronze,[7.45*s,.33,7.56],.78,.55,[0,s*1.09,0]);
  }
  if(sun)for(const y of [.21,1.42])k.seam(yellow?brass:steelTint,chrome,[[-1.55,y,10.61],[0,y+.43,11.16],[1.64,y,10.57]],.14,10);
  else k.seam(iron,metal,[[-1.83,.63,10.78],[0,1.21,11.63],[1.83,.63,10.78]],.65,10);
}
const steelTint=0xcdbba5;

function westernHair(k,id,p){
  const {shade,streak}=p;
  k.oval(shade,hair,[0,2.44,-1.28],[8.56,9.32,9.51]);
  const bun=id==='marshal'||id==='ribbon';
  if(bun){
    const x=id==='ribbon'?5.93:-1;
    k.oval(shade,hair,[x,-3.27,-9.46],[5.76,5.63,4.33]);
    for(let i=0;i<9;i++){
      const a=i*.52;
      lock(k,[[x-4.73,1.41,-8.63],[x-4,-2.63+4.45*cos(a),-9.78-4.25*sin(a)],[x,-3.2+5.4*cos(a),-9.96-4.13*sin(a)],[x+4.51,-4.08+2.98*cos(a),-10.1-2.84*sin(a)],[x+4.26,-6.51,-9.23]],shade,1.8,.66,.31,streak);
    }
  }
  for(const s of both){
    for(let i=0;i<(bun?4:10);i++){
      const a=.96+i*(bun?.56:.231),d=bun?8.96:15.7+sin(a*4)*2.56;
      const strand=(y,w,f)=>[s*sin(a)*w+sin(y*.36+i)*f,y,cos(a)*w-1.59];
      lock(k,[strand(6.78,7.89,.33),strand(2.72,9.26,.22),strand(-2.81,9.41,.45),
        strand(-d*.72,bun?9.05:10.05,1.46),strand(-d,bun?6.5:12.44,2.4)],shade,bun?1.31:2.02,.72,.26,streak);
    }
    const t=id==='marshal'?1.56:id==='ranger'?.59:1, y=-10.8-3*s;
    lock(k,[[s*5.9,6.24,5.7],[s*8.08,3,6.81],[s*7.41,-1.13,6.96],[s*8,-6,7.2],[s*(8+2.42*t),y,6.81],[s*9,y-4.04,7.26]],shade,.51,.45,0,streak);
    if(k.fine)k.seam(shade,hair,[[s*6.2,5.2,7.2],[s*8.7,1.05,6.74],[s*8.1,-4.6,6.74],[s*11.8,y+.3,7.76],[s*(10+2.22*t),y-1.2,7.82]],.078);
    k.ring(brass,bronze,[s*7.86,-4.2,1],1.38,.151,1.35,[0,s*.6,0]);
    if(id==='ribbon')k.stud(brass,goldLeaf,[s*8.17,-6.4,1],.87);
  }
}
export function westernHead(k,id){
  const p=trail[id];
  features(k,id,p.skin);westernHair(k,id,p);spectacles(k,id);
  k.at([0,0,-.04],[p.tilt,-p.roll*.41,p.roll],()=>brim(k,id,p));
}
