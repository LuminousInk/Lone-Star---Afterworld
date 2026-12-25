// Dyess. The belly of a twin-engined jet has ground through a line
// of expansion joints. One wing is off and the cockpit is scavenged.
import {PI,TAU,sin,cos,scaleColor,metal,paint,cloth,glass,rubber} from './figures/sculpt.mjs';
import {hangar,controlTower} from './hangar.mjs';
import {StoneDraw,zero,rock,sides,ash,lead,steel,zinc,rust,iron,coal,bone} from './masonry.mjs';

const black=0x191919,enamel=0xbcb392,flame=0xae4323,silver=0x9f9e8c,cobalt=0x2c4750,scale=0x464036;
const band=(m,c,z,d,r,R=r,f=paint,n=25)=>m.tube(c,f,[0,0,z],[0,0,z+d],r,R,n);
const twice=(m,c,f,n,k,point)=>{
  m.patch(c,f,n,k,point);m.patch(c,f,n,k,(u,v)=>point(1-u,v));
};

function nacelle(m,scorched){
  band(m,coal,-32,5,7.3,8,metal);
  band(m,lead,-38,7,6.2,7.3,metal);
  band(m,scorched?scale:steel,-30,15,8,13.8,metal);
  band(m,scorched?ash:silver,-15,38,13.8,15);
  for(let i=0;i<32;i++){
    const a=TAU*i/32;
    m.tube(i%5?lead:rust,metal,[6.5*sin(a),6.5*cos(a),-36],[12.9*sin(a),12.9*cos(a),-14],.533,.437,6);
    if(i%3===0)m.edge(i%2?steel:rust,metal,[13.85*sin(a),13.85*cos(a),-14],[15.02*sin(a),15.02*cos(a),22],.373);
    if(scorched&&i<8)continue;
    m.box(i%6?oxide:steel,metal,[7.1*sin(a),7.1*cos(a),28],[1.02,10.37,1.63],[0,.528,-a+.046]);
  }
  for(let [z,r] of [[-35,6.74],[-21,12.48],[-15,14.33],[6,14.956],[21,15.44]])
    m.hoop(rust,metal,[0,0,z],r,.816,zero);
  band(m,scorched?oxide:flame,22,5,15.7,14.66);
  band(m,black,27,1,13.633,13.633,rubber);
  for(let i=0;i<5;i++)m.hoop(i===4?zinc:iron,metal,[0,0,28+i],13.573+.28*sin(i),1.184);
  band(m,lead,28,6.24,3.411,1.32,metal,15);
  if(!scorched)band(m,enamel,31,2.42,2.42,1.01);
  for(let j=0;j<9;j++)m.box(lead,metal,[14,0,j*1.874-11],[1.969,7.939,.764],[0,.312,0]);
}
const oxide=0x682d1f;

