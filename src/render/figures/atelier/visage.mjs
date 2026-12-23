// Hand-painted facial gradients sit on the CC0 adult head mesh. Hair locks
// taper along compound curves instead of a planar portrait or alpha cap.
import {baseHead} from '../face.mjs';
import {T,PI,TAU,cos,sin,both,v,exp,abs,skin,hair,hide,suede,glass,lens,bronze,chrome,brass,black,iron,steel,ivory} from './forge.mjs';

// Front-facing surface lookup used by the face paint and the healed
// scar. Reuse the mesh triangles so the relief follows the actual lips.
let planes;
function relief(x,y){
  if(!planes){
    planes=[];
    const g=baseHead(0),a=g.attributes.position.array,i=g.index.array;
    for(let j=0;j<i.length;j+=3){
      const [px,py,pz]=a.subarray(i[j]*3,i[j]*3+3);
      const [qx,qy,qz]=a.subarray(i[j+1]*3,i[j+1]*3+3);
      const [rx,ry,rz]=a.subarray(i[j+2]*3,i[j+2]*3+3);
      const d=(qy-ry)*(px-rx)+(rx-qx)*(py-ry);
      if(Math.abs(d)<.000001||Math.max(pz,qz,rz)<6)continue;
      planes.push({x0:Math.min(px,qx,rx),x1:Math.max(px,qx,rx),y0:Math.min(py,qy,ry),y1:Math.max(py,qy,ry),
        rx,ry,rz,pz,qz,u:(qy-ry)/d,v:(rx-qx)/d,w:(ry-py)/d,z:(px-rx)/d});
    }
  }
  let h=6;
  for(const p of planes){
    if(y<p.y0||y>p.y1||x<p.x0||x>p.x1)continue;
    const u=p.u*(x-p.rx)+p.v*(y-p.ry),w=p.w*(x-p.rx)+p.z*(y-p.ry);
    if(u>=0&&w>=0&&u+w<=1)h=Math.max(h,u*p.pz+w*p.qz+(1-u-w)*p.rz);
  }
  return h;
}
function portrait(k,pale){
  const mouth=x=>-6.53+.043*cos(2.18*x)-.11*(x/2.69)**2;
  const pigment=pale?0x642330:0x73222e;
  for(const j of both){
    const lip=(u,t)=>{
      const x=(u-.5)*5.42,full=Math.pow(sin(u*PI),.74);
      const width=j>0?.55+.29*exp(-(((abs(x)-.84)/.62)**2)):.77;
      const y=mouth(x)+j*full*width*t;
      const h=relief(x,y)+full*(.101+.138*sin(t*PI));
      return [x,y,h];
    };
    k.sheet(j>0?pigment:0x883a48,hide,38,9,lip,(c,u,t)=>c.clone().multiplyScalar(.57+.48*sin(t*PI)+.22*t));
  }
  const join=Array.from({length:31},(_,i)=>{
    const x=i*.178-2.67,y=mouth(x);return [x,y,relief(x,y)+.194];
  });
  k.sweep(0x330f1d,skin,join,[.018,.046,.096,.056,.014],.68,31,6);
  const shine=Array.from({length:11},(_,i)=>{
    const x=-1.17+i*.133,y=mouth(x)-.436;return [x,y,relief(x,y)+.309];
  });
  k.sweep(0xd57676,skin,shine,[.018,.043,.033,.015],.8,14,5);
  if(!pale)return;
  const trace=(d,y)=>{const x=-4.57-.248*y-.109*sin(y*1.93)+d;return [x,y,relief(x,y)+.052]};
  for(const [top,bottom] of [[3.44,.97],[-.76,-7.62]]){
    const band=Array.from({length:29},(_,i)=>trace(0,top+(bottom-top)*i/28));
    k.sweep(0xa86054,skin,band,[.011,.048,.036,.061,.031,.016],.82,39,6,0,[0,0,1]);
    k.sweep(0xf1bca2,skin,band.map(([x,y])=>trace(.11,y)),[.013,.034,.032,.011],1,33,4);
  }
  for(const y of [-2.94,-3.56,-5.21])k.sweep(0x984a40,skin,[trace(-.42,y+.13),trace(.03,y),trace(.2,y-.08)],[.016,.047,.013],1,7,5);
}
const fall=(x,a)=>exp(-(x*x)/(a*a));
export function features(k,look,tone){
  const halo=look==='halo',masked=look==='mohawk';
  const base=new T.Color(tone),blush=new T.Color(halo?0xaf6460:0xce8568),lip=new T.Color(halo?0x6d1924:0x63212d);
  const crease=new T.Color(0x42232c),shadow=new T.Color(0x592930),liner=new T.Color(0x1d1720);
  const cut=new T.Color(0x924638);
  k.put(baseHead(0),tone,skin,undefined,undefined,undefined,(_,p,n)=>{
    const a=abs(p.x),y=p.y,z=p.z;
    const c=base.clone();
    if(masked){
      const bound=Math.max((a-6)*.73,(-z+1)*.33);
      c.lerp(new T.Color(0x694831),Math.min(.89,Math.max(0,bound))*.89*T.MathUtils.smoothstep(y,z*.52-3,z*.52+2));
    }
    if(z>5){
      c.lerp(blush,.41*fall(y+2.19,1.84)*fall(a-4.82,2.78));
      c.lerp(shadow,.53*fall(y-.1,1.79)*fall(a-3.54,2.27));
      c.lerp(liner,(masked?.86:.53)*fall(y-.42-(a-3.8)*.21,.77)*fall(a-3.56,1.97));
      c.lerp(crease,.56*fall(y+.6,.49)*fall(a-3.21,1.91));
      c.lerp(lip,.96*fall(y+6.54,.75)*exp(-((a/2.52)**4)));
      c.lerp(crease,.67*fall(y+6.49,.24)*exp(-((a/2.64)**6)));
      c.lerp(blush,.39*fall(y+4.12,1.48)*fall(a,1.24));
      c.lerp(shadow,.58*fall(y+4.41,.357)*fall(a-.91,.59));
      if(look==='warden'){
        const trail=fall(y+3.13,2.57)*fall(a-4.04-.17*sin(2.71*y),.47+.12*sin(y*2));
        c.lerp(new T.Color(0x7c2421),.94*trail);
        c.lerp(shadow,.38*fall(y+.62,1.26)*fall(a-3.77,1.72));
      }
      if(look==='ranger'){
        const dust=.39+.28*sin(8.76*p.x+4.26*y)+.15*cos(16*y)+.12*sin(p.x*71.23);
        const grime=fall(p.x+4.33,1.83)*fall(y+4.87-.54*(p.x+4.33),2.39);
        c.lerp(crease,Math.max(0,dust)*grime*.93);
        c.lerp(cut,.59*fall(y+4.13+.47*(p.x+4.53),.23)*fall(p.x+4.33,1.99));
      }
      if(halo){
        const scar=fall(p.x+4.62+.24*y+.16*sin(y*1.5),.19)*fall(y+3.15,4.74);
        c.lerp(cut,scar*.42);
      }
      if(n.y<-.37)c.multiplyScalar(1+.22*n.y);
    }
    return c.multiplyScalar(.77+.23*Math.min(1,Math.max(0,(z+3)/10))+.025*sin(p.x*15.11+p.y*26.6+z*67.1));
  });
  for(const j of both){
    const x=j*3.3,z=7.51,white=halo&&j<0;
    k.at([x,-.03,z],[0,j*.017,0],()=>{
      k.oval(white?0xf3dfd6:0xd5c6b2,skin,[0,0,0],[1.56,1.4,1.75]);
      k.oval(white?0xb3b6b6:0x2b1311,glass,[0,.04,1.64],[.752,.744,.17]);
      k.oval(white?0xe6efee:masked?0xd39b38:0x6e4c33,lens,[0,.04,1.755],[.617,.626,.127]);
      k.oval(white?0xebf3f2:0x160e10,glass,[0,.042,1.836],[.292,.307,.061]);
      k.stud(ivory,lens,[-.149,.275,1.913],.103);
    });
    const lid=[[1.89,-.15,9.39],[2.55,.21,9.43],[3.51,.451,9.37],[4.26,.48,9.11],[5.39,.523,8.75]].map(([x,y,z])=>[x*j,y,z]);
    const low=[[1.92,-.16,9.33],[2.53,-.46,9.26],[3.51,-.56,9.16],[4.23,-.35,9.04],[5.05,.18,8.78]].map(([x,y,z])=>[x*j,y,z]);
    k.sweep(0x20171c,hair,lid,[.055,.12,.17,.197,.015],.85,19,7);
    k.sweep(masked?0x291c20:0x522c24,hair,low,[.041,.062,.099,.116,.037],1,15,6);
    k.sweep(masked?0x583828:0x774e43,hair,[
      [1.33*j,masked?1.09:1.32,10.23],[2.88*j,1.48,10.17],[4.44*j,1.99,9.38],[5.41*j,1.98,8.62],[6.16*j,1.48,7.78]],
      [.111,.33,.294,.18,.028],.62,16,8,0,[0,0,1]);
    if(k.fine)for(let i=0;i<9;i++){
      const t=i/8,x=j*(2.62+t*2.41),y=.28+t*.25,z=9.48-t*t*.63;
      k.sweep(black,hair,[[x,y,z],[x+j*.11,y+.16,z+.16],[x+j*(.19+t*.18),y+.26+.12*t,z+.22]],[.063,.048,.007],1,3,4);
    }
    if(masked){
      k.stud(0x1c111b,suede,[j*5.09,-.91,8.61],.21,.086);
      for(let i=0;i<3;i++)k.stud(iron,chrome,[j*(5.72+.28*i),-.49+i*.097,8.22-.19*i],.112);
    }
    k.ring(steel,chrome,[j*7.96,-3.81,-.27],1.29,.174,1.36,[0,.68*j,0]);
    k.stud(brass,bronze,[j*8.1,-2.72,.32],.41);
  }
  if(!masked)portrait(k,halo);
}
export function lock(k,pts,tone,w=1.57,ratio=.48,angle=0,streak=0xeac687){
  const path=new T.CatmullRomCurve3(pts.map(v));
  const root=.44+.15*k.rnd();
  const profile=t=>w*(t<.2?root+(1-root)*5*t:Math.pow((1-t)/.8,.64))+.008;
  k.sweep(tone,hair,pts,profile,ratio,k.fine?20:12,k.fine?12:7,angle,[0,0,1],(c,u,t)=>{
    const light=.729+.19*sin(TAU*u*4)+.39*sin(t*PI);
    return c.clone().multiplyScalar(light);
  });
  if(k.fine)for(const i of [-1,1]){
    const lines=[];
    for(let j=0;j<=9;j++){
      const t=j*.108,a=path.getPointAt(t),b=profile(t);
      lines.push([a.x+i*.39*b,a.y,a.z+.91*ratio*b]);
    }
    k.sweep(streak,hair,lines,[.027,.059,.047,.011],1,12,4);
  }
}
export function croppedHair(k){
  const root=0xae8f72,flax=0xf3ddbf;
  k.oval(root,hair,[0,2.16,-.72],[8.12,9.61,9.63]);
  for(const s of both)for(let i=0;i<=11;i++){
    const a=.784+i*.204,x=s*sin(a),z=cos(a);
    const len=8.66+k.rnd()*3.46;
    const outer=8.94+k.rnd()*.8;
    const endY= -len+.61*k.rnd();
    const pts=[[-2.9,11.37,-.74],[x*4.3,11.06,z*5.6],[x*7.36,8.91,z*8.86],
      [x*outer,4.51,z*10.07],[x*(outer+.52),endY*.53+1.56,z*9.88],[x*(outer-.71)+s*.64,endY,z*8.99]];
    lock(k,pts,i%3?flax:0xe1b795,2.01,.52,.32,0xffeccd);
  }
  // The side part breaks up the vertical cut with long curved locks.
  for(const s of both)for(let i=0;i<12;i++){
    const t=i/11,b=s<0?-1:1;
    const q=s<0?0:1,h=8.71+3.83*t+1.54*k.rnd();
    const pigment=[0xf7dec3,0xeecda5,0xffe9cf,0xf9e0bd,0xd5ad8b][i%5];
    const front=10.75-2.42*t;
    const line=[[-2.46,11.82,3.16-4.11*t],[-2.4+s*(1.21+1.01*t),11.86,6.86-4.17*t],
      [-1.56+s*(3.11+t*2.79),9.29,front-1.17*t],[s*(5.46+t*2.19),5.4+1.71*t,front-2.06*t],
      [s*(6.71+t*2.39),.79,8.89-5.76*t],[s*(6.89+t*2.73),-4.91,7.79-6.17*t],
      [s*(6.54+t*2.63),-h,7.13-5.41*t]];
    if(q){
      line[2]=[.43+2.81*t,8.99+2.14*t,10.64-5.13*t];
      line[3]=[4.92+3.17*t,3.53+2.37*t,10.72-5.04*t];
      line[4][2]+=1.1*(1-t);
    }
    lock(k,line,pigment,1.17,.64,b*.41,0xffedd4);
  }
  for(let i=0;i<5;i++){
    const t=i/4;
    lock(k,[[-2.56,11.86,3.92+t],[-1.82+1.84*t,8.76+t,10.58-t],[1.76+2.13*t,5.63+t,11.27-.5*t],[4.71+1.12*t,1.21+3.57*t,10.71-2.95*t]],
      i%2?0xffe5c4:0xe1b991,.96,.53,.42,0xffefde);
  }
}
