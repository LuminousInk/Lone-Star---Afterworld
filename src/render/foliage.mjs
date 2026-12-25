// In Eden the grove is part of the settlement. The same leaf and trunk
// positions survive each stage of purification. Only their pigments change.
import * as T from '../../vendor/three.module.min.js';
import {centers,ground,townScale,berths} from './geo.mjs';
import {Foundry} from './forgework.mjs';
import {nursery,stream} from './understory.mjs';

const {sin,cos,PI}=Math,TAU=2*PI;
const crowns=[
  [0xe6371a,0xae0d12,0x862014,0xde401d,0xb92611],
  [0xab2716,0xd64727,0xe56422,0x933410,0xf24b28],
  [0x871825,0x90101e,0xc82218,0xae2522,0x96120a],
  [0x762222,0x8c101c,0x8e332a,0xac160a,0xdb2531]
];
const sage=[0x668d32,0x6a9a44,0x388042,0x9cb341,0x748341],
  fern=[0x4c732e,0x2b5c39,0x51672e,0x445b14,0x6c792d],plum=[0x74131e,0x623111,0x89141b,0x5e220e,0xb42e19],
  gold=[0xeca734,0xfe5824,0xfe6124,0xc73d1f],wood=[.836,0,.34,0];
const bark=0x493025;
const point=(p,d,q,h)=>[p[0]+d*sin(q),p[1]+h,p[2]+d*cos(q)];
const mm=a=>a.map(v=>v*1000);
function tree(m,grove,r,p,h,pigment,near){
  const spin=TAU*r();
  const sway=h*(.034+r()*.187),girth=h*(.024+.031*r()),height=h*1000;
  const curve=t=>point(p,sway*t*t+.014*h*sin(t*9),spin+t*.42,h*t);
  const n=near?12:7;
  const base=mm(p);
  m.at(base,[0,0,0],()=>{
    m.patch(bark,wood,n,near?11:5,(u,t)=>{
      const a=TAU*u+.44*t;
      const w=(1+.183*sin(3*a+.7*t)+.092*cos(5*a)+1.27*(1-t)**16)*(1-.841*t)*girth;
      const x=point(curve(t),w,a,0);
      return [x[0]*1000-base[0],t*height-2,x[2]*1000-base[2]];
    });
  });
  if(near){
    for(let j=0;j<5;j++){
      const a=j*1.22+spin,d=h*(.157+r()*.12);
      m.curve(j%2?0x38251e:0x644330,wood,
        [curve(.27),point(p,d*.3,a,h*.095),point(p,d*.72,a-.19,h*.018),point(p,d,a,.002-h*.12)].map(mm),
        girth*358,6,5);
    }
    const drape=Array.from({length:17},(_,j)=>mm(point(curve(j/20),girth*(1-j/28),spin+j*.69,0)));
    m.curve(0x812311,wood,drape,h*5.8,19,5);
  }
  for(let j=0;j<(near?7:5);j++){
    const a=spin+j*2.3999,u=.429+.077*j,root=curve(u),d=h*(.14+.155*r())*(1.56-u);
    const end=point(curve(u+.097),d,a,h*(.104+r()*.117));
    const joint=point(root,d*.57,a+.147,h*(.045+r()*.059));
    m.tube(0x463829,wood,mm(root),mm(joint),girth*464,girth*308,6);
    m.tube(0x653b24,wood,mm(joint),mm(end),girth*337,girth*62,6);
    if(near){
      for(let s of [-1,1]){
        const tip=point(end,.104*h,a+s*1.412,-.031*h);
        m.tube(bark,wood,mm(joint),mm(tip),girth*178,girth*47,5);
        grove.plant(r,3,tip,h*(.131+r()*.123),pigment,6,.47,-.33);
      }
      if(j%3===0){
        const length=h*(.213+r()*.44);
        m.curve(0x5e2516,wood,[end,point(end,.015,a,-length*.37),point(end,.007,a+.94,-length*.61),
          point(end,.009,a,-length)].map(mm),height*.004,6,4);
        for(let i=1;i<9;i++){
          grove.grow(3,point(end,.0087,a,-length*i*.118),h*.046,h*.061,pigment[i%4],i*2.773,-.414,r());
        }
      }
    }
    grove.plant(r,near&&j%2?0:3,end,h*(.223+.114*r()),pigment,near?10:11,.786,-.426);
  }
  grove.plant(r,near?2:3,curve(.97),h*.268,pigment,near?11:13,.52,-.078);
}
export function edenCanopy(stage,time){
  const g=new T.Group(),r=stream(68488),health=stage/4,plants=nursery(time),trunks=new Foundry();
  const [x0,z0]=centers.junction,h0=ground(x0,z0),size=townScale.junction;
  let count=0;
  function fruit(i,shade=false){
    const repaired=r()<health;
    return repaired?shade?fern:sage:shade?i%3?plum:fern:crowns[i%4];
  }
  function free(x,z,space){
    if(z>.027&&Math.abs(x)<.256+z*.422)return false;
    for(const [x1,z1] of berths.junction)if((x+x0-x1)**2+(z+z0-z1)**2<space*space)return false;
    return true;
  }
  for(let i=0;i<104;i++){
    const a=r()*TAU,d=.27+r()*.413,x=d*sin(a),z=.8*d*cos(a);
    if(!free(x,z,.167))continue;
    if(Math.abs(x+.79*z)<.053||Math.abs(x-.94*z)<.044)continue;
    const near=count<12&&d<.5;
    const h=(.133+r()*.142)*(1.-.37*(d-.38))*(near?1.12:.931);
    const y=ground(x+x0,z+z0)-h0;
    tree(trunks,plants,r,[x,y-.0021,z],h,fruit(i),near);
    if(near)count++;
  }
  for(let i=0;i<461;i++){
    const a=r()*TAU,d=.216+r()*.44,x=d*sin(a),z=d*.91*cos(a);
    if(!free(x,z,.14))continue;
    const y=ground(x+x0,z+z0)-h0;
    plants.plant(r,i%5?3:1,[x,y-.0041,z],.029+.041*r(),fruit(i,true),7,1.104,.07);
  }
  // Secondary growth hangs from the rim. Keep a gap across the painted
  // centre of the door and an open aisle between the sentries.
  const local=(x,y,z)=>[x,y,z].map(a=>a*.001*size);
  for(let i=0;i<114;i++){
    const a=(r()-.5)*PI*1.12,d=126+14*r(),x=d*sin(a),y=115+d*cos(a),z=r()*63-14;
    const h=size*(.012+r()*.031);
    const leaves=fruit(i,i%4===0);
    plants.plant(r,i%2?3:0,local(x,y,z),h,leaves,9,.764,-.32);
    if(i%11===0)plants.plant(r,0,local(x,y+8,z),.02*size,health>.71?sage:gold,9,1.3,.11);
  }
  for(let i=0;i<51;i++){
    const sign=i%2?1:-1,x=sign*(112+r()*41),y=17+r()*236,z=24+r()*14;
    plants.plant(r,i%3?0:2,local(x,y,z),size*(.013+r()*.037),fruit(i,i%2===1),8,.82,-.66);
  }
  for(let i=0;i<78;i++){
    const side=i%2?1:-1;
    const x=side*(46+r()*88),y=3+r()*5,z=68+r()*33;
    if(side===1&&x<109)continue;
    plants.plant(r,i%2?0:1,local(x,y,z),size*(.013+r()*.029),fruit(i,i%5!==0),9,1.51,.19);
  }
  const branches=trunks.assemble('Red jungle • branch wood',false);
  const close=new T.Group(),far=new T.Group();
  g.add(branches,close,far);plants.draw(close);plants.draw(far,true,true);
  g.userData.updatePlace=(now,focus,distance)=>{
    close.visible=distance<3.28&&g.position.distanceTo(focus)<2.37;
    far.visible=!close.visible;
  };
  g.userData.trees=count;
  return g;
}
