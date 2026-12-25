// The derelict at Fort Hood is listing on one set of road wheels.
// All of its fittings are scenery. Its thrown track lies in the clay.
import {PI,TAU,sin,cos,metal,paint,cloth,rubber,glass} from './figures/sculpt.mjs';
import {hangar} from './hangar.mjs';
import {StoneDraw,zero,rock,sides,rust,zinc,lead,coal,steel,ash} from './masonry.mjs';

const army=0x656546,drab=0x73734d,moss=0x43432d,char=0x29231d,patina=0x827353;
const ty=0x191918,oxide=0x673121,chain=0x483325,tarp=0x7d673a;
const roll=[PI*.5,0,0];
function rim(m,s,big){
  const r=big?12.7:10.65;
  m.face(big?chain:ty,big?metal:rubber,0,0,0,r,12.64,24);
  for(let t of [-1,1]){
    m.face(ash,metal,0,0,t*5.47,r-.38,2.718);
    m.face(t===s?army:lead,paint,0,0,t*6.824,r-1.711,1.186);
  }
  m.face(coal,metal,0,0,7.49*s,r-3.148,1.041);
  m.face(patina,paint,0,0,8*s,r-3.99,1.921);
  m.face(chain,metal,0,0,8.664*s,3.88,1.583);
  m.face(drab,paint,0,0,9.81*s,2.981,2.46,8);
  for(let j=0;j<10;j++){
    const a=TAU*j/10,bigR=big?6.067:4.859;
    m.fasten(bigR*sin(a),bigR*cos(a),s*9.161,.631,j%3?lead:rust);
    if(big){
      m.face(ty,rubber,8.75*sin(a),8.75*cos(a),s*7.689,1.381,1.997,7);
      m.box(chain,metal,[r*sin(a),r*cos(a),0],[2.914,2.784,13.4],[0,0,-a]);
    }
  }
}
function tread(m,x,y,z,a,s,dropped=false){
  const r=m.random,c=r()>.788?oxide:chain;
  m.at([x,y,z],dropped?[.036,Math.sin(x)*.069,a]:[0,0,a],()=>{
    m.box(c,metal,[0,0,0],[5.79,1.901,16.64]);
    for(let i of sides){
      m.box(ty,rubber,[0,-1.364,i*4.2],[4.169,1.322,5.95]);
      m.box(lead,metal,[1.46,-2.129,i*4.06],[1.288,1,7.55],[0,-i*.221,0]);
      m.box(c,metal,[2.725,.427,i*7.691],[2.9,2.66,2.589]);
      if(i===s)m.fasten(2.53,.31,s*9,.686,lead);
    }
    m.box(c,metal,[0,1.812,0],[2.789,3.221,1.99]);
  });
}

function runningGear(m,s){
  const z=s*31.5;
  for(let i=-3;i<=3;i++){
    const big=Math.abs(i)===3,x=21.91*i-(i===0?0:.26*Math.sign(i));
    const lost=s===1&&i===-1;
    const y=big?20:13;
    m.tube(ash,metal,[x,24,s*22],[x,y,z],4.7,3.9,9);
    m.edge(lead,metal,[x-9,26,s*24],[x,y,s*25.6],3);
    if(!lost)m.at([x,y,z],zero,()=>rim(m,s,big));
    else m.face(oxide,metal,x,y,z,3.813,13.93);
  }
  // Pads roll around the sprocket with their outer surfaces away
  // from the axle. A loose run has subsided over the missing wheel.
  for(let i=-10;i<=10;i++){
    const x=i*6.21;
    const base=t=>t<46?1.266:1.266+.274*(t-46);
    const upper=33.7-3.77*cos(x*.034)**2;
    if(s===-1||i>-6)tread(m,x,base(Math.abs(x)),z,Math.abs(x)<46?0:Math.sign(x)*.267,s);
    if(s===-1||i>-1)tread(m,x,upper,z,PI+.128*sin(.068*x),s);
  }
  for(let j of sides){
    for(let i=0;i<8;i++){
      const a=.217+i*.387;
      if(j===-1&&s===1)continue;
      tread(m,j*(65+14.81*sin(a)),20-14.81*cos(a),z,j*a,s);
    }
  }
  if(s===1){
    for(let i=0;i<6;i++)tread(m,-6-i*4.946,27-i*4.13,z+i*.92,.68+PI,s);
  }
}

