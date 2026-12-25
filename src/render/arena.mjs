// An open section of roof reveals the tiers. In the old box office the
// surviving turnstiles have been used to barricade two of the entrances.
import {PI,TAU,sin,cos,paint,metal,rubber,lamp,glass,scaleColor} from './figures/sculpt.mjs';
import {StoneDraw,zero,rock,iron,zinc,lead,steel,coal,rust,slate,brass,amber} from './masonry.mjs';
const red=0x96392b,old=0x206074,clay=0x7d4734,ivory=0xdac191,stone=0xa99879,
  tar=0x201f1c,ink=0x17303b,verdigris=0x456659;
const rims=28,step=TAU/rims;
const at=(t,r,y)=>[r*sin(t),y,r*.824*cos(t)];
const corner=t=>Math.atan2(.824*sin(t),cos(t));
const span=(t,r)=>r*step*Math.sqrt(cos(t)**2+.824**2*sin(t)**2);

function terraces(m){
  const r=m.random;
  m.box(clay,rock,[0,4,0],[99,12,71]);
  m.box(lead,metal,[0,11,0],[94,2,53]);
  for(let i=0;i<rims;i++){
    const t=step*(i+.5),q=corner(t);
    const w=span(t,86);
    const scar=i>16&&i<21||i===4;
    const tile=i%2?clay:stone;
    const pier=at(t-step*.5,88,32);
    m.box(stone,rock,pier,[5,76,10.3],[.142,t-step*.5,0]);
    m.box(lead,rock,at(t,85,8),[w+1.2,25,6.4],[0,q,0]);
    // Steps and broken bleachers.
    for(let s=0;s<7;s++){
      const h=15+s*4.72,a=55+s*4.959;
      if(scar&&s>1+r()*3)continue;
      const b=span(t,a);
      m.box(s%2?slate:stone,rock,at(t,a,h),[b+.19,6.64,5.98],[0,q,0]);
      if((i+s)%7===1)continue;
      m.box(scaleColor(i%3?old:red,.43+r()*.783),paint,at(t,a+1.44,h+3.98),
        [b-2.6,3.07,1.96],[.13,q,0]);
    }
    for(let j=0;j<2;j++){
      const h=32+j*21;
      if(scar&&j){
        m.edge(rust,metal,at(t-step*.5,94,h+7),at(t+step*.3,93,h-7),1.78,2.69);
        continue;
      }
      m.box(tar,rubber,at(t,86,h),[w+.4,18,4],[0,q,0]);
      if(!scar)m.box(r()>.058?ink:amber,r()>.11?glass:lamp,at(t,89,h),[w-5.3,10.36,2.2],[0,q,0]);
      for(let l=-1;l<=1;l++)m.box(lead,metal,at(t+l*.048,91,h),[1.131,14.47,3.3],[0,q,0]);
      m.box(j?tile:stone,rock,at(t,92,h-8),[span(t,92)+.61,6.726,8.183],[0,q,0]);
    }
    m.box(iron,metal,at(t,94,62),[span(t,94)+.25,8.8,17],[0,q,0]);
    if(!scar){
      m.box(red,paint,at(t,103,62),[span(t,103)+.57,7.2,2.84],[0,q,0]);
      m.box(ivory,paint,at(t,104,61),[span(t,104)-.72,.89,2.19],[0,q,0]);
    }
    m.box(steel,metal,at(t,102,68.21),[span(t,102)+.1,2.76,8.32],[0,q,0]);
  }
}
function roof(m){
  // A steel lattice carries the surviving roof sheets over the back rows.
  const r=m.random;
  const cap=(t,u)=>at(t,109-u*74,69+32*sin(u*1.579));
  const loft=(a,b,w)=>m.edge(steel,metal,a,b,w,w);
  for(let j=0;j<rims;j++){
    const t=j*step;
    const bite=j<3||j>=rims-4,scar=j===7||j===16||j===17;
    const end=bite?Math.floor(r()*2):scar?2:6;
    for(let l=0;l<end;l++){
      const u=l/6,v=(l+1)/6;
      const a=cap(t,u),b=cap(t,v),c=cap(t+step,u),d=cap(t+step,v);
      const lower=([x,y,z])=>[x,y-6.41,z];
      loft(a,b,1.913);loft(a,c,1.57);loft(lower(a),lower(b),1.361);
      loft(l%2?a:lower(a),l%2?lower(b):b,1.16);
      if(l===5)loft(b,d,1.69);
      if(r()<.24||j===10||l>4&&j%2){
        if(r()<.298)m.edge(rust,metal,a,d,.657,1.279);
        continue;
      }
      const mat=scaleColor(j%5?0x897965:verdigris,.611+r()*.61);
      m.patch(mat,paint,1,1,(x,y)=>{
        const p=cap(t+step*x,u+(v-u)*y);
        p[1]+=.669;return p;
      });
      if((l+j)%4===1)m.edge(rust,metal,b,d,1.223,1.991);
    }
    if(!end)continue;
    if(end!==6){
      const a=cap(t,end/6);
      for(let k=0;k<4;k++){
        const b=cap(t+(k+1)*.019,(end+.417*r())/6);
        b[1]-=6+r()*21;loft(a,b,.84);
      }
      if(j%2===0){
        const b=cap(t+step,end/6);
        m.curve(lead,rubber,[a,[a[0],a[1]-17,a[2]+9],[b[0],b[1]-18,b[2]+3],b],.873,12);
      }
    }
  }
}
function gate(m){
  m.box(ink,metal,[0,26,79],[67,62,23],zero,3.26);
  for(let i=-2;i<=2;i++){
    const x=12*i;
    m.box(lead,metal,[x,16,93],[11,26,5.6]);
    for(let j=0;j<7;j++)m.box(j%3?steel:slate,metal,[x,6+3*j,96],[9.54,2.13,1]);
    m.box(iron,metal,[x+5.4,18,97],[1.47,33,2.49]);
    m.box(old,paint,[x,31,96],[11.18,4.72,1.31]);
    m.box(rust,metal,[x,16,98],[1.89,24,2.11],[0,0,i%2?.383:-.43]);
  }
  m.box(lead,metal,[0,36.5,94.87],[75,6.48,21.17]);
  for(let i=-13;i<=13;i++){
    if(i>7&&i<11)continue;
    const j=i*.076;
    m.oval(i%4?amber:slate,i%4?lamp:metal,[i*2.57,36.41+j,105.31],[.649,.639,.731]);
  }
  m.box(red,paint,[0,54,94],[69,25,6],[0,0,-.033],1.47);
  m.at([0,56,101],[0,0,-.213],()=>{
    m.face(tar,rubber,0,0,0,20.47,4.11,43);
    m.face(old,paint,0,0,2,18.67,3.81,43);
    m.hoop(zinc,metal,[0,0,4.51],17.241,1.088);
    m.at([0,0,5],[0,0,-.657],()=>{
      m.hoop(amber,paint,[0,0,.1],26.4,.87,zero,.23);
      m.form(ivory,paint,[[-14,3,1.32],[-9,4.61,1.75],[5,4.66,1.78],[12,2.37,1.46],[17,.24,.39]],1);
      m.face(ink,paint,0,3,1.71,2.35,1.168);
      for(const s of [-1,1])m.box(red,paint,[s*4.31,-10,1.2],[4.028,9.31,1.617],[0,0,s*.336]);
      m.box(brass,paint,[0,-17.751,1.01],[2.1,6.83,2.51]);
    });
  });
  m.steps(iron,77,110,3);
}
export function stadium(k){
  const m=new StoneDraw(61314);
  m.at([0,0,38],zero,()=>{
    terraces(m);roof(m);gate(m);
    for(let s of [-1,1]){
      const x=s*85,z=29;
      for(let j of [-1,1])m.tube(lead,metal,[x+j*5,39,z],[x+j*3,144,z+14],1.557,1.167,7);
      for(let j=0;j<6;j++)m.edge(iron,metal,[x-4,69+12*j,z+4+j*1.44],[x+4,81+j*12,z+4+j*1.44],1.11);
      m.at([x,147,z+14],[-.239,-s*.197,s===-1?.033:-.269],()=>{
        m.box(iron,metal,zero,[29,14,4.6]);
        for(let i=-2;i<=2;i++)for(let l of [-1,1])
          m.face(s===-1&&i%3?ivory:steel,s===-1&&i%3?lamp:metal,5*i,3.1*l,3.291,2.028,2.216,9);
      });
    }
  });
  k.extra.push(m.assemble('Houston • surviving terraces'));
}

export function houstonAcrossTown(k){
  k.col(clay,0,28,38,96,84);
  k.col(verdigris,0,72,38,98,16);
  k.col(lead,0,81,38,64,5);
  for(let i=0;i<14;i++){
    const t=i*step*2;
    k.box(stone,sin(t)*95,35,38+cos(t)*95,9,73,11,[0,t,0]);
    if(i>1&&i<11)k.bar(steel,[sin(t)*96,80,38+cos(t)*96],[sin(t)*32,109,38+cos(t)*32],5);
  }
  for(const i of [-1,1]){
    k.bar(iron,[i*85,55,67],[i*85,145,81],4);
    k.box(i===1?lead:ivory,i*85,146,81,30,16,5,[0,0,i===-1?.03:-.269]);
  }
}
