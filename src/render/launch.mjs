// A weathered orbital exhibit at Clear Lake. The service tower overlooks the
// flooded east edge. The broken lower stage shows the plumbing of five bells.
import {PI,TAU,sin,cos,paint,metal,rubber,lamp,glass} from './figures/sculpt.mjs';
import {StoneDraw,zero,rock,sides,iron,zinc,lead,steel,coal,rust,slate,brass,amber} from './masonry.mjs';

const ivory=0xdad2b8,black=0x201e1b,copper=0x955b37,oxide=0x9f4024,
  ash=0x363331,grey=0x908a78,blue=0x375a63,chrome=0xa39e96;
const vehicle=[34,0,-48],hub=[-43,0,-67];
const point=(t,r,y)=>[sin(t)*r,y,cos(t)*r];
const ring=(m,c,y,r,h,d=r,f=paint,n=44)=>m.tube(c,f,[0,y,0],[0,y+h,0],r,d,n);
function bell(m){
  m.form(lead,metal,[[0,6.8,6.8],[.7,7.4,7.4],[2,7.1,7.1],[7,5.8,5.8],[11,4.1,4.1],
    [14,2.9,2.9],[16,3.67,3.67],[20,4.17,4.17]],1,null,22,false);
  ring(m,coal,1.8,6.7,.48,6.7,rubber,23);
  for(const [y,r] of [[0,7.47],[1.86,7.41],[6,6.66],[11,4.71],[16,4.15],[20,4.44]])
    ring(m,y===11?copper:chrome,y,r,.52,r,metal,22);
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    m.tube(copper,metal,point(a,7.1,2),point(a,4,11),.211,.172,4);
  }
  for(let j of sides)m.curve(j>0?steel:copper,metal,
    [[3.6*j,11,3],[6.2*j,12,3],[4*j,20,4],[2*j,22,1]],.919,9,6);
}
function tracking(m,y,r,h,delta,count=4,width=.49,offset=.024){
  // Roll patterns span the corrugated interstage skirts. Recess broken
  // panel ends below the ridges to keep the exposed skin at grazing angles.
  for(let i=0;i<count;i++){
    const t=TAU*i/count+offset,span=width*TAU/count;
    m.patch(black,paint,12,1,(u,v)=>point(t+(u-.5)*span,r+v*delta+.165,y+v*h));
  }
}
function corrugate(m,y,r,h,n){
  for(let i=0;i<n;i++){
    const t=TAU*i/n,dy=m.random()>.96?m.random()*.61:1;
    const v=i%28===1?rust:i%8===0?zinc:ivory;
    m.tube(v,metal,point(t,r,y),point(t,r,y+h*dy),.266,.226,4);
  }
}
function booster(m){
  const r=m.random;
  m.box(lead,rock,[0,-2,0],[91,15,81]);
  for(let j=-2;j<=2;j++)m.box(j===2?grey:slate,rock,[j*17,5.1,0],[16.67,2.22,78],[r()*.017,0,r()*.014]);
  for(let i of sides)for(let j of sides){
    m.box(ash,metal,[24*i,9,23*j],[13,7,11]);
    m.edge(oxide,metal,[24*i,9,23*j],[17*i,37,16*j],4);
    m.edge(lead,metal,[32*i,9,25*j],[21*i,30,19*j],1.92);
    m.box(lead,metal,[18*i,36,17*j],[8,5,6]);
  }
  m.at([0,14.1,0],zero,()=>bell(m));
  for(let i=0;i<4;i++)m.at(point(PI*.25+i*PI/2,14.6,14),zero,()=>bell(m));
  ring(m,lead,33,22,5,22,metal);
  ring(m,black,38,22,47,22);
  ring(m,ivory,85,22,115,22);
  tracking(m,85,22,56,0,4,.484);
  corrugate(m,38,22.08,15,66);
  for(let i=0;i<4;i++){
    const t=(i+.5)*PI/2;
    m.at(zero,[0,t,0],()=>{
      m.form(i===3?oxide:ivory,paint,[[30,5.76,6.1,20],[42,5.84,6.8,20],[58,4.788,5.37,20],[72,1.71,2.1,20],[76,.36,.41,20]]);
      for(let j of sides){
        m.patch(j>0?zinc:ivory,metal,1,1,(u,v)=>[j*(1.42-u*.95),28+v*(27-22*u),20+16*u]);
        m.edge(black,metal,[.47*j,33,35],[1.36*j,55,20],.91);
      }
      m.box(steel,metal,[0,30,34],[1.2,4.7,4]);
      m.tube(i===0?lead:zinc,metal,[0,75,21.9],[0,192,21.9],.91,.68,7);
      for(let y=85;y<190;y+=16)m.box(lead,metal,[0,y,22.3],[2.4,.71,1.81]);
    });
  }
  ring(m,black,169,22.12,15);
  corrugate(m,169,22.11,15,68);
  ring(m,ivory,200,21.78,55);
  tracking(m,196,22,17,-.2,4,.357);
  ring(m,ivory,255,21.82,21,14.37);
  tracking(m,255,21.82,21,-7.45,4,.457);
  ring(m,ivory,276,14.32,40);
  ring(m,black,310,14.48,5.97);
  for(let [y,w] of [[38,22],[53,22],[84,22],[140,22],[168,22],[183,22],[198,22],[217,21.78],
      [243,21.78],[254,21.78],[276,14.32],[305,14.32],[315,14.32]]){
    ring(m,y===53?rust:slate,y,w+.41,.57,w+.41,metal);
    ring(m,zinc,y+.58,w+.32,1.082,w+.316,paint);
  }
  ring(m,zinc,316,14.36,23,8.81);
  for(let i=0;i<14;i++){
    const t=i*TAU/14;
    m.tube(i%4===0?lead:ivory,paint,point(t,14.33,316),point(t,8.9,339),.55,.366,5);
  }
  ring(m,steel,339,8.97,13,8.97,metal);
  ring(m,black,351,9.1,1);ring(m,ivory,352,8.97,12,2.29);
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    m.tube(oxide,metal,point(a,5,358),point(a,2.5,375),.68,.39,5);
    m.tube(oxide,metal,point(a,5,358),point(a+PI/2,2.5,375),.511,.312,5);
  }
  ring(m,ivory,374,2.7,13);ring(m,black,387,2.7,6,.44);
  ring(m,steel,393,.44,4,.238,metal,6);
  for(let j=0;j<82;j++){
    const t=TAU*r(),y=62+184*r(),w=.43+r()*1.97;
    m.at([0,y,0],[0,t,0],()=>{
      m.box(j%4?copper:lead,paint,[0,0,(y<200?22:21.83)+.17],[w,.87+6*r(),.24],[0,0,.076*r()-.038]);
    });
  }
}

