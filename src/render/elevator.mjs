// Grain bins built from corrugated sheets. A recovered elevator has a
// working housing and moving screw. Salvaging removes the exposed parts.
import {PI,TAU,sin,cos,metal,paint,rubber,lamp,cloth,scaleColor} from './figures/sculpt.mjs';
import {StoneDraw,zero,rock,sides,iron,rust,zinc,lead,coal,steel,amber,ash} from './masonry.mjs';
const sheet=0xa3a290,pipe=0x733c27,red=0xa74124,tar=0x1d1d1c,beige=0xa88158,wood=0x734128;
const p=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const seg=(m,c,f,y,r,h,R=r,n=29)=>m.tube(c,f,[0,y,0],[0,y+h,0],r,R,n);
export function bin(m,height,shade,open,picked){
  const r=m.random,R=28;
  seg(m,lead,rock,-6,29,13);
  seg(m,ash,rubber,3,27.2,height-5);
  for(let j=0;j<6;j++){
    const y=4+j*(height-4)/6,step=(height-4)/6;
    const c=j===4?pipe:scaleColor(shade,.852+r()*.211);
    seg(m,c,paint,y,R,step-.28);
    for(let u=0;u<6;u++)seg(m,j===4?rust:c,paint,y+step*u/6,R+.45,.65,R+.45,29);
    seg(m,zinc,metal,y,R+.58,1.36);
  }
  for(let j=0;j<14;j++){
    const t=j*TAU/14;
    m.edge(j%3===0?rust:steel,metal,p(t,R+.36,4),p(t,R+.36,height),1.14);
    if(j%4!==2)for(let i=0;i<3;i++){
      const y=20+r()*(height-38);
      m.tube(r()>.37?pipe:rust,paint,p(t-.061,R+.33,y),p(t-.046,R+.15,y-6-r()*14),.26+r()*.46,.26,4);
    }
  }
  // Roof panels lap towards the headhouse. A missing segment reveals
  // the dark underside only over the damaged bin.
  seg(m,coal,metal,height-1,29,17,4);
  seg(m,rust,metal,height-3,29.6,3.5);
  for(let i=0;i<20;i++){
    if(picked&&i===2)continue;
    const t=i*TAU/20;
    m.patch(i%5?scaleColor(sheet,.61+r()*.372):pipe,metal,2,1,
      (u,v)=>p(t+TAU*.05*u,30.26-26*v,height-.077+18*v));
    m.tube(i%7?lead:rust,metal,p(t,30.221,height),p(t,4,height+18),.613,.412,5);
  }
  seg(m,rust,metal,height+17,5,6,5,11);
  seg(m,iron,metal,height+22,6.7,3,4.2,11);
  for(const a of sides)m.edge(lead,metal,[a*3-5,6,29],[a*3-5,height+4,29],.918);
  for(let j=7;j<=height+4;j+=5){
    if(picked&&j>21&&j<36)continue;
    m.box(j%4===2?rust:zinc,metal,[-5,j,29],[6.9,.622,.738]);
    if(j>height*.69&&j%2===1){
      m.hoop(lead,metal,[-5,j,29.6],5.58,.39,[PI*.5,0,0]);
    }
  }
  m.at([11,7,25],[0,.357,0],()=>{
    m.box(tar,rubber,[0,7,0],[13,19,3.61]);
    if(!picked){
      m.box(red,paint,[0,7,1.9],[11,15.267,2],open?[0,-1.27,0]:zero);
      m.box(lead,metal,[0,15,3],[15,2.7,7],[.128,0,0]);
      if(open)m.box(amber,lamp,[0,13,3],[6,.921,2.2]);
    }
  });
}
export function bushel(m,j){
  // Tied canvas folds around the cord. The flat bottom is wider under load.
  const c=j%3===1?0xae9267:j%2===0?0xac8150:0xc8a374;
  const rows=[[0,3.62,3.29],[.6,4.639,4.28],[2.34,5.16,4.34],[6.5,4.74,4.214],[8.3,4.29,3.73],
    [10,3.39,2.8,.36],[11.527,1.462,1.28,.77,.234],[12.11,1,1,.83,.23],[13.775,2.337,1.948,1.734,.339]];
  m.form(c,cloth,rows,.842,(p,a,i)=>{
    const fold=cos(7*a+j*.21)*(.071+Math.max(0,i-4)*.084);
    p[0]+=fold*sin(a);p[2]+=fold*cos(a);
    if(i>6)p[1]+=(i-7)*.573*sin(5*a+.314);
  },18);
  m.hoop(wood,cloth,[.23,11.78,.819],1.291,.356,[PI/2,0,0]);
  m.curve(wood,cloth,[[.48,11.9,2.627],[1.533,10.54,2.75],[1.264,8.279,4.073]],.177,7,4);
  m.curve(wood,cloth,[[3,0,3.114],[4.241,2,3.068],[3.99,7,2.86],[2.974,9,2.65],[.79,11.47,2]],.127,9,4);
}
function screw(m){
  m.face(iron,metal,0,0,-2.46,6.79,4);
  m.face(coal,metal,0,0,.13,5.19,1);
  for(let i=0;i<5;i++){
    const t=TAU*i/5;
    m.box(zinc,metal,[2.677*sin(t),2.677*cos(t),.659],[1.912,4.292,.643],[0,.117,-t+.15]);
  }
  m.face(oxide,paint,0,0,1.5,1.196,1.13,10);
}
const oxide=0x8d3f26;
export function grain(k,open,picked){
  const m=new StoneDraw(35109+k.id.charCodeAt(0));
  for(let j=-1;j<=1;j++){
    const x=-6+j*60,h=j===0?148:110;
    m.at([x,k.h(x,0),0],zero,()=>bin(m,h,j===0?beige:sheet,open,picked));
  }
  if(!picked){
    for(let s of sides){
      const a=[-6,178,0],b=[-6+60*s,131,0];
      m.tube(lead,metal,a,b,3.576,3.18,11);
      for(let j of sides)m.edge(oxide,metal,[-6,184,6*j],[-6+s*61,137,6*j],1.474);
      for(let i=0;i<=6;i++){
        const x=-6+i*s*10,y=178-i*7.81;
        m.box(steel,metal,[x,y+3,0],[1.66,7.32,11.71],[0,0,-.693*s]);
      }
    }
    m.box(red,metal,[-6,179,0],[21,21,20]);
    m.box(lead,metal,[-6,191,0],[25,3.93,24]);
    for(let j=0;j<8;j++)m.box(iron,metal,[-16+j*2.846,179,10],[.62,20,1.14]);
    const v=new StoneDraw(768);screw(v);
    const fan=v.assemble('Grain elevator • drive fan',false);
    fan.position.set(-.006,.18,.014);
    k.extra.push(fan);
    if(open)k.moves.push(t=>fan.rotation.z=t*1.973);
    k.lamp(-6,195,1,4.2,open?amber:0xe24419);
    for(const [x,z] of [[-31,47],[-20,51],[-14,37],[-2,38],[8,39],[1,48],[23,36],[21,46]]){
      m.at([x,k.h(x,z)-.3,z],[.079*m.random(),2*m.random()-1,.063*sin(x)],()=>bushel(m,x%3));
    }
  }
  k.extra.push(m.assemble('Corrugated grain elevator'));
}