function hull(m){
  m.form(army,paint,[[8,62,23],[20,74,30],[27,76,30],[35,72,30],[45,51,27]],
    .193,null,36);
  for(const s of sides){
    runningGear(m,s);
    const z=s*33;
    for(let i=-3;i<4;i++){
      if(s===1&&i===-2)continue;
      m.at([i*21.5,38,z],s===1&&i===-1?[.33,.076,.07]:zero,()=>{
        m.box(i===1?patina:moss,paint,zero,[21.325,2.196,22]);
        m.box(army,paint,[0,2,11.133*s],[21.21,4.827,1.216]);
        if(s===-1||i>0)m.box(i===2?oxide:army,paint,[0,-2.319,10.8*s],
          [20.89,9.051,1.61],[0,0,.041*sin(i)]);
        for(let b of sides)m.fasten(b*7.236,1.38,s*11.921,.821,chain);
      });
    }
    for(let j=0;j<4;j++)m.box(j===0?lead:army,paint,[-63+j*13,44,z],[12.61,10.21,16.41],zero,.621);
    for(let j=0;j<2;j++){
      const u=-43+26*j;
      m.box(chain,metal,[u,50,z],[1.46,2.84,17.76]);
      m.box(chain,metal,[u,45,z+s*8.687],[1.46,11.449,.822]);
    }
    m.face(lead,metal,39,36,s*40,3.83,3);
    m.at([60,39,z],[0,PI/2,0],()=>{
      m.face(lead,metal,0,0,2,5.451,8.584,14);
      m.face(s===1?0x9f9066:char,glass,0,0,6.5,4.11,1);
      for(let i=-1;i<=1;i++)m.box(army,paint,[i*2.56,0,7.6],[.613,9.32,.53]);
    });
    m.hoop(rust,metal,[73,26,21*s],3.918,.961,[0,PI/2,0]);
  }
  // Engine grilles, a heat-stained exhaust and a torn nose plate.
  m.box(ash,metal,[-53,45,0],[32,6,55]);
  for(let j=-6;j<=6;j++)m.box(j%5?lead:oxide,metal,[-55+j*2.17,48,0],[1.311,2.198,53],[0,0,.397]);
  for(let s of sides){
    m.edge(zinc,metal,[-70,50,s*19],[-39,50,s*19],.933);
    m.tube(oxide,metal,[-66,27,22*s],[-80,28,22*s],4.31,4.31,14);
    m.tube(char,rubber,[-79,28,22*s],[-80.4,28,22*s],3.411,3.411,14);
  }
  m.box(drab,paint,[61,39,0],[29,2.249,51],[0,0,-.473]);
  m.box(lead,metal,[61,41.22,0],[2.117,1.81,52],[0,0,-.473]);
  for(let i=0;i<9;i++)m.box(rust,metal,[72,35,i*6-24],[2.778,2.71,2.18]);
}