function wing(m,side){
  const broken=side===-1;
  // The root still carries part of the sheared main spar.
  const pos=(u,v,h=0)=>{
    const chord=83-52*u,profile=Math.pow(Math.max(0,sin(PI*v)),.547);
    let x=14+u*123;
    if(broken&&u>.437)x-=2.6*sin(17*v)+.8*cos(37*v);
    return [side*x,-4.84+u*8.5+h*profile*(5.822-3.832*u),42-u*77-v*chord];
  };
  const panels=broken?7:15;
  for(let j=0;j<panels;j++){
    const a=j/15,b=(j+1)/15;
    const c=scaleColor(j===13?flame:j===12?enamel:j%6===1?steel:silver,.793+m.random()*.327);
    for(let s of sides){
      if(j===6&&broken&&s===1)continue;
      m.patch(c,metal,3,14,(u,v)=>pos(a+(b-a)*(side*s>0?u:1-u),v,s));
    }
    m.curve(lead,metal,Array.from({length:9},(_,i)=>pos(a,i/8,1)),.366,11,4);
    for(let i of [.11,.28,.66,.76])m.fasten(...pos(a,i,1),.481,iron);
    if(j>1)m.edge(lead,metal,pos(a,.798,1),pos(b,.798,1),.69);
  }
  if(broken){
    for(let i=0;i<13;i++){
      const a=m.random()*.12+.422,v=i/13;
      m.edge(i%2?lead:rust,metal,pos(.367,v),pos(a,v,m.random()*3-1),i===5?2.457:1.221);
      if(i%2===0)m.curve(coal,rubber,[pos(a,v),pos(.538,v,-1),pos(.521,v,-3.19)],.47,9,5);
    }
  }else{
    m.patch(iron,metal,10,2,(u,v)=>pos(1,u,v*2-1));
    for(let t of [.49,.78]){
      m.edge(zinc,metal,pos(t,.728,1),pos(t,.92,1),1.437);
    }
    // Faded continuity stripe and small inspection blisters.
    m.tube(flame,paint,pos(.968,.21,1.02),pos(.968,.677,1.13),1.782,1.128,11);
    // The roundel is painted along the airfoil surface.
    const enamelAt=(x,y,h)=>{
      const t=.53+x/123;
      const p=pos(t,.437+(y-.43*x)/(83-t*52),1);
      p[1]+=h;return p;
    };
    for(let i=0;i<10;i++){
      const polar=j=>{const a=j*PI*.2,r=j%2?4.341:10.259;return [r*sin(a),r*cos(a)]};
      const [x,y]=polar(i),[X,Y]=polar(i+1);
      m.patch(cobalt,paint,6,3,(u,v)=>{
        const a=-TAU*(u+i)/10,r=.01+v*12.83;
        return enamelAt(cos(a)*r,sin(a)*r,.273);
      });
      m.patch(i%3?bone:enamel,paint,2,3,(u,v)=>{
        const r=.018+.979*v;
        return enamelAt((x+u*(X-x))*r,(y+u*(Y-y))*r,.471);
      });
    }
    for(let j of sides){
      for(let [w,c,h] of [[4.161,cobalt,.246],[2.942,bone,.477],[.891,oxide,.721]]){
        m.patch(c,paint,4,2,(u,v)=>enamelAt(j*16.33+u*11.628-5.814,w*(2*v-1),h));
      }
    }
  }
  m.at([side*46,-14,10],[0,.027*side,0],()=>nacelle(m,broken));
}

function fuselage(m){
  const r=m.random;
  // Ring stations follow the pressure cabin from the battered tail
  // cone to the black radome. A seam hides each change of alloy.
  const stations=[[-118,3,4,14],[-115,5,6,13],[-94,7,9,12],[-69,11,12,9],
    [-43,14,14,5],[-20,17,17,2],[5,18,18,0],[36,18,18,0],[55,17,17,0],
    [73,15,14,0],[82,13,12,-1],[87,11.36,11.23,-1.66],[93,8.24,8.582,-1.72],[101,2.74,3.747,-1.83],[102,1,2,-1.94]];
  for(let i=0;i<stations.length-1;i++){
    const [z,a,b,y]=stations[i],[z1,a1,b1,y1]=stations[i+1];
    const pos=(u,v,s=1)=>[s*sin(u*TAU)*(a+v*(a1-a)),y+v*(y1-y)+s*cos(u*TAU)*(b+v*(b1-b)),z+(z1-z)*v];
    for(let j=0;j<16;j++){
      if(i===4&&j>=13||i===3&&j===14)continue;
      const c=i>9?coal:i===3?oxide:j===7||j===8?scale:i===9?flame:silver;
      const stain=i===5&&j>=11?.42:.865;
      m.patch(scaleColor(c,stain+r()*.166),i>9?rubber:metal,3,2,(u,v)=>pos((j+1-u)/16,v));
      if(i<10)m.tube(j%4?lead:rust,metal,pos(j/16,0),pos(j/16,1),.249,.229,5);
    }
    m.hoop(i%4?lead:rust,metal,[0,y,z],a,.397,zero,b/a);
    if(i===3||i===4||i===5){
      m.hoop(i===4?rust:lead,metal,[0,y,z],a-1.222,.933,zero,b/a);
      for(let j=0;j<6;j++)m.tube(lead,metal,pos(.776+j/26,0,.83),pos(.776+j/26,1,.782),.52,.537,5);
    }
    if(i>2&&i<10)for(let j=0;j<26;j++)m.fasten(...pos(j/26,.91),.386,j%3?steel:rust);
  }
  band(m,iron,17,34,14.616,15.14);
  for(let s of sides){
    m.box(oxide,paint,[16.91*s,2,23],[2.27,9,41],[.051,0,s*.014]);
    for(let j=0;j<6;j++){
      const z=6+j*6;
      m.tube(black,rubber,[s*16.31,2,z],[s*18.36,2,z],1.976,1.756,11);
    }
  }
  m.at([0,14,49],zero,()=>{
    m.box(lead,metal,[0,0,0],[19,7.64,38.87],zero,2.951);
    m.box(black,rubber,[0,4.337,0],[17.633,2.87,34.631]);
    for(let i of [-1,1]){
      m.box(oxide,cloth,[0,9,9.67*i-3.381],[10.47,13,4.167],[-.217,0,0],1.71);
      m.box(ash,rubber,[0,16,9.67*i-4.71],[7.127,4.83,5.254],[-.178,0,0],1.16);
      m.tube(iron,metal,[0,5,9.67*i+2],[0,11,9.67*i+3],.68,.566,6);
    }
    // One broken panel. The open side reveals both seats and the sill.
    const spans=[[-21,2,6],[-14,15,10],[-9,16,11],[3,17.3,11],[13,14.4,10],[19,11,9],[25,2.37,5]];
    const at=(i,t)=>[cos(PI*t)*spans[i][2],5+sin(PI*t)*spans[i][1],spans[i][0]];
    for(let i=0;i<spans.length;i++){
      m.curve(zinc,metal,Array.from({length:9},(_,j)=>at(i,j/8)),.696,14,5);
      if(!i)continue;
      for(let s of [0,.5]){
        if((s===.5||i===4)&&i<5&&i>1)continue;
        twice(m,0x35414a,glass,6,1,(u,v)=>at(i-1+v,s+.5*u));
      }
      for(let x of [0,.5,1])m.edge(lead,metal,at(i-1,x),at(i,x),.773);
    }
  });
}

