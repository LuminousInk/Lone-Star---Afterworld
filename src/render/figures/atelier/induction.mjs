// The magnetic carbine and both gripping hands use the same mounting
// transform. They follow the chest while the free wrist clears the stock.
import {PI,both,pointAt,iron,steel,metal,satin,paint,hide,bronze,rubber,lamp,lens,brass,bronzite,tar,black,jet,
  edge} from './forge.mjs';
const coil=0x38aaff,glint=0x9ddfff,blue=0x385060;

function assembly(k){
  k.plate(tar,rubber,[-20,0,0],22,7.43,5.55,.74);
  k.plate(iron,metal,[-31.11,-1.71,0],3.18,14.31,6.08,.58,[0,0,.13]);
  k.plate(black,rubber,[-32.61,-1.71,0],1.82,14.13,6.22,.43,[0,0,.13]);
  for(const s of both){
    k.edge(steel,metal,[-29.37,-6.84,s*2.02],[-6,1.89,s*2.02],1.48,1.37,.28);
    k.plate(0x672a22,hide,[-20,2.56,s*3.07],18.73,4.62,.88,.37);
    k.plate(brass,metal,[-20,2.56,s*3.58],9.73,.72,.22,.07);
    k.stud(steel,satin,[-29.11,1.57,s*3.19],1.06);
  }
  k.plate(jet,ebonyLook,[-.56,-8,0],4.72,12.87,4.34,.71,[0,0,-.17]);
  k.plate(iron,metal,[4.73,-7,0],8.01,1,2.08,.27);
  k.plate(iron,metal,[8.61,-4.72,0],.94,5.23,2.31,.24,[0,0,.18]);
  k.seam(steel,satin,[[4,-3,0],[3.51,-4.21,0],[4.13,-5.85,0]],.38);
  k.plate(iron,metal,[5.21,.74,0],34.39,11.08,8.19,1.28);
  k.plate(black,metal,[15.62,-5.11,0],9.38,4.12,7.17,.42);
  k.plate(0x323d43,metal,[13.66,-12.01,0],7.91,14.35,5.01,.82,[0,0,-.26]);
  k.plate(iron,metal,[11.88,-18.94,0],8.82,2.3,5.32,.36,[0,0,-.26]);
  for(let i=0;i<4;i++)k.plate(black,rubber,[10.91+i*1.98,-13.22,2.45],.52,10.16,.54,.081,[0,0,-.26]);
  k.plate(black,metal,[10.07,7.03,0],33.13,2.71,5.56,.57);
  for(let j=-2;j<11;j++)k.plate(steel,satin,[2.42*j,8.31,0],1.35,1.26,5.08,.29);
  k.tube(tar,metal,[-6.74,11.92,0],[12.19,11.92,0],2.01,2.04,18);
  for(const x of [-4,8]){
    k.plate(iron,metal,[x,9.73,0],2.01,4.46,4.69,.36);
    k.tube(steel,metal,[x-1,11.92,0],[x+1,11.92,0],2.42,2.42);
  }
  k.tube(iron,metal,[10.68,11.92,0],[14.35,11.92,0],2.23,3.42);
  k.tube(blue,lens,[14.21,11.92,0],[14.45,11.92,0],2.97,2.97);
  k.plate(blue,paint,[33,0,0],28.86,9.19,7.22,.93);
  k.tube(black,metal,[39.12,.36,0],[74.22,.36,0],2.63,2.22,18);
  k.tube(steel,satin,[41.06,3.62,0],[70.32,3.62,0],1.04,1.04,14);
  k.tube(iron,satin,[44.17,-2.77,0],[72.54,-2.77,0],1.18,1.18,14);
  for(const [x,r,h] of [[48,4.07,2.73],[52,3.76,1.38],[65,3.63,1.43],[70,4.64,3.61],[76.4,3.65,5.72]]){
    k.tube(x===70?bronzite:iron,metal,[x-h/2,.37,0],[x+h/2,.37,0],r,r,16);
    k.tube(black,metal,[x-.26,.37,0],[x+.26,.37,0],r+.12,r+.12,16);
  }
  k.tube(black,rubber,[78.88,.37,0],[79.31,.37,0],2.91,2.91,18);
  k.tube(coil,lamp,[79.31,.37,0],[79.41,.37,0],1.74,1.74);
  k.plate(steel,metal,[68,5.52,0],1.21,4.82,1.7,.057);
  for(const s of both){
    const z=s*4.13;
    k.plate(tar,metal,[3.47,.22,z],20.21,6.91,1.49,.23);
    k.plate(0x41494b,satin,[4.5,.41,1.19*z],12.4,4.21,.48,.08);
    k.plate(steel,metal,[7.24,1.12,1.23*z],5.4,.53,.26,.04);
    k.tube(iron,metal,[-8.63,.03,z],[-8.63,.03,z+1.63*s],3.87,3.32,16);
    k.stud(brass,bronze,[-8.63,0,z+1.71*s],2.16,.81);
    for(let i=0;i<6;i++)k.stud(edge,metal,[i*2.87,-2.67,z+s*.74],.25);
    k.plate(black,metal,[30,.24,s*3.71],26,6.55,1.17,.34);
    for(let i=0;i<7;i++){
      const x=17.99+3.72*i;
      k.plate(steel,metal,[x,.12,s*4.48],1.16,7.42,.78,.19,[0,0,-.21]);
      k.plate(coil,lamp,[x+1.34,0,s*4.41],.93,5.64,.33,.08,[0,0,-.21]);
    }
    // Double rows of insulated copper wire and a blue discharge rail.
    for(let j=0;j<2;j++){
      const p=[[.74,3.14,5.67*s],[8.12,3.38,5.71*s],[14.41,1.76,5.99*s],[20.01,4.01,5.44*s],
        [29.18,3.58,5.58*s],[34.12,3.77,5.57*s],[43.14,2.04,4.64*s],[55.53,2.93,3.42*s],[65.61,2.19,3.74*s]];
      k.seam(j?bronzite:coil,j?bronze:lamp,p.map(v=>pointAt(v,0,j*.71,0)),j?.33:.28,39);
      if(!j)k.seam(glint,lamp,p.map(v=>pointAt(v,0,.06,.24*s)),.119,37);
    }
    k.plate(brass,bronze,[20.16,-.38,s*5.05],3.32,8.36,.84,.26);
    for(let i=-1;i<2;i++)k.stud(black,metal,[20.16,i*2.44,s*5.51],.41);
  }
  for(let i=0;i<6;i++){
    const x=54.84+1.65*i;
    k.ring(i%2?iron:brass,metal,[x,.46,0],3.21,.48,1,[0,PI/2,0],16);
    k.ring(coil,lamp,[x-.63,.46,0],2.87,.23,1,[0,PI/2,0],12);
  }
  k.seam(0x4f3021,hide,[[-27,-6,0],[-9,-25,-1],[18,-25,-1.42],[49,-3,-.29]],.54,37);
}
const ebonyLook=[.479,.12,.51,0];
function finger(k,p,q,d,e,toe=.78){
  k.tube(black,hide,p,q,toe,toe*.92,10);k.tube(black,hide,q,d,toe,toe*.94,10);
  k.tube(jet,hide,d,e,toe*.94,toe*.67,10);
  for(const [i,t] of [p,q,d,e].entries()){
    k.stud(i%2?iron:tar,i%2?metal:hide,t,toe*(i===3?.77:1),toe*(i===3?.77:1));
    if(i<2)k.stud(i===0?brass:iron,metal,pointAt(t,0,0,toe*.69),toe*.59,.33);
  }
}
function holds(k){
  k.oval(tar,hide,[-3.52,-7.82,1.8],[5.86,4.71,2.81],[.15,.28,-.41]);
  k.plate(iron,metal,[-5.02,-7.35,4.18],5.18,5.86,1.34,.53,[.04,-.27,-.05]);
  for(let i=0;i<4;i++){
    const y=-5.67-1.76*i;
    finger(k,[-1.91-.32*i,y,3.88],[.31,y+.12,3.54],[i?1.86:3.32,y+.21,2.47],[i?1.95:4.89,y+.39,.88],.93-i*.031);
  }
  finger(k,[-7.14,-4.63,1.02],[-4.24,-3.85,-2.14],[-1.19,-4.02,-2.1],[1.23,-6.61,-2.22],1.17);
  k.oval(tar,hide,[32.47,-6.52,.39],[5.77,3.78,4.44],[.09,.28,-.24]);
  for(let i=0;i<4;i++){
    const x=29.61+i*1.89;
    finger(k,[x,-7.07,2.11],[x,-4.62,4.56],[x+.19,-2.73,5.08],[x+.36,-.77,4.91],.93);
  }
  finger(k,[30.47,-6.41,-1.57],[28.84,-4.18,-4.68],[26.91,-2.08,-4.91],[26.21,-1.37,-4.11],1.16);
}
export function induction(k){
  k.at([-8.74,114,25.72],[.045,-.068,-.44],()=>{assembly(k);holds(k)});
}