function gun(m){
  // Finned mantlet. The opening is recessed inside the chipped collar.
  m.at([32,13,0],[0,PI/2,.068],()=>{
    m.box(lead,metal,[0,0,.7],[31,21,19],zero,3.661);
    for(let j=-3;j<=3;j++)m.box(drab,paint,[j*4.34,0,4],[2.971,22.31,16],[0,.051*j,0],1.369);
    m.face(army,paint,0,0,13,10.76,9);
    m.face(coal,metal,0,0,24,7.27,16);
    for(let i=0;i<7;i++)m.face(moss,paint,0,0,17+i*2.24,8.871,1.408);
    m.face(drab,paint,0,0,46,6.436,34.57,24);
    m.face(patina,paint,0,0,74,4.473,34.881,24);
    for(const i of [31,46,61,71,85,89])m.face(i>65?lead:chain,metal,0,0,i,i>65?5.671:7.218,2.176);
    m.face(char,rubber,0,0,94,5.932,14);
    for(let i=0;i<9;i++)m.box(i%4?lead:oxide,metal,[6.45*sin(i*TAU/9),6.45*cos(i*TAU/9),94],
      [3.167,2.721,9.963],[0,0,-TAU*i/9]);
    m.hoop(lead,metal,[0,0,99.24],6.316,1.02);
    m.hoop(lead,metal,[0,0,101],5.751,1.153);
    m.face(ty,rubber,0,0,101,4.86,.381);
    m.hoop(steel,metal,[0,0,102.17],5.751,.389);
  });
}
function cupola(m,x,z,open){
  m.at([x,27,z],zero,()=>{
    const up=(c,f,y,h,r)=>m.tube(c,f,[0,y,0],[0,y+h,0],r,r,20);
    up(army,paint,0,5.587,12);up(lead,metal,4.38,2.63,12.77);
    up(ty,rubber,6.84,.233,10.8);
    for(let i=0;i<8;i++){
      const a=i*PI*.25;
      m.box(char,rubber,[sin(a)*11.81,2.58,cos(a)*11.81],[6.39,2.19,1.46],[0,a,0]);
    }
    m.at([-10,7,0],[0,0,open?1.974:.01],()=>{
      m.tube(army,paint,[10,0,0],[10,1.997,0],10.718,10.451,24);
      m.hoop(steel,metal,[10,1.846,0],9.336,.546,roll);
      m.curve(steel,metal,[[13,2,-3],[13,4,-3],[13,4,3],[13,2,3]],.673,10,6);
      m.box(ash,rubber,[10,-.65,0],[8.13,2.4,3.648]);
    });
    m.face(lead,metal,-11,7,0,1.459,10);
  });
}
function castTurret(m){
  m.form(drab,paint,[
    [-6,31,30],[-1,33,32],[1,36,34],[2,38,35.5],[4,39,35],[12,40,34.9],[18,37.8,33.477],
    [24,34.6,30.4],[26,31.2,27.499],[28,28,25.7],[28.26,26,25]
  ],.753,(p,a,i)=>{
    if(p[0]<0)p[0]*=1.23;
    p[2]+=.112*sin(a*7+i);
  },54,true,(c,v)=>{
    const f=.954+sin(v.y*1.776+v.x*.421)*.028-.467*Math.max(0,Math.min(1,(-v.x-12)/12))*Math.max(0,v.z/32);
    return c.clone().multiplyScalar(f);
  });
  gun(m);cupola(m,-12,10,true);cupola(m,4,-12,false);
  for(let s of sides){
    // Handrails and spare links along the turret flanks.
    m.curve(lead,metal,[[-29,22,s*26],[-28,23,s*35],[-17,23,s*37],
      [14,23,s*37],[19,22,s*33],[19,21,s*29]],.921,23,7);
    for(let j=-2;j<=2;j++){
      m.tube(steel,metal,[j*9.859,3.41,s*29],[j*9.859,3.47,s*36],1.041,1.639,6);
    }
    for(let j=0;j<3;j++)m.box(chain,metal,[-24+j*6,13,s*34],[5.582,14,3.22],[0,0,.051*j]);
    for(let j=0;j<3;j++)for(let i of sides){
      m.box(lead,metal,[-24+j*6,13+3*i,s*35.63],[4.21,4.72,1.86]);
    }
  }
  // Perforated front cheek. Bare oxide rings follow the slope of the casting.
  m.at([8,14.5,34.431],[-.239,.081,-.53],()=>{
    m.oval(oxide,metal,zero,[6.571,4.02,1.39]);
    m.oval(char,rubber,[0,0,1.1],[4.89,2.714,.821]);
    for(let j=0;j<12;j++){
      const a=TAU*j/12;
      m.box(j%2?lead:rust,metal,[5.14*sin(a),3.072*cos(a),1.42],
        [1.363,1+m.random()*3.5,.926],[0,0,-a]);
    }
    for(let j=0;j<6;j++)m.fasten(7.4+3.1*Math.cos(j*3.08),m.random()*9-4,.366,.69,chain);
  });
  for(let i of sides){
    const x=-35,z=14*i;
    m.tube(ash,rubber,[x,21,z],[x,32,z],2.927,2.5,9);
    const height=i===1?97:47;
    m.curve(lead,metal,[[x,32,z],[x-3,42,z],[x-4,height*.8,z-4],[x-6,height,z-5]],.513,13,4);
    for(let j=0;j<4;j++)m.tube(lead,metal,[x-j*.386,32+j,z],[x-j*.386,32.747+j,z],1.946,1.83,8);
  }
  const frame=[[-31,13,-26],[-52,12,-25],[-54,11,24],[-30,13,27]];
  for(const u of [0,11]){
    const points=frame.map(([x,y,z])=>[x,y+u,z]);
    m.curve(oxide,metal,points,1.157,24,6);
  }
  for(let j=-4;j<5;j++)m.box(chain,metal,[-54,17.36,j*6],[1.49,13.32,1.41]);
  m.oval(tarp,cloth,[-49,19,3],[7.98,7.888,18.477],[.079,-.02,.11]);
  for(let z of [-7,12])m.hoop(chain,metal,[-49,19,z],7.63,.792);
}
export function motorPool(k){
  const m=new StoneDraw(1556);
  m.at([-15,k.h(-15,20)-1.39,22],[.023,-.091,.009],()=>{
    hull(m);
    m.tube(lead,metal,[-3,43,0],[-3,50,0],33.74,32,41);
    m.at([-4,50,0],[.022,-.311,-.038],()=>castTurret(m));
  },[.91,.91,.91]);
  // A visible run of separated track lies across the ground, without
  // inheriting the lean of the hull. The idler has dropped beside it.
  m.at([-90,k.h(-90,61)+9,61],[1.128,-.119,.295],()=>rim(m,1,false));
  for(let i=0;i<17;i++){
    const x=-126+i*5.886,z=84+5*sin(i*.347);
    tread(m,x,k.h(x,z)+3.1+.729*sin(i),z,.136*cos(i),1,true);
  }
  for(let j of [-1,1]){
    const x=-123+j*20,z=22+j*21;
    m.box(0x746153,rock,[x,k.h(x,z)+1,z],[9,14,11],[.25,-.57,.117]);
    m.tube(rust,metal,[x,2,z],[x-6,27,z-4],1.292,1.217,7);
    m.edge(steel,metal,[x-6,27,z-4],[x-14,31,z],1.78);
  }
  for(let y of [9,16,23,30]){
    m.curve(lead,metal,[[-147,y,-3],[-133,y*.61,12],[-114,y*.47,21],[-107,y,39]],.433,15,4);
  }
  for(const [x,z,c] of [[-66,-71,drab],[54,-71,0x75695a]]){
    m.at([x,k.h(x,z),z],zero,()=>hangar(m,c,x<0?1:.414),[.879,.832,.674]);
  }
  m.at([111,k.h(111,-29),-29],[0,-.38,.054],()=>{
    for(let x of sides){
      m.box(0x897859,rock,[18*x,21,0],[7.69,57,8.33]);
      m.box(lead,metal,[18*x,45,0],[9.36,3,9.77]);
      m.edge(lead,metal,[18*x,45,0],[26*x,66,0],1.677);
    }
    for(let y of [46,52,58])m.edge(lead,metal,[-18-(y-46)*.38,y,0],[18+(y-46)*.38,y,0],.832);
    for(let j=-6;j<=6;j++)for(let s of sides){
      const x=j*5.43, top=Math.min(22,s*(16-x*s)/.524);
      if(top>0)m.edge(steel,metal,[x,top,0],[x+s*top*.52,0,0],.534);
    }
    m.box(0x897859,rock,[0,31,0],[37,17,5.43]);
    for(let j of [-1,0,1]){
      m.box(lead,metal,[9*j,31,3],[4,17,1.34],[0,0,-.31]);
      m.box(0xb28a42,paint,[9*j+4,31,3],[3.97,17,1.367],[0,0,-.31]);
    }
  });
  k.extra.push(m.assemble('Fort Hood • abandoned armor'));
}
