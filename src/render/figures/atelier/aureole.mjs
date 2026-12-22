// The commander wears a radiation badge on an articulated lens.
// Make each sector independently so it reads in both surface finishes.
import {PI,TAU,sin,cos,both,metal,bronze,chrome,satin,rubber,hide,goldLeaf,lamp,lens,black,iron,brass,gold,
  lightGold,edge,steel,bronzite,oxblood} from './forge.mjs';
import {fins,hub} from './armory.mjs';
import {features,croppedHair} from './visage.mjs';

export function trefoil(k,x,y,z,r,c=gold){
  k.stud(c,goldLeaf,[x,y,z],r*.188,r*.07);
  for(let i=0;i<3;i++){
    const angle=TAU*i/3+PI/2;
    k.sheet(c,goldLeaf,12,3,(u,t)=>{
      const a=angle+(u-.5)*PI/3,d=r*(.276+.69*t);
      return [x+d*cos(a),y+d*sin(a),z+.03*(1-t)];
    });
  }
}
function patch(k){
  const tie=[[-8.07,-3.76,.57],[-7.42,-3.08,5.23],[-6.07,-2.62,7.68],[-3.4,-2.1,9.94],[-.2,-1.56,11.45],[3.86,-.31,10.14],[7.55,1.17,5.47],[8.11,2.28,.22]];
  k.seam(black,hide,tie,.167,38);
  k.seam(black,hide,[[3.41,-.11,10.14],[5.61,3.82,8.41],[6.8,5.99,4.69],[6.6,9,-.77]],.312,23);
  k.at([3.73,.08,9.49],[.051,.284,-.19],()=>{
    k.oval(black,hide,[0,0,0],[3.35,3.33,1.09]);
    k.oval(iron,metal,[0,0,.32],[3.43,3.31,.86]);
    k.tube(black,rubber,[0,0,.73],[0,0,1.33],3.2,3.09,32);
    k.ring(bronzite,bronze,[0,0,1.37],2.94,.123,.98);
    trefoil(k,0,0,1.475,2.57,0xe9b253);
    for(let i=0;i<9;i++)k.stud(steel,chrome,[3.11*sin(i*TAU/9),3.11*cos(i*TAU/9),1.41],.113);
    k.plate(gold,bronze,[2.94,.31,.36],1.33,1.43,1.33,.29);
    k.stud(iron,metal,[2.97,.32,1.08],.41);
  });
}
export function commander(k){
  k.at([0,165.22,2.41],[-.061,.124,-.049],()=>{
    features(k,'halo',0xe2b099);
    croppedHair(k);
    patch(k);
  },[1.04,1.04,1.04]);
}

export function aureole(k){
  k.at([0,163.48,-14.67],[.048,0,-.024],()=>{
    k.ring(bronzite,satin,[0,0,-.91],19.37,2.38,1,[0,0,0],71);
    k.ring(gold,goldLeaf,[0,0,.37],18.85,1.27,1,[0,0,0],76);
    k.ring(0xffca63,lamp,[0,0,.84],17.86,.54,1,[0,0,0],76);
    k.ring(lightGold,bronze,[0,0,.33],20.43,.39,1,[0,0,0],76);
    const ray=(a,r,z=0)=>[sin(a)*r,cos(a)*r,z];
    for(let i=-10;i<=10;i++){
      const a=i*.185;
      const h=i===0?34.71:i%2?25.76:30.54;
      fins(k,ray(a-.077,20,-.82),ray(a+.077,20,-.82),ray(a,h,-1.54),.96,brass);
      k.tube(lightGold,bronze,ray(a,19.25,.21),ray(a,h,-1.18),.71,.03,8);
      k.stud(i%2?edge:oxblood,i%2?chrome:lens,ray(a,19.34,1.71),.52);
    }
    for(const j of both){
      k.tube(iron,satin,[j*14.43,-14.24,.31],[j*10.92,-27.41,-.86],2.23,2.21);
      hub(k,[j*12.96,-13.84,1.29],2.53,[0,0,0],brass,edge);
    }
  });
}
