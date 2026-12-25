// Fort Worth is the regional office and its cache, not a second numbered
// residential vault. The inset shutters close against a vertical seal.
import {TAU,PI,sin,cos,paint,metal,rubber,glass,lamp,scaleColor} from './figures/sculpt.mjs';
import {StoneDraw,sides,zero,rock,limestone,ash,steel,zinc,iron,slate,brass,lead,coal,rust,amber} from './masonry.mjs';
const marine=0x203d4a,blue=0x3b5e67,sun=0xc28a32,pale=0xbfaf92,bronze=0x735033;
const alloy=[.43,.59,.67,0];

function roundel(m){
  m.face(coal,rubber,0,0,0,12.7,1.8,51);
  m.face(blue,paint,0,0,1,11.4,1.3,51);
  m.hoop(sun,metal,[0,0,2.1],9.62,1.379);
  m.face(sun,paint,0,0,1.91,4.23,1.55,31);
  for(const s of sides){
    for(let i=-1;i<=1;i++){
      const w=i===1?23.02:i===0?19.26:14.62;
      m.box(bronze,metal,[s*(10.4+w*.5),i*4.5,1.67],[w,3.2,1.6]);
      m.box(sun,paint,[s*(10.4+w*.5),i*4.5+.36,2.52],[w,2.427,.62]);
    }
    m.box(brass,metal,[s*7.63,-7.71,1.36],[2.27,14.83,1.34],[0,0,-.413*s]);
    m.box(sun,paint,[s*6.9,-14,1.49],[9.93,2.21,1.42]);
  }
}
function bulkhead(m){
  m.box(lead,metal,[0,37,-2],[95,83,15],zero,2);
  m.box(coal,rubber,[0,36,6],[85,75,3],zero,1.44);
  for(const s of sides){
    const x=21*s;
    m.box(blue,alloy,[x,35,8],[40.45,70,2.914],zero,.91);
    m.box(marine,paint,[x,34,10.27],[32.42,56,2.01],zero,.941);
    for(let i=0;i<10;i++){
      const a=i*5.459+8;
      m.box(scaleColor(blue,.78+.478*m.random()),alloy,[x,a,11.61],[31.62,5.07,1.7],zero,.62);
      for(let j of sides)m.fasten(x+j*13.7,a,12.91,.506,lead);
    }
    for(let i=0;i<3;i++){
      const y=14+20*i;
      m.box(slate,metal,[x,y,13.49],[39.64,3.43,2.42]);
      m.box(steel,alloy,[x,y+.733,14.758],[38.87,.89,.768]);
    }
    for(let i=0;i<15;i++){
      const y=5+4.17*i;
      m.box(i%2?coal:sun,paint,[s*38.42,y,13.93],[5.06,3.48,1.332],[0,0,s*.423]);
      m.fasten(s*3.2,y,14.38,.792,zinc);
    }
    m.box(lead,metal,[46*s,33,10],[7.5,79,23]);
    for(let j=0;j<3;j++){
      const y=14+j*23;
      m.box(slate,alloy,[46*s,y,21],[9.1,12,7.8],zero,.32);
      m.face(j===2?rust:lead,metal,46*s,y,25.4,3.2,1.46,9);
      m.fasten(s*46,y,26.11,1.617,steel);
    }
    for(let j=0;j<2;j++){
      const end=s*(17+j*15),y=78+j*3.48;
      m.curve(j?brass:lead,metal,[[48*s,68,17],[47*s,75,18],[43*s,y,19],[end,y,19],[0,y+1.42,19]],1.128,19);
    }
  }
  m.box(steel,alloy,[0,75,12],[93,6,9]);
  m.face(coal,metal,0,34,15,12.8,3.4,40);
  m.face(slate,metal,0,34,17,10.76,2.776,40);
  m.hoop(amber,paint,[0,34,18.41],8.312,.846);
  m.face(ash,rubber,0,34,18.611,6.71,1.36,24);
  for(let j=0;j<10;j++){
    const a=TAU*j/10;
    m.fasten(10.017*cos(a),34+10.017*sin(a),18.68,.739);
  }
  for(let i=0;i<3;i++)m.box(steel,metal,[0,34,19.97],[1.22,12.71,1.6],[0,0,PI/3*i]);
  m.fasten(0,34,21.14,2.639,brass);
}
function offices(m,s){
  // Across the second floor one bay survives and the other has been
  // sheared open. Anchor the broken window mullions to the floor above.
  const intact=s<0;
  const deep=69,levels=intact?5:3,storey=25;
  const height=storey*levels;
  m.box(ash,rock,[s*65,height*.5-6,-27],[49,height+14,26]);
  m.box(lead,rock,[s*85,height*.439,-14],[15,height*.91,56]);
  for(let j=0;j<levels;j++){
    const y=j*storey;
    const torn=j===levels-1||j===2&&intact;
    m.box(lead,rock,[s*70,y+storey-2,-4],[54,4.3,deep+1],zero,.56);
    for(let l=0;l<2;l++){
      const x=s*(58+l*21),z=26.4;
      m.box(marine,paint,[x,y+5,z],[21,10,5]);
      m.box(sun,paint,[x,y+8.84,z+2.56],[20,.526,.68]);
      if(!torn||l===1){
        for(let p of sides){
          if(m.random()<.17)continue;
          m.box(p>0?0x314244:0x253034,glass,[x+p*4.16,y+16.75,23.41],[7.78,12.11,1.48]);
        }
        m.box(lead,metal,[x,y+16,z],[1.47,16,1.37]);
      }else{
        m.box(steel,metal,[x+2,y+19,z],[1.22,11,1.17],[0,0,.18]);
        m.box(rust,metal,[x,y+16,z+1],[16.693,1.22,1.31],[.21,.27,-.472]);
        m.curve(coal,rubber,[[x-8,y+24,z],[x-6,y+8,z+7],[x+2,y+6,z+9],[x+10,y+12,z+3]],.57,17);
      }
    }
    for(let j=0;j<3;j++){
      const x=s*(47+j*21);
      m.box(limestone,rock,[x,y+12,26],[4,26,11]);
      m.box(brass,metal,[x,y+10,32],[1.67,23,1.31]);
    }
    for(let l=0;l<3;l++){
      m.box(blue,paint,[s*92,y+10,l*20-25],[2,18,17]);
      m.box(coal,metal,[s*94,y+14,l*20-25],[2,9,15]);
    }
  }
  for(let i=0;i<11;i++){
    const x=s*(47+m.random()*39),z=44*m.random()-20;
    m.tube(i%3?rust:lead,metal,[x,height-3,z],[x+9*m.random(),height+m.random()*23,z+4],i%3?.63:1.823,.54,6);
  }
  m.box(steel,metal,[s*69,height+3,-11],[35,8,41],[.22,0,s*.041]);
  if(intact){
    for(let j=-1;j<=1;j++)m.box(iron,metal,[s*67,height+8,j*16-5],[31,12,12]);
  }else{
    m.at([81,48,44],[.321,.42,.438],()=>{
      m.box(slate,rock,[0,0,0],[5,79,29]);
      for(const i of [-1,1])m.box(ash,metal,[0,0,i*14.4],[6.2,81,1.8]);
      for(let j=0;j<6;j++){
        m.tube(j%2?lead:rust,metal,[0,37,4*j-10],[m.random()*5,39+11*m.random(),j*5-10],.621,.589,5);
      }
    });
  }
}
export function regionalOffice(k){
  const m=new StoneDraw(17712);
  m.at([-7,0,64],zero,()=>{
    for(const s of sides)offices(m,s);
    m.box(ash,rock,[0,41,-25],[109,104,61]);
    m.box(marine,paint,[0,94,6],[108,36,20],zero,2);
    for(let i=0;i<5;i++){
      const x=46-i*5;
      for(let s of sides)m.box(zinc,metal,[s*x,98.71,17.34],[1.652,27.329-1.63*i,2.89]);
    }
    m.box(steel,alloy,[0,111,3],[112,5,42],zero,.73);
    m.at([0,96,18],zero,()=>roundel(m),[.887,.887,.887]);
    m.at([0,5,13],zero,()=>bulkhead(m),[.877,.875,.871]);
    m.steps(steel,94,49,4,1.72,4.91);
    for(let s of sides){
      m.box(iron,metal,[s*48,35,22],[9,79,24]);
      for(let i=0;i<6;i++)m.box(brass,metal,[s*48,14+i*9,35],[7.49,2.06,2.89]);
      m.box(lead,metal,[s*41,72,31],[14,8,6]);
      m.box(s===1?bronze:amber,s===1?paint:lamp,[s*41,72,34.42],[9,3.14,2.1]);
    }
  });
  k.extra.push(m.assemble('Fort Worth • regional office'));
  for(let i=0;i<36;i++){
    const x=(i%3?-1:1)*(47+k.rand()*62),z=81+k.rand()*43;
    k.rock(i%2?ash:slate,x,k.h(x,z),z,4+k.rand()*8,1+8*k.rand(),3+k.rand()*6,[k.rand(),k.rand(),0]);
  }
}
