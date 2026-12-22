// Travelling light with a counterweight. The staff is built in hand space.
// Grip, hose, head and spike stay aligned as the wrist moves.
import {PI,cos,sin,both,pointAt,lerp,bronzite,brass,gold,steel,iron,edge,tar,coffee,black,jet,metal,satin,bronze,
  hide,leather,rubber,lamp,lens,paint} from './forge.mjs';
import {hub} from './armory.mjs';
const archaic=0x714723,gunmetal=0x4e3f34,crimson=0x9d1514;
function head(k){
  k.at([0,54.81,-.82],[-.15,.24,0],()=>{
    k.form(gunmetal,satin,[[-4.89,6.28,6.53,.61],[-3.52,7.77,7.86,.47],[-2.97,7.92,8.01,.47],
      [-.72,8.26,8.22,.46],[3.27,8.04,8.43,.06],[7.91,7.28,7.69],[11.16,6.24,6.71],[14.42,4.56,4.91],
      [16.78,2.88,3.16],[18.62,.72,.91]],.92,null,42);
    for(const [y,r,w,c] of [[-2.61,8.16,1.53,jet],[2.23,8.47,1.18,black],[3.87,8.23,2.69,archaic],
      [5.16,8.11,.44,gold],[6.42,7.81,.62,tar],[11.37,6.43,.66,steel],[15.28,4.14,.41,black]]){
      k.belt(c,c===archaic?bronze:metal,y,r,r+.36,w,0,.2,y<3?.41:0,undefined,.961);
    }
    for(let i=-4;i<=4;i++){
      const a=.33*i;
      k.stud(black,metal,[8.22*sin(a),.53,8.53*cos(a)+.16],.44,.47,[0,a,0]);
      k.stud(brass,bronze,[7.22*sin(a),8.02,7.82*cos(a)],.31,.36,[0,a,0]);
    }
    k.tube(black,rubber,[0,-5.24,1.51],[0,-3.73,1.51],6.9,7.42,38);
    k.ring(brass,bronze,[0,-5.39,1.72],5.86,.56,1,[PI/2,0,0],38);
    k.oval(0xff910d,lens,[0,-5.36,1.77],[5.69,.69,5.61]);
    k.oval(0xffd439,lamp,[0,-5.94,1.77],[4.41,.75,4.32]);
    k.oval(0xffd143,lamp,[0,-4.04,7.85],[3.79,.81,.48]);
    for(const s of both){
      hub(k,[s*8.06,-.18,.08],4.19,[0,s*PI/2,0],jet,brass);
      k.sweep(jet,satin,[[s*8.13,1.33,2.44],[s*7.51,-5.61,4.71],[s*6.52,-10.24,4.94],[s*4.68,-14.24,4.51]],
        [1.69,1.42,.943,.061],1.14,21,9);
      k.spike([s*7.31,-4.51,-2.34],[s*7.04,-12.73,-1.57],1.52,steel);
      k.tube(iron,metal,[s*7.96,-.91,.41],[s*9.46,-9.26,.31],1.36,1.29);
      k.cable([[s*9.25,-8.72,.27],[s*7.23,-14.5,-1.47],[s*3.02,-17.29,-2.02],[s*1.62,-20.21,-.82]],1.08,black,brass,1.08);
      k.seam(brass,bronze,[[s*5.43,-3.04,6.03],[s*6.23,2.19,5.94],[s*5.39,9.34,4.76],[s*.51,18.36,1.12]],.14);
    }
  });
}
function grip(k){
  k.oval(jet,leather,[-2.96,0,-1.91],[2.73,4.81,4.82]);
  k.plate(gunmetal,metal,[-4.99,0,-1.67],2.17,7.69,6.19,.71,[0,.07,.13]);
  hub(k,[-5.49,0,-1.77],2.34,[0,-PI/2,0],iron,brass);
  for(let i=0;i<4;i++){
    const y=3.31-i*2.17;
    const p=[[-4.31,y,.23],[-2.46,y-.21,2.68],[.76,y-.32,3.14],[2.7,y-.61,1.83],[2.91,y-.75,.27]];
    for(let j=0;j<4;j++){
      k.oval(black,rubber,p[j],[1.08,.97,1.09]);
      k.tube(j%2?gunmetal:iron,j%2?satin:metal,p[j],p[j+1],1.07,j===3?.16:.99,11);
      k.tube(i===1?brass:edge,metal,p[j],lerp(p[j],p[j+1],.22),1.1,1.14,9);
    }
  }
  k.sweep(bronzite,satin,[[-3.01,3.71,-2.31],[.47,4.47,-3.51],[3.03,3.12,-1.59],[3.72,.98,1.36],[2.97,-.09,3.19]],
    [1.43,1.49,1.24,1.13,.51],1.11,22,13);
}
export function staff(k,p){
  k.at(p,[-.069,-.14,.141],()=>{
    k.tube(jet,metal,[0,-109,0],[0,47,0],1.38,1.69,19);
    for(let i=0;i<7;i++){
      const y=-100+13.91*i;
      k.tube(gunmetal,metal,[0,y,0],[0,y+11.84,0],2.11,2.01,16);
      k.tube(steel,satin,[0,y-1.27,0],[0,y+.71,0],2.29,2.11,17);
      k.tube(brass,bronze,[0,y+.73,0],[0,y+1.39,0],2.17,2.17,17);
    }
    for(const y of [-107,-98,-82,-14.59,-10.31,8.28,13.66,22.41,35.17,42.36]){
      k.tube(iron,metal,[0,y-1.09,0],[0,y+.76,0],2.41,2.41,17);
      k.tube(bronzite,bronze,[0,y+.76,0],[0,y+1.27,0],2.44,2.54,19);
    }
    k.tube(coffee,leather,[0,-9,0],[0,8.23,0],2.01,1.91,19);
    for(let i=0;i<15;i++)k.belt(i===7?brass:tar,hide,-8.24+i*1.16,2.14,2.06,.84,.48,.16);
    k.tube(iron,metal,[0,-113.7,0],[0,-106,0],.66,2.49);
    k.oval(bronzite,bronze,[0,-109.21,0],[2.47,3.51,2.49]);
    // The flexible conduit wraps the shaft above the grasp.
    const hose=[[-6.64,80.14,-2.96],[-10.46,71.18,1.38],[-11.47,59.28,2.77],[-8.59,50.15,5.11],
      [1.36,41.37,5.34],[7.36,35.95,1.12],[5.61,29.78,-2.24],[-1.47,23.29,-3.31],[-5.31,18.51,.49],[-3.82,10.79,5.24],
      [3.31,7.67,3.04],[4.46,3.36,-2.19],[2.33,-5.41,-5.72],[-3.4,-11.71,-4.56],[-3.61,-14.31,-1.22]];
    k.sweep(crimson,paint,hose,[.19,1.91,2.32,2.34,2.13,2.38,2.03,1.66,1.52],.92,93,15);
    k.seam(0xde4725,hide,hose.map(p=>pointAt(p,-1.04,.23,.92)),.16,87);
    for(let i=0;i<6;i++){
      const y=23.76+i*2.17;
      k.tube(i%2?brass:gunmetal,metal,[-1,y,-.19],[-2,y+.84,.19],2.38,2.28,14);
    }
    head(k);grip(k);
  });
}
