import {drumstick} from './strut.mjs';
import * as T from '../../../vendor/three.module.min.js';
import {Sculpt,PI,sin,cos,skin,hair,leather,metal,copper,lens,glass,lerp,scaleColor} from './sculpt.mjs';

// A wild gobbler for the special harvest campaign. Its tail vanes, wings
// and mantle use the same tapered shafts with different barring and curvature.
const vane=[.45,.14,.22,0],umber=0x483328,blue=0x405f64,coal=0x20262b,gold=0xd59755,ivory=0xeac98a;
function feather(m,length,width,base,chestnut,tip,lift=0,barred=false){
  const shape=t=>Math.pow(Math.max(0,sin(t*PI)),.345)*(.64+.47*t);
  const point=(x,t,offset=0)=>[x*width*shape(t),t*length,
    offset+lift*t*t+width*(1-x*x)*.17+width*x*.029*sin(t*32)];
  const patches=barred?[0,.24,.36,.43,.54,.62,.72,.81,.94,1]:[0,.49,.7,.79,.94,1];
  const colors=barred?[base,umber,tip,umber,tip,umber,tip,coal,tip]:[base,chestnut,base,coal,tip];
  for(let i=0;i<patches.length-1;i++){
    const a=patches[i],b=patches[i+1];
    m.patch(colors[i],vane,6,i===0||b===1?5:3,(u,v)=>point(u*2-1,a+(b-a)*v));
  }
  for(let i=0;i<4;i++)m.tube(scaleColor(tip,.5),hair,point(0,i*.23,.12),point(0,(i+1)*.23,.12),width*(.074-.014*i),width*(.059-.013*i),5);
}
function tail(m){
  for(let i=-8;i<=8;i++){
    const a=i*.163,divisor=Math.abs(i)/8;
    m.at([sin(a)*6,74,-21-divisor*3],[-.51+divisor*.12,0,-a],()=>{
      feather(m,91-divisor*10,10,0x65432e,0x976746,0xe6bc83,-4.3);
    });
  }
  for(let i=-6;i<=6;i++){
    m.at([0,70,-20],[-.4,0,i*.209],()=>feather(m,69,9,blue,0x784927,0xbf8958,2));
  }
}
function leg(m,side,shank=m,foot=m){
  const x=side*12,z=side*5;
  const ankle=[x,9,z+1],hock=[x*1.12,35,z-9],knee=[x*.93,58,z+3];
  foot.oval(0x67453c,skin,ankle,[4.5,4.4,4.9]);
  shank.tube(0x965941,skin,ankle,hock,2.35,3.59);
  for(let i=0;i<11;i++){
    const a=i/11;
    shank.tube(i%2?0x9f6c4d:0x865d44,skin,lerp(ankle,hock,a),lerp(ankle,hock,a+.058),2.96+a,2.97+a,9);
  }
  m.tube(0x855241,skin,hock,knee,4.3,6.3);
  m.oval(0x745137,skin,hock,[4.1,5.35,4.5]);
  shank.tube(ivory,skin,lerp(ankle,hock,.49),[x*1.27,26,z-16],2.55,.16,10);
  m.oval(umber,vane,[x*.94,62,z],[12,21,13],[.23,0,0]);
  m.oval(coal,hair,[x*1.13,58,z-4],[10,15,12],[.32,0,0]);
  for(const i of [-1,0,1,2]){
    const rear=i===2,a=i*.57;
    const p=[x+(rear?0:sin(a)*18),3.45,z+(rear?-14:cos(a)*21)];
    const joint=lerp(ankle,p,.49);joint[1]=4.35;
    foot.tube(0xab7254,skin,ankle,joint,2.84,2.5,10);
    foot.tube(0xaa7454,skin,joint,p,2.53,1.54,10);
    for(let j=0;j<4;j++)foot.oval(0x986546,skin,lerp(joint,p,j/4),[2.7-j*.27,2.59-j*.25,2.8-j*.27]);
    foot.tube(0x4b3020,glass,p,[p[0]+(rear?0:sin(a)*4),.43,p[2]+(rear?-4:cos(a)*5)],1.8,.22,10);
  }
  if(side<0){
    shank.tube(0xb58846,copper,lerp(ankle,hock,.59),lerp(ankle,hock,.83),4.72,4.92);
    shank.bolt([x*1.1,26,z-1.24],1.45,ivory);
  }
  return {ankle,hock,knee};
}
function body(m,style,wings){
  m.oval(0x2d342f,vane,[0,87,0],[34,34,43],[-.14,0,0]);
  m.oval(0x464038,vane,[0,91,19],[29,31,28],[-.11,0,0]);
  const fine=m.fine;
  m.fine=false;
  for(let row=0;row<7;row++){
    const y=64+row*7.6,t=(y-89)/33;
    const r=Math.sqrt(1-t*t);
    const main=[0x4b3d34,0x4f3431,0x525053,0x355858,0x754934,0x5b453b,0x245358][row];
    for(let j=-5;j<=5;j++){
      const a=j*.249+(row%2?.088:0);
      m.at([sin(a)*r*30,y,17+cos(a)*r*30.3],[t*.3,a,PI+.04*j],()=>{
        m.oval(scaleColor(main,1.14+j*.035),vane,[0,1.4,-.57],[4.83,7.6,2.8]);
        m.oval(coal,hair,[0,3,-.8],[4.83,7.09,2.42]);
      });
    }
  }
  m.fine=fine;
  function wing(m,sign){
    m.oval(0x493227,vane,[sign*26,88,-2],[12,20,31],[-.31,0,.13*sign]);
    m.oval(0x593423,vane,[sign*24,84,16],[12,21,18],[-.22,0,.18*sign]);
    for(let i=0;i<9;i++){
      m.at([sign*(36+3*sin(i*.36)),92+i,17-i*.8],[-1.83-i*.077,sign*.1,sign*(PI/2-.15)],()=>{
        m.at([0,0,0],[0,0,sign*-PI/2],()=>feather(m,47+i*.9,6.7,0x554338,umber,0xcfa577,1.85,true));
      });
    }
    for(let j=0;j<6;j++){
      m.oval(j%2?0x715442:0x6d4632,vane,[sign*34,82+j*3.8,5],[6.2,7,22-j*1.2],[-.36,0,0]);
    }
    if(style.heavy){
      m.oval(0x7d8273,metal,[sign*33,95,13],[6.7,16,17],[.1,0,0]);
      m.oval(0xb98642,copper,[sign*38,96,15],[2,7,7]);
    }
  }
  for(const part of wings)wing(part.sculpt,part.sign);
  // Silky breast beard, bare caruncles and mantle.
  for(let i=-3;i<=3;i++){
    m.curve(i%2?0x1d1d1d:0x31201b,hair,[[i*1.04,98,46],[i,82,50],[i*.79,60+Math.abs(i)*2,46]],.86,10,5);
  }
  m.form(0x993424,skin,[[99,18,19,20],[114,17,16,27],[128,10.5,11,29],[142,8.5,9,27],[155,9.2,10,28]]);
  for(let i=0;i<13;i++){
    const a=(i-6)*.376;
    m.oval(i%3?0xb03128:0x872d27,skin,[sin(a)*14,118+4*cos(a),26+16*cos(a)],[4.1,6.66,5.06]);
  }
  m.tube(0x4f3225,leather,[0,123,28],[0,130,28],15.2,14);
  m.hoop(gold,copper,[0,127,28],14.7,.83,[PI/2,0,0]);
  m.oval(gold,copper,[0,123,43],[4.75,5,1.1]);
  m.bolt([0,124,44],1.23,ivory);
}
function head(m){
  m.form(0x68868b,skin,[[-12,7,8,0],[-6,9.1,10.3,0],[2,11.4,13.1,1],[9,11.6,12.2,.47],[14,9.1,9.3,-.5],[17,4.1,5,-.75],[17.25,.85,1,-1]]);
  m.oval(0xd6d7bd,skin,[0,12,1],[9.8,6.34,10.9]);
  for(const side of [-1,1]){
    m.oval(0x97312a,skin,[side*7,3,6],[5.13,5.9,6.67]);
    m.oval(coal,skin,[side*9.69,5.65,7.2],[2.3,3.6,4.2]);
    m.oval(0xe09a32,lens,[side*10.42,5.9,7.88],[2.27,2.57,2.95]);
    m.oval(0x1b1916,glass,[side*11.26,5.92,8.73],[1.56,1.93,1.91]);
    m.oval(0xfffbce,lens,[side*12.21,6.76,9.43],[.55,.57,.57]);
    m.curve(0xd3d4c2,skin,[[side*9,9,1],[side*10,9,8.4],[side*5.2,7.15,11.3]],1.45,10,6);
    m.oval(0xb03931,skin,[side*4.2,-9,9],[4.5,10,4.8]);
  }
  for(let i=-3;i<=3;i++)m.oval(0x99443c,skin,[i*2.3,-6+Math.abs(i)*1.3,10],[2.5,4.5,4]);
  m.at([0,-1,11],[PI/2,0,0],()=>{
    m.form(ivory,skin,[[0,6,5],[4,5.5,4],[12,3,2.2,1],[14,1.6,2,3],[14.5,.42,.42,5]],.84);
    m.form(0xb3773c,skin,[[0,5,2,3],[5,4,1.7,3.6],[13,1.5,1.2,3.46]],.88);
  });
  m.oval(0xdc4832,skin,[0,8,12],[4.1,5.6,4.6]);
  m.curve(0xb72725,skin,[[0,10,12],[2.3,7,16],[6.3,2,16],[7.3,-7,15],[6,-16,14]],2.32,15);
  m.oval(0xb83129,skin,[6,-16,14],[3.14,5.3,2.9]);
  m.oval(0xac3128,skin,[0,-15,11],[4.9,12.4,4.15]);
}
export function flock(style,mat,fine){
  const root=new T.Group(),frame=new Sculpt(fine),fan=new Sculpt(fine),neck=new Sculpt(fine);
  const moving=[-1,1].map(side=>drumstick(root,fine,mat,side,leg));
  const wings=[-1,1].map(sign=>({sign,sculpt:new Sculpt(fine)}));
  body(frame,style,wings);tail(fan);head(neck);
  const trunk=new T.Bone();trunk.name='Breastbone';
  trunk.add(frame.bake(mat,'Field bird'));root.add(trunk);
  function pin(name,mesh,x,y,z,local=false){
    const socket=new T.Bone();socket.name=name;socket.position.set(x,y,z);
    if(!local)mesh.geometry.translate(-x,-y,-z);
    socket.add(mesh);trunk.add(socket);return socket;
  }
  const plumage=pin('Tail',fan.bake(mat,'Tail fan'),0,70,-20);
  const crown=pin('Neck',neck.bake(mat,'Gobbler'),0,151,28,true);
  const joints=wings.map(({sign,sculpt})=>pin('Wing.'+(sign>0?'L':'R'),sculpt.bake(mat,'Wing'),sign*25,103,17));
  root.name=style.name;root.userData.style=style;
  root.userData.cycle={watch:4,march:1.025};
  root.userData.pose=(t=0,w=0)=>{
    const phase=t*2*PI/1.025,idle=t*PI*.5,still=1-w;
    const rustle=still*Math.max(0,sin(idle))**6;
    trunk.position.set(w*1.83*cos(phase),w*(-1.24+.87*cos(phase*2)),0);
    crown.position.z=28+w*4.1*sin(phase*2)+rustle*1.9;
    crown.rotation.set(.066+.035*still*sin(idle)+w*.064*sin(phase*2+.62)+rustle*.11,
      -.19+.16*still*cos(idle),-.08*still*sin(idle));
    plumage.rotation.set(.015*still*sin(idle)-.055*rustle,.019*still*cos(idle)+w*.11*cos(phase),0);
    for(let i=0;i<2;i++){
      const sign=i?1:-1;
      joints[i].rotation.set(w*.046*cos(phase*2),sign*.04*w*sin(phase),
        sign*(.02*still*sin(idle)+.15*rustle+w*.048*(1+sin(phase*2))));
      moving[i](phase,trunk.position,w);
    }
  };
  root.userData.pose(0);return root;
}