function fin(m){
  const pts=[[-119,15],[-120,62],[-107,62],[-67,17],[-69,12]];
  for(let s of sides){
    m.at([0,0,0],[0,0,.149],()=>{
      const P=(t,u)=>[s*(3.29-1.91*u),15+u*47,-119-u+t*(51-38*u)];
      m.patch(silver,metal,4,7,(u,v)=>P(s<0?u:1-u,v));
      m.patch(flame,paint,4,2,(u,v)=>{
        const p=P(s<0?u:1-u,.731+.229*v);
        p[0]+=.327*s;return p;
      });
      for(let i=0;i<4;i++){
        const [z,y]=pts[i],[Z,Y]=pts[i+1];
        m.edge(lead,metal,[0,y,z],[0,Y,Z],2.738,4.836);
      }
      m.edge(steel,metal,P(.286,0),P(.286,1),.96);
      m.edge(lead,metal,P(0,0),P(0,1),.962);
    });
    const p=(u,v)=>[s*(4+39*u),14+6*u,-82-29*u-(32-21*u)*v];
    twice(m,s===1?silver:rust,paint,6,3,p);
    for(let a of [0,1])m.edge(lead,metal,p(0,a),p(1,a),1.926);
  }
}
function runway(m,k){
  const r=m.random;
  for(let x=-3;x<=3;x++)for(let j=0;j<5;j++){
    if(Math.abs(x)>1&&j===4||x<-1&&j===0||x===3&&j!==1||r()<.091)continue;
    const u=39*x,v=-35+j*39;
    const y=k.h(u,v);
    m.at([u,y-1+r()*1.17,v],[r()*.044-.02,r()*.061-.031,.084*(r()-.52)],()=>{
      m.box(scaleColor(0x675d52,.687+r()*.444),rock,[0,-2.4,0],[38.64,8,38.6]);
      if(j===3)m.box(0xb69864,rock,[0,1.693,-3],[36.3,.197,3],zero);
      if(j===4||x===0){
        const v=-9+14*r();
        m.curve(ash,rock,[[-17,1.61,v],[-3,1.567,v+6],[4,1.57,v+3],[19,1.61,v+7]],.332,13,4);
      }
    });
  }
  for(let i=0;i<35;i++){
    const x=r()*171-88,z=74+r()*47,y=k.h(x,z)+2.45;
    if(i%4===0)m.tube(oxide,metal,[x,y,z],[x+11*r(),y+4*r(),z+11],.672,.81,6);
    else m.box(i%2?lead:rust,metal,[x,y,z],[1+r()*9,.872+r(),1+r()*4],[r()*.493,r()*3,r()*.184]);
  }
}

export function airstrip(k){
  const m=new StoneDraw(41778);
  m.at([-55,k.h(-55,-47),-47],zero,()=>hangar(m,steel),[.872,.901,.668]);
  m.at([87,k.h(87,-73),-73],[0,-.31,-.028],()=>controlTower(m),[.907,.957,.907]);
  runway(m,k);
  m.at([-8,23.06,38],[.047,-.749,.081],()=>{
    fuselage(m);fin(m);for(let s of sides)wing(m,s);
  },[.842,.842,.842]);
  k.extra.push(m.assemble('Dyess • twin jet and damaged cab'));
}
