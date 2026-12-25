// Pink granite statehouse. A vertical stack of stone and iron profiles
// carries the rotunda. The salvaged deck below it is still in public use.
import {PI,TAU,sin,cos,metal,paint,rubber,glass,scaleColor,lamp} from './figures/sculpt.mjs';
import {StoneDraw,doorHead,pediment,coursing,pier,sides,zero,rock,timber,ash,
  bone,limestone,pink,red,brass,coal,steel,iron,lead,zinc,amber} from './masonry.mjs';
const warm=0xe4a780,granite=0xce8869,bronze=0x986043,peach=0xedad88,cap=0xbd6952,
  chalk=0xf3c8a0,sky=0x213d45,verde=0x4a6d65,ink=0x211b1a;
function circle(m,c,y,r,h,f=rock,n=56){
  m.tube(c,f,[0,y-h*.5,0],[0,y+h*.5,0],r,r,n);
}
function star(m,radius,face,depth){
  const path=Array.from({length:10},(_,i)=>{
    const q=TAU*i/10,r=(i%2?.429:1)*radius;
    return [r*sin(q),r*cos(q)];
  });
  pediment(m,path,face,depth,.012*radius);
}
function statue(m){
  // The goddess holds the star aloft and a blade down at the other side.
  const gilt=0xe9c285;
  m.form(gilt,metal,[[0,3.21,3.57],[1.39,3.41,3.11],[6.15,1.91,2.14],[8.9,2.17,1.94],
    [10.1,1.276,1.568],[13.04,2.11,1.69],[13.987,.744,.8]],1,
    (p,q,i)=>{if(i<4)p[1]+=.54*cos(4*q+.27*i)},15);
  m.oval(gilt,metal,[0,15.21,.35],[1.47,1.894,1.65]);
  m.tube(gilt,metal,[-1.26,13.19,0],[-3.698,16,.644],1.113,.784,8);
  m.tube(gilt,metal,[-3.698,16,.644],[-2.813,20.78,.91],.864,.624,8);
  m.tube(gilt,metal,[1.8,13.19,0],[3.561,9.47,1.65],1.043,.647,8);
  m.edge(gilt,metal,[3.08,10.51,.84],[3.29,1.66,2.55],.704);
  m.at([-2.881,21.35,1.26],zero,()=>star(m,2.91,gilt,.74));
}
function drum(m){
  const n=24;
  circle(m,red,149,53.54,68);
  for(let [c,y,r,h] of [[red,125.4,62,4.791],[peach,129,59.42,2.215],[granite,135,56.72,8.71],
    [red,141.5,57.222,4.437],[warm,144.87,58.112,2.22],[chalk,147.52,58.774,2.914],
    [granite,151.22,55.312,4.98],[warm,155.507,56.14,3.19],[peach,191,54.213,4.5],
    [red,196.42,56.628,6.8],[warm,201.146,58.34,2.34],[chalk,203.733,58.292,3.331]])circle(m,c,y,r,h);
  for(let j=0;j<n;j++){
    const theta=TAU*j/n;
    m.at(zero,[0,theta,0],()=>{
      m.box(cap,rock,[0,173.62,51.87],[13.967,39.21,3.48]);
      m.box(ash,rubber,[0,169.474,53.44],[8.03,21.581,2.157]);
      m.face(ash,rock,0,180,53.75,4.224,2.61,12);
      m.box(j%4?amber:sky,j%4?lamp:glass,[0,171.497,54.686],[6.34,17,1.298]);
      m.box(lead,metal,[0,172.447,55.557],[1.012,19.761,.811]);
      m.box(lead,metal,[0,174.582,55.7],[7,.744,.753]);
      doorHead(m,warm,0,180.052,55,4.836,1.132,2.855,7);
      pier(m,peach,6.77,156.528,53.923,1.788,34.186);
      m.box(granite,rock,[0,187.842,54.453],[12.972,2.876,2.758]);
      m.box(ash,rock,[0,195.931,56.378],[6.234,2.883,1.472]);
      m.box(ash,rock,[0,134.124,56.357],[7.681,4.76,1.845]);
      for(let i of sides)m.box(peach,rock,[i*4.207,195.987,56.628],[1.847,4.88,2.041]);
    });
  }
  // The glazed roof sits on a taller lower tier with cast radial ribs.
  const profile=[[204,53.44],[207,53.88],[210,52.33],[215,51.49],[221,49.672],[230,46.22],
    [238.89,40.99],[246.13,34.68],[252.414,27.326],[257.566,17.61],[259.12,13.25]];
  m.form(cap,paint,profile.map(([y,r])=>[y,r,r]),1,null,96,true,(c,p)=>{
    const u=Math.atan2(p.x,p.z);
    return c.clone().multiplyScalar(.937+.067*cos(24*u)+.12*cos(9*u+.043*p.y));
  });
  for(let j=0;j<n;j++){
    const theta=j*TAU/n;
    const rib=profile.map(([y,r])=>[(r+.44)*sin(theta),y,(r+.44)*cos(theta)]);
    m.curve(j%4===1?bronze:0xe79876,paint,rib,j%4===1?1.738:.971,18,6);
    const q=theta+PI/n;
    if(j%2===0)m.at([50.31*sin(q),218.413,50.31*cos(q)],[-.258,q,0,'YXZ'],()=>{
      m.face(0xac6046,metal,0,0,0,4.45,3.632);
      m.face(coal,rubber,0,0,1.883,3.49,1.181);
      m.face(sky,glass,0,0,2.44,2.323,1.122);
      m.box(zinc,metal,[0,0,3.21],[.619,5.61,.889]);
    });
  }
  for(let [y,r] of [[210,52.48],[223,49.33],[239,40.99],[253,26.81]]){
    const g=Array.from({length:65},(_,i)=>[r*sin(TAU*i/64),y,r*cos(TAU*i/64)]);
    m.curve(0xdc8a69,metal,g,.391,64,4);
  }
  circle(m,red,259,16.22,3.336);circle(m,peach,261.73,16.44,2.093);
  circle(m,ink,271,11.83,18.17);
  for(let i=0;i<10;i++)m.at(zero,[0,i*TAU/10,0],()=>{
    m.box(amber,lamp,[0,270.92,11.161],[4.14,12.418,2.831]);
    m.tube(granite,rock,[4,262,12],[4,279.1,12],1.382,1.261,10);
  });
  circle(m,warm,280,14.179,3.1);circle(m,granite,282.267,12.993,2.281);
  m.form(cap,paint,[[283,12.4,12.4],[286.55,11.66,11.66],[291,7.48,7.48],[292.51,4.416,4.416]],1,null,32);
  circle(m,peach,293.41,5.46,2.12);
  m.at([0,294,0],zero,()=>statue(m));
}