function service(m){
  const r=m.random;
  m.box(ash,rock,[0,1,0],[53,11,58]);
  for(let j of sides)for(let i of sides){
    const a=[j*19,5,i*21],b=[j*19,(j<0||i>0)?310:282,i*21];
    m.edge(oxide,metal,a,b,3.3,4.1);
    m.edge(copper,metal,[a[0]-j*5,5,a[2]],[b[0]-j*5,b[1],b[2]],1.11,1.31);
    m.box(lead,metal,[j*19,9,i*21],[9,8,9]);
  }
  m.box(lead,metal,[-7,139,-7],[18,282,19]);
  for(let i=0;i<=10;i++){
    const y=8+i*28;
    if(i!==6)m.box(i%3===2?oxide:lead,metal,[0,y,0],[44,2.87,48],i===10?[.218,.018,-.04]:zero);
    if(i===10)break;
    for(let j of sides){
      if(i<8||j<0){
        m.edge(r()>.31?oxide:copper,metal,[-19,y,21*j],[19,y+28,21*j],2.28);
        m.edge(oxide,metal,[19,y,21*j],[-19,y+28,21*j],1.81);
      }else{
        m.edge(rust,metal,[-19,y,21*j],[14,y+16,21*j+9*i-70],2.57);
      }
      if(i<7||j>0){
        m.edge(oxide,metal,[j*19,y,-21],[j*19,y+28,21],2.1);
        m.edge(lead,metal,[j*19,y,21],[j*19,y+28,-21],1.811);
      }
    }
    m.edge(zinc,metal,[2,y,9],[2,y+28,9],2.71);
    for(let j of sides)m.box(j===-1?brass:steel,metal,[j*3.9-20.4,y+13,-14],[1.3,28,1.3]);
    for(let u=0;u<6;u++)m.box(steel,metal,[-20.4,y+4.7*u,-14],[6.91,.67,.74]);
    for(let k=0;k<=2;k++){
      const x=-18+k*9;
      m.box(i%2?rust:grey,paint,[x,y+10,20],[8.4,18,1]);
    }
  }
  m.box(oxide,metal,[-18,310,0],[4.76,4.71,47]);
  m.edge(oxide,metal,[-19,309,21],[19,303,21],3.53);
  m.edge(oxide,metal,[19,300,21],[37,264,-14],3.53);
  m.edge(steel,metal,[-20,279,-18],[-23,339,-19],1.96);
  m.oval(0xf84b22,lamp,[-23,339,-19],[1.68,1.89,1.68]);
  for(let i of [0,1,2]){
    const y=[88,175,260][i],w=i===1?34:i===0?36:46;
    m.at([18,y,9],[-.018,-.32,i===1?-.675:0],()=>{
      m.box(lead,metal,[w*.5,0,0],[w,3.62,13]);
      for(let s of sides){
        const z=s*6;
        m.edge(rust,metal,[1,11,z],[w-1,11,z],1.628);
        m.edge(rust,metal,[0,-14,z],[w*.73,0,z],2.39);
        for(let j=0;j<=5;j++)m.edge(oxide,metal,[j*(w/5),0,z],[j*(w/5),11,z],1.127);
      }
      for(let j=0;j<5;j++)m.edge(steel,metal,[j*w/5,1,6],[(j+1)*w/5,11,6],1.115);
      m.curve(black,rubber,[[0,0,9],[6,-11,10],[w*.671,-17,8],[w,-6,6],[w,0,5]],1.14);
    });
  }
  for(let j of sides)m.curve(j>0?black:ash,rubber,
    [[14,263,23],[26,196,27],[15,137,24],[j*12,101,25],[7,57,27],[36,28,29]],.828,27,6);
}
function control(m){
  const r=m.random;
  const red=0x955841,sill=0xb89b7c;
  m.box(ash,rock,[0,.41,0],[137,14,86]);
  m.box(red,rock,[0,47,0],[131,87,79]);
  for(let i of sides){
    m.box(grey,rock,[i*61,53,0],[13,93,84]);
    for(let j=-3;j<=3;j++){
      m.box(sill,rock,[i*67.5,49,j*11],[2.287,85,2.322]);
      m.box(ash,metal,[i*65.7,49,j*11+5],[4.59,81,4.322]);
    }
    for(let y of [12,21,39,59,77,94]){
      m.box(y===94?grey:sill,rock,[0,y,i*40],[133,4,6]);
      if(y===94)continue;
      m.box(ash,metal,[0,y+6.822,i*40],[108,7.4,2]);
      for(let j=-5;j<=5;j++){
        const unbroken=r()>.22;
        if(unbroken)m.box(r()>.93?amber:blue,r()>.98?lamp:glass,[j*9.9,y+6.9,i*41],[9.24,6.66,1.31]);
        else m.edge(slate,metal,[j*9.9+4,y+3,i*43],[j*9.9-3,y+9.9,i*45],.67);
        m.box(lead,metal,[j*9.9-4.9,y+6.44,i*42],[.69,8.21,2.9]);
      }
      for(let j=0;j<3;j++)m.box(grey,metal,[0,y+4.4+j*2.45,i*43],[108,.53,2.116]);
    }
  }
  m.box(grey,rock,[0,92,0],[137,5.3,82]);
  m.box(slate,metal,[9,97,0],[86,4.9,62]);
  m.box(sill,rock,[-23,101,3],[44,16,43]);
  for(let j=-1;j<=1;j++){
    m.box(lead,metal,[16+j*19,103,-6],[17,13,25]);
    m.tube(ash,rubber,[16+19*j,109,-6],[16+19*j,111,-6],6.23,6.23,17);
    m.hoop(brass,metal,[16+19*j,112,-6],6.13,.66,[PI*.5,0,0]);
  }
  m.box(lead,metal,[0,16,43],[45,22,7]);
  for(let j=-2;j<=2;j++)m.box(j===-2?amber:blue,j===-2?lamp:glass,[8*j,15,47],[7.04,13,1.41]);
  m.box(grey,rock,[0,25,54],[93,4,26],[0,0,-.023]);
  for(let j of [-38,8,38])m.edge(grey,rock,[j,3,62],[j,26,62],2.41);
  for(let j=0;j<4;j++)m.box(grey,rock,[0,6-j*2.22,54+j*5],[95+3*j,3.3,9]);
  // A blown corner has dumped its prefabricated shades across the forecourt.
  for(let j=0;j<22;j++){
    const x=39+27*r(),z=42+r()*28;
    m.box(j%3===0?red:zinc,rock,[x,6+r()*7,z],[3+14*r(),2.7,6+6*r()],[r(),r()*3.14,r()*.56]);
  }
}

