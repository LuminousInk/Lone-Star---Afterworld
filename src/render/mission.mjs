// The mission facade sits inside a field-built perimeter. The surviving
// carved stone and the later blast shutters have different construction.
import {PI,TAU,cos,sin,metal,rubber,paint,scaleColor,lamp} from './figures/sculpt.mjs';
import {StoneDraw,doorHead,pediment,coursing,pier,sides,zero,rock,timber,ash,
  bone,limestone,sand,brass,rust,coal,steel,iron,lead,zinc,amber} from './masonry.mjs';
const dark=0x493323,light=0xe3cda2,cedar=0x654427,blue=0x1c3246;
const curve=[[0,157.1],[7,156.8],[13.6,155.3],[18.6,152.9],[23.4,149.1],[28.7,141.91],
  [32.4,137.11],[38.21,132.33],[43.69,130.37],[52.36,129.59],[62.75,129.54],[63.1,125.18],
  [65.42,121.53],[69.42,118.38],[78.86,117.24],[99.28,117.03]];
export function crown(m){
  pediment(m,[[99.3,114.7],[-99.3,114.7],...curve.slice().reverse().map(([x,y])=>[-x,y]),...curve.slice(1)],sand,14.52);
  for(let s of sides){
    const path=curve.map(([x,y])=>[s*x,y,.83]);
    m.curve(light,rock,path,1.833,39,8);
    m.curve(ash,rock,path.map(([x,y,z])=>[x,y-2.516,z-.66]),.872,39,6);
    m.curve(limestone,rock,path.map(([x,y,z])=>[x,y-4.027,z-.66]),1.352,39,6);
  }
}
function lintel(m){
  m.box(coal,rock,[0,21.96,1.21],[39,44.1,3.24]);
  m.face(coal,rock,0,43.73,1.27,19.53,3.13,32);
  for(let i=-6;i<=6;i++){
    const x=i*2.841,h=43.21+Math.sqrt(18.64**2-x*x);
    m.box(scaleColor(i%2?cedar:dark,.931+.151*m.random()),timber,[x,h*.5,3.21],[2.651,h,1.492]);
  }
  for(let s of sides){
    const x=s*20.33;
    m.box(ash,rock,[x,22,2.94],[5.2,44.36,5.92]);
    m.box(limestone,rock,[x,22.4,4.93],[4.23,46.45,4.02]);
    for(let i=0;i<6;i++)m.box(i%3?sand:light,rock,[x,3.67+i*7.19,7.1],[4.44,6.98,1.08]);
    for(let y of [9.9,30.6,43.19,51.6]){
      m.box(lead,metal,[s*9.784,y,4.76],[16.443,2.456,.854]);
      m.box(iron,metal,[s*17.91,y,5.24],[2.113,4.151,2.377]);
      for(let i=1;i<=5;i++)m.fasten(s*i*3.013,y,5.387,.687);
    }
    m.face(iron,metal,s*4.012,26.682,5.046,2.059,1.513,10);
    m.hoop(brass,metal,[s*4.011,24.311,6.18],2.747,.488);
  }
  doorHead(m,sand,0,43.657,5.284,20.505,4.184,5.697,23);
  doorHead(m,light,0,43.657,5.065,23.489,1.813,4.644,25);
  m.box(light,rock,[0,64.832,7],[4.572,9.1,4.783]);
  m.window(0,79.224,3.08,21.78,25.439,sand,true);
  for(let i of [-1,1])m.box(sand,rock,[i*14.18,91.104,3.3],[2.36,27.842,6.642]);
  m.box(sand,rock,[0,106.71,3.648],[33.418,2.68,8]);
}
function buildNave(m){
  const r=m.random;
  m.box(ash,rock,[0,52.114,-56],[189,120,92]);
  for(let i of sides){
    m.at([92*i,0,-55],[0,PI*i/2,0],()=>{
      coursing(m,95,108,6.09,r,limestone);
      for(let j=-1;j<=1;j++){
        m.window(27*j,52.1,2.64,9.43,24.88,limestone,j===-1,true);
        m.box(sand,rock,[27*j+11.08,42,1.57],[4.7,105,7.13],[-.091,0,0]);
      }
    });
    m.box(limestone,rock,[i*93,109,-51],[10.32,4.49,89.67]);
  }
  m.at([0,0,-102],[0,PI,0],()=>{
    coursing(m,187,113,6.26,r,sand);
    for(let i=-2;i<=2;i++)m.window(i*29,51.67,1.28,13.26,27.71,bone,i%2===0,true);
  });
  for(let i=-8;i<=8;i++){
    const z=-54-i*5.03;
    m.box(i%4?steel:rust,metal,[0,112,z],[175.202,2.35,4.51]);
    for(let j of sides)m.box(i%4?iron:lead,metal,[j*43.13,119,z],[87.121,2.711,5.02],[0,0,-.146*j]);
  }
  m.box(ash,rubber,[0,126,-56],[6.51,4.181,87.42]);
}
function doorLamps(m,x){
  m.box(iron,metal,[x,49.48,7.83],[3.37,7.118,7.71]);
  m.tube(coal,metal,[x,48.978,10.53],[x,59,10.53],2.82,4.27,8);
  m.tube(amber,lamp,[x,50,10.68],[x,57.413,10.68],3.37,4.42,8);
  for(let i=0;i<6;i++){
    const a=TAU*i/6;
    m.tube(coal,metal,[x+3.68*sin(a),49.238,10.72+3.68*cos(a)],[x+4.43*sin(a),57.7,10.72+4.43*cos(a)],.44,.29,5);
  }
  m.tube(iron,metal,[x,57.164,10.716],[x,61,10.716],5.19,1.83,8);
}
function mission(m){
  buildNave(m);
  const r=m.random;
  coursing(m,197.33,116.522,4.996,r,0xc7a174);
  crown(m);
  for(let s of sides){
    for(let i=0;i<2;i++){
      const x=s*(29.41+22.09*i);
      const c=i?sand:bone;
      pier(m,c,x,1.99,4.808,3.817,67.92,true);
      pier(m,c,x,74.34,4.465,3.04,41.367,true);
      for(let y of [14.8,61.7,82.43,109.24])m.box(c,rock,[x,y,2.32],[12.741,1.979,5.348]);
      m.face(i?limestone:bone,rock,x,124.26,3.017,2.183,1.4,14);
    }
    m.box(scaleColor(ash,1.334),rock,[s*94.72,46.47,5.3],[13.19,111.4,16.54],[.097,0,0]);
    for(let j=0;j<7;j++)m.box(scaleColor(sand,.733+r()*.231),rock,[s*94.73,6.85+14.43*j,16.68-1.36*j],
      [13.742,14.171,4.675],[.1,0,0]);
    for(let j=0;j<13;j++)m.box(scaleColor(sand,.75+r()*.263),rock,[s*70.31,4.59+8.87*j,1.74],[9.08,8.62,7.43]);
    for(let y of [18.661,82.189]){
      const x=s*40.748,height=y>65?14.72:23.072;
      m.window(x,y,1.919,10.54,height,limestone,false,true);
      m.face(ash,rock,x,65.871,2.61,3.282,1.58);
      m.face(bone,rock,x,65.871,3.69,1.99,1.364);
    }
    doorLamps(m,s*60.49);
    m.box(dark,timber,[s*82.1,79,1.94],[3.18,17.88,1.867]);
    m.box(ash,rock,[s*82.1,78.62,2.46],[2.38,14.18,1.418]);
  }
  for(let [w,h,y] of [[160,4.08,2.56],[124,3.288,70.19],[119.127,2.876,73.34],[127.12,3.413,115.77]])
    m.box(light,rock,[0,y,4],[w,h,10.2]);
  // Worn central roundel and old stonework take the place of a printed sign.
  m.face(ash,rock,0,134,1.27,9.75,2.65,24);
  m.face(blue,paint,0,134,3.651,8.759,2.68,24);
  m.hoop(brass,metal,[0,134,4.56],8.73,.794);
  for(let i=0;i<5;i++){
    const a=i*TAU/5;m.box(bone,rock,[2.47*sin(a),134+2.47*cos(a),5.23],[2,6.118,1.217],[0,0,-a]);
  }
  lintel(m);
}
function barricade(m,s){
  const r=m.random;
  m.at([s*132,-2,86],[0,s*.284,0],()=>{
    m.box(ash,rock,zero,[54,20,61]);
    // Overlapping canvas bags follow a C-shaped parapet.
    for(let j=0;j<6;j++){
      for(let i=0;i<10;i++){
        const a=TAU*(i+(j%2)*.494)/10;
        if(j>3&&i>6)continue;
        const z=25*cos(a);
        m.box(scaleColor(0x877950,.81+.35*r()),timber,[25*sin(a),10+5.31*j+r()*.51,z],
          [16.43,6.754,9.673],[.12*r(),a,r()*.13],1.79);
      }
    }
    m.tube(iron,metal,[0,0,0],[0,49,0],9.5,7.2);
    m.face(iron,metal,0,44.8,6.19,6.42,17.37,10);
    m.box(lead,metal,[0,54.974,5.45],[17.33,12.87,28.4],zero,1.478);
    for(let i of sides){
      m.box(0x496061,paint,[11.01*i,56.174,15.46],[12.447,18.663,4.473],[-.27,-i*.16,0],.899);
      m.face(iron,metal,i*4.2,54.89,31.15,2.47,28.813,10);
      m.face(coal,rubber,i*4.2,54.89,46.487,3.47,6.875,10);
      m.face(zinc,metal,i*4.2,54.89,49.88,2.731,.69,10);
      m.face(coal,rubber,i*4.2,54.89,50.321,1.733,.53,10);
    }
    m.box(rust,metal,[0,61.11,-4],[18.15,3.631,9.787]);
  });
}
export function chapel(k){
  const m=new StoneDraw(8173);
  m.at([0,9,109],zero,()=>mission(m));
  for(let s of sides)barricade(m,s);
  m.steps(limestone,83,144,4,2.6,6.82);
  m.box(limestone,rock,[0,3,115],[75,12,14]);
  k.extra.push(m.assemble('San Antonio • mission church'));
  k.lamps.push([60,63,120]);
}