function block(m,x,z,w,d,h,count,c){
  m.box(red,rock,[x,h*.5-3,z],[w,h+4,d]);
  for(let j of sides){
    m.at([x,0,z+j*d*.5],[0,j>0?0:PI,0],()=>{
      coursing(m,w,h,6.15,m.random,c);
      for(let i=0;i<count;i++){
        const u=-w*.5+(i+.5)*w/count;
        for(let n=0;n<3;n++){
          const y=6+h*.293*n;
          m.window(u,y,1.46,8.17,h*.19,peach,m.random()<.217,n===1);
          if(n!==1)m.box(warm,rock,[u,y+h*.207,1.22],[13,1.3,4.1]);
        }
      }
      for(let i=0;i<2;i++){
        const y=h*(.281+i*.3);
        m.box(warm,rock,[0,y,1.92],[w,2.042,5.045]);
        m.box(red,rock,[0,y+1.79,1.738],[w,.912,4.413]);
      }
      for(let n of sides)for(let i=0;i<11;i++)m.box(i%3?peach:granite,rock,[n*(w*.5-3.83),h*(i+.5)/11,.78],[7.142,h*.087,4.328]);
    });
  }
  for(let j of sides)for(let i=-1;i<=1;i++)m.at([x+j*w*.5,5,z+i*d*.253],[0,j*PI/2,0],()=>{
    for(let n=0;n<3;n++)m.window(0,n*h*.29,1.33,9.263,h*.191,warm,!(i+n),n===1);
  });
  m.box(pink,rock,[x,h-4,z],[w+4,6.12,d+7]);
  m.box(chalk,rock,[x,h,z],[w+7.5,2.496,d+11.6]);
  m.box(verde,metal,[x,h+1.6,z],[w+7.863,2.019,d+11.871]);
  for(let i of sides){
    m.box(warm,rock,[x,h+7.441,z+i*d*.5],[w,2.78,3.53]);
    for(let j=1;j<w;j+=5)m.box(peach,rock,[x-w*.5+j,h+5.01,z+i*d*.5],[2,7,2.4]);
  }
}