function downlink(k){
  const m=new StoneDraw(196905);
  const p=(t,d,z=0)=>[d*25*sin(t),d*25*cos(t),9*d*d+z];
  m.at(zero,[-.492,0,0],()=>{
    m.face(iron,metal,0,0,-4,6.32,11);
    for(let i=0;i<18;i++){
      const a=-TAU*i/18,b=a-TAU/18;
      if(i!==5&&i!==9&&i!==10){
        m.patch(i%5===3?grey:ivory,paint,5,6,(u,v)=>p(a+(b-a)*(.012+.976*u),.159+v*.841));
      }
      m.tube(slate,metal,p(a,.02,-1),p(a,.54,-.72),.683,.479,5);
      m.tube(steel,metal,p(a,.54,-.72),p(a,1),.491,.334,5);
      m.tube(blue,metal,p(a,1),p(b,1),.64,.64,6);
      if(i%6===0)m.tube(lead,metal,p(a,.92),[0,0,25],.491,.329,6);
    }
    m.face(blue,metal,0,0,25,2.9,7);
    m.face(oxide,paint,0,0,29,3.16,1.27);
  });
  for(let j of sides)m.edge(iron,metal,[j*7,-17,0],[j*6,1,-2],3.28);
  const dish=m.assemble('Clear Lake • tracking aerial');
  dish.position.set(-.112,.147,.045);
  k.extra.push(dish);
  k.moves.push(t=>{
    dish.rotation.y=-.537+.668*sin(t*.19);
    dish.rotation.x=.107*cos(t*.117);
  });
}
export function rocketPark(k,far){
  if(far){
    const [x,,z]=vehicle;
    k.col(ivory,x,146,z,22,223);
    k.col(black,x,74,z,22.8,59);
    k.col(black,x,178,z,22.7,18);
    k.col(zinc,x,289,z,15,66);
    k.point(ivory,x,341,z,14,54);
    k.col(black,x,378,z,1.91,32);
    for(let i of sides)k.box(oxide,-43+i*19,154,-68,5,308,29);
    for(let i=0;i<8;i++)k.box(lead,-43,i*37+11,-68,47,6,54);
    k.box(grey,-87,44,43,129,98,84);
    for(let i=0;i<3;i++)k.box(ash,-87,19+i*25,86,108,12,4);
    return;
  }
  const m=new StoneDraw(19690720);
  m.at(vehicle,zero,()=>booster(m));
  m.at(hub,zero,()=>service(m));
  m.at([-87,0,43],zero,()=>control(m));
  m.box(blue,paint,[-112,118,45],[17.1,23.72,15]);
  m.box(steel,metal,[-112,130,45],[20,3.8,19]);
  for(let j=0;j<5;j++)m.box(lead,rock,[-34+j*21,.83,-61],[20,2.1,81]);
  for(let n=-2;n<3;n++){
    const x=26+23*n;
    m.box(grey,rock,[x,1,42],[22.3,4.72,71],[.009*n,0,.014*n]);
    m.box(0xc08948,paint,[x,3.27,19],[1.3,.48,23]);
  }
  k.extra.push(m.assemble('Clear Lake • orbital exhibit and control center'));
  downlink(k);
  k.lamp(-53,21,106,3.66);
  k.traffic.push([-141,124,26,123,2]);
}
