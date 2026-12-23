import {PI,TAU,both,sin,cos,abs,lerp,brass,steel,edge,iron,black,tar,jet,chocolate,bronzite,bronze,metal,
  chrome,rubber,leather,hide,ebony,satin,hair} from '../forge.mjs';
import {features,lock} from '../visage.mjs';
import {spectacles} from './hats.mjs';
const copper=0x8a6949,plate=0x534a40,leatherC=0x2d2421;
export const complexion=0xd69e73;
function comb(k){
  k.oval(0x29191b,hair,[0,2.49,-.97],[8.32,9.42,9.73]);
  k.oval(plate,metal,[0,3.22,-.94],[8.81,9.41,10.21]);
  // Raised comb type split into overlapping lamellae, with a two tone crest.
  const arc=(a,x,r=0)=>[x,2.79+(9.72+r-.043*x*x)*sin(a),-1.14+(10.77+r-.05*x*x)*cos(a)];
  for(const s of both){
    k.seam(copper,bronze,Array.from({length:28},(_,j)=>arc(-.06+j*PI/26,s*2.91,.21)),.61,32);
    k.seam(iron,metal,Array.from({length:24},(_,j)=>arc(.18+j*PI/22,s*4.42,.32)),.3,32);
    for(let i=0;i<14;i++){
      const a=.21+i*.212;
      k.stud(i%2?bronzite:steel,chrome,arc(a,3.44*s,.4),.381,.32,[0,s*.2,0]);
    }
  }
  k.belt(leatherC,hide,3.41,9.09,10.34,2.51,-.26,.17,-.88,steel,.94);
  for(let i=0;i<10;i++){
    const a=i*TAU/10;
    k.stud(edge,metal,[9.11*sin(a),3.48,10.43*cos(a)-.84],.32,.23,[0,a,0]);
  }
  for(let j=0;j<(k.fine?14:10);j++){
    const a=.53+j*(k.fine?.174:.24),d=8.91+3.07*sin(a*1.44);
    k.edge(copper,metal,arc(a,-2.83,.41),arc(a,2.83,.41),1.53,1.27,.25);
    for(let i=0;i<(k.fine?5:3);i++){
      const x=(i-2)*1.04+k.rnd()*.77;
      const tone=a<1.11?0xb68347:a<1.64?0x4d3427:0x842534;
      const streak=a<1.21?0xfde6ab:0xdd6656;
      const w=d*(.81+.41*k.rnd());
      const points=[arc(a,x,.44),arc(a-.04,x*1.21,2.94),arc(a+.014,x*1.36,w*.62),
        arc(a+.048+.1*k.rnd(),x*1.73,w*.91),arc(a+.087+.1*k.rnd(),x*1.97+k.rnd(),w)];
      lock(k,points,tone,1.13,.94,.17,streak);
    }
  }
}
export function filterHead(k){
  features(k,'duelist',complexion);
  comb(k);
  spectacles(k,'duelist');
  const ribs=[[-11.04,2.91,3.11,6.7],[-10.13,4.66,4.57,7.38],[-8.8,5.43,5.05,7.59],
    [-6.7,5.97,5.08,7.78],[-4.54,6.74,4.81,7.81],[-2.1,5.91,4.17,7.45],[-.53,2.61,3.61,7.32]];
  k.form(leatherC,ebony,ribs,.86,(q,a,i)=>{if(i>4)q[1]-=abs(sin(a))*1.74},36);
  for(const s of both){
    k.seam(copper,metal,[[s*1.6,0,11.04],[s*3.97,-2.99,11.94],[s*5.85,-3.26,9.67],[7.37*s,-2.81,6.04],[8.45*s,-2.14,1.75]],.58,17);
    k.seam(iron,metal,[[s*1.68,-10.67,9.41],[s*4.86,-8.07,10.91],[s*6.61,-5.73,8.07],[s*8.46,-4.32,3.24]],.74);
    for(let j=0;j<3;j++){
      const x=s*(1.56+j*1.08),z=12.71-j*.29;
      k.edge(j===2?copper:iron,satin,[x,-3.47,z],[x*.73,-8.42,z-.27],.64,.78,.296);
    }
    k.plate(plate,metal,[s*7.71,.63,3.89],1.94,6.09,4.71,.42,[.44,.25*s,0]);
    k.stud(brass,bronze,[s*8.47,.6,4.44],1.01,.45,[0,s*1.26,0]);
    k.seam(chocolate,leather,[[7.56*s,2.52,4.91],[8.83*s,3.19,-1.41],[5.12*s,-1.62,-8.43],[3.3*s,-7.04,-7.58]],.61);
  }
  const a=[0,-5.86,11.16],b=[0,-9.79,18.42];
  k.tube(black,rubber,a,b,3.18,2.21,24);
  for(const [i,c,r] of [[.08,copper,3.51],[.31,iron,3.29],[.47,steel,3.28],[.59,plate,3.21],[.79,brass,2.86]]){
    k.tube(c,metal,lerp(a,b,i),lerp(a,b,i+.121),r,r-.21,20);
  }
  k.cable([[0,-9.69,17.63],[0,-12.5,20.13],[-3.76,-19.54,20.84],[-10.06,-22.62,16.84],
    [-11.91,-22.84,10.39],[-9.07,-19.54,5.47],[-6.78,-16.31,2.11]],1.61,0x18171a,0x3d3834,.57);
  k.tube(copper,bronze,[-8.59,-18.8,4.41],[-5.11,-15.91,1.61],2.01,2.17,14);
  k.tube(iron,metal,[-5.57,-15.91,1.93],[-4.26,-15.22,.86],2.32,2.17,16);
}
export function gasTank(k){
  k.plate(tar,rubber,[0,130.89,-11.22],16.12,29.63,6.1,2.26);
  k.tube(jet,metal,[0,112,-18.21],[0,145,-18.21],7.19,7.19,28);
  k.form(0x85764e,metal,[[111,3.7,3.65,-18.21],[113,6.82,6.81,-18.21],[116.53,7.42,7.42,-18.21],
    [119.71,7.63,7.63,-18.21],[138.16,7.51,7.51,-18.21],[141.18,7.31,7.37,-18.21],[144.06,6.31,6.31,-18.21],[146.69,4.22,4.23,-18.21],[147.41,2.36,2.39,-18.21]],1,null,40);
  for(const y of [115,125,140]){
    k.belt(chocolate,hide,y,7.89,7.94,2.62,0,.29,-18.21,bronzite,1);
    k.buckle([0,y,-26.16],4.86,3.67,[0,PI,0],edge);
  }
  k.tube(copper,bronze,[0,146,-18.17],[0,150.68,-18.17],1.89,1.69);
  k.tube(iron,metal,[-4.43,150.41,-18.19],[4.53,150.41,-18.19],1.29,1.21);
  k.ring(bronzite,metal,[0,152.2,-18.19],3.03,.41,1,[PI/2,0,0]);
  for(const s of both){
    k.edge(copper,metal,[0,152.25,-18.17],[s*2.81,152.25,-18.17],.71,.57);
    k.cable([[s*3.04,150.6,-18.27],[s*7.93,151.37,-17.36],[s*10.26,150.58,-10],[s*8.73,150.1,-4.45],[s*5.97,149.81,-.48]],.86,jet,plate,.78);
  }
}