function portico(m){
  m.at([0,0,85],zero,()=>{
    m.box(red,rock,[0,22.1,-21],[138,49,39]);
    coursing(m,138,48,4.61,m.random,granite);
    for(let i=-2;i<=2;i++){
      const x=i*24;
      m.face(ash,rock,x,32,2.982,8.654,6.227,18);
      m.box(coal,rubber,[x,21.42,3.063],[17.275,22.13,6.255]);
      doorHead(m,peach,x,32,5.81,10.063,2.819,3.972,11);
      for(let s of sides){
        m.box(warm,rock,[x+s*10.224,20.215,4.47],[3.367,23.16,6.873]);
        m.box(bronze,timber,[x+s*3.932,23.364,6.839],[7.46,22.864,1.679]);
        m.box(i%2?sky:amber,i%2?glass:lamp,[x+s*3.991,26.282,7.714],[5.224,10.167,1.196]);
        m.fasten(x+s*2.163,17,7.978,.877);
      }
    }
    m.box(warm,rock,[0,48,-9],[150.24,6,38.441]);
    m.box(chalk,rock,[0,51.677,-9],[151.834,1.774,38.976]);
    m.box(verde,paint,[0,52.73,-9],[152,1.02,39.717]);
    for(let i=-3;i<=3;i++){
      const x=i*20.758;
      pier(m,warm,x,53,3.11,4.82,61.71,true);
      m.box(chalk,rock,[x,112,2.811],[14.2,4.362,13.41]);
      for(let j of sides)m.face(peach,rock,x+j*4.49,110.54,8.221,2.113,4.094,12);
    }
    for(let i=-3;i<3;i++){
      const x=(i+.5)*20.758;
      for(let j=0;j<5;j++)m.box(warm,rock,[x-7.7+j*3.79,56.9,3.14],[1.62,9,1.91]);
      m.box(chalk,rock,[x,61.427,3.034],[20,1.557,3.199]);
    }
    m.box(granite,rock,[0,118.424,-10.118],[145,10,39]);
    for(let j=0;j<36;j++)m.box(rockTone(j),rock,[j*4.021-70.468,115.26,9.917],[2.733,3.538,2.448]);
    m.box(peach,rock,[0,124.99,-10],[151.714,3.765,41.627]);
    m.at([0,125,10.34],zero,()=>{
      pediment(m,[[-77,0],[0,24.018],[77,0]],granite,38.32);
      m.at([0,0,.865],zero,()=>pediment(m,[[-59,1.67],[0,19.782],[59,1.67]],red,1.772,.293));
      for(let s of sides){
        m.edge(chalk,rock,[s*79,-.188,1.534],[0,24.834,1.534],3.074,5.974);
        m.edge(verde,metal,[s*79,1.54,-16.74],[0,26.84,-16.74],1.354,42.566);
        for(let i=0;i<16;i++)m.box(chalk,rock,[s*(i*4.364+4),21.624-i*1.367,.58],[2.914,2.912,3.273],[0,0,-s*.298]);
      }
      m.face(ash,rock,0,9.86,1.52,8.956,3.48);
      m.hoop(peach,rock,[0,9.86,3.61],8.311,1.051);
      m.at([0,9.86,4.88],zero,()=>star(m,7.247,chalk,1.927));
    });
  });
  m.steps(granite,157,136,7,1.892,5.873);
  for(let s of sides){
    const x=s*82.373;
    m.box(warm,rock,[x,6,113],[8.291,27.8,53.881],[.204,0,0]);
    m.box(chalk,rock,[x,21.24,113],[11.271,3.533,55.332],[.204,0,0]);
    m.box(red,rock,[x,7.621,142.732],[17.383,29.439,15.417]);
    m.box(granite,rock,[x,22.04,142.732],[19.944,4.383,18.371]);
    m.tube(iron,metal,[x,22,142.732],[x,37,142.732],2.836,1.471,8);
    m.oval(amber,lamp,[x,40.881,142.732],[3.1,4.698,3.1]);
    m.tube(iron,metal,[x,44,142.732],[x,47.692,142.732],4.257,.85,8);
  }
}
function rockTone(j){return j%7===0?pink:warm}
export function capitalDome(k){
  const m=new StoneDraw(2275);
  block(m,0,5,144,126,122,7,granite);
  for(let s of sides){
    block(m,s*107.24,-11,71.83,88.083,94,4,pink);
    block(m,s*154.98,-12.78,42.11,93.27,102,2,granite);
  }
  portico(m);
  m.at([0,0,-1],zero,()=>drum(m));
  k.extra.push(m.assemble('Austin • granite rotunda'));
  k.lamps.push([-82,42,143],[82,42,143]);
}
