// Canisters, articulated black conduits and a split, ragged copper mantle.
import {PI,sin,cos,abs,both,pointAt,paint,metal,cloth,chrome,bronze,satin,leather,hide,black,tar,jet,iron,steel,
  oxblood,brass,bronzite,red} from './forge.mjs';
import {hub,cylinderPack,skull} from './armory.mjs';
import {signalArray} from './reliquary.mjs';
const oxide=0x8f1e15,rust=0xa82b18,deep=0x4d1111,seal=0x492f24,hull=0x453536;
function tank(k,s){
  const x=s*14.91;
  k.at([x,128.61,-20.46],[-.224,-s*.19,-s*.131],()=>{
    k.tube(iron,metal,[0,-22.61,0],[0,24.17,0],5.81,5.16,24);
    k.oval(iron,metal,[0,20.64,0],[6.37,6.23,6.03]);
    for(let i=0;i<5;i++){
      const y=-19.66+i*7.71;
      k.tube(i%2?oxblood:0x8b2918,paint,[0,y,0],[0,y+6.67,0],6.29,6.24,23);
      k.tube(bronzite,bronze,[0,y+1.56,0],[0,y+2.19,0],6.41,6.41,24);
      k.plate(tar,metal,[0,y+3.76,-6.43],4.64,2.47,1.26,.34);
    }
    k.tube(brass,bronze,[0,21.74,0],[0,27.21,0],4.81,3.14,25);
    k.tube(steel,chrome,[0,27.13,0],[0,29.81,0],2.83,2.61,14);
    k.ring(red,metal,[0,30.09,0],3.61,.61,1,[PI*.5,0,0]);
    for(const y of [-19.11,12.13]){
      k.belt(tar,leather,y,6.68,6.69,3.51,s*.09,.23,.03,brass);
      k.buckle([s*4.82,y,-4.96],3.83,3.51,[0,s*2.26,.14],brass);
    }
  });
}
export function condenser(k){
  k.plate(jet,metal,[0,126.57,-14.81],35.21,40.71,12.53,2.36);
  k.plate(iron,metal,[0,128.13,-21.31],19.91,36.17,6.61,1.34);
  for(const s of both){
    tank(k,s);
    const pipe=[[s*17.71,147.62,-21.71],[s*14.11,157.81,-14.74],[s*19.71,167.76,-10.34],
      [s*23.58,171.84,-5.77],[s*22.61,161.33,-4.37],[s*15.91,152.47,-2.71],[s*11.81,149.68,-3.64]];
    k.sweep(jet,metal,pipe,[2.64,2.41,2.23,1.77,2.63,2.19,2.04],1.08,36,16);
    k.seam(0x78604e,chrome,pipe.map(p=>pointAt(p,.82*s,-.14,1.87)),.24,33);
    k.spike([s*23.39,171.58,-5.61],[s*25.73,180.11,-3.39],1.54,steel);
    k.cable([[s*14.19,154.81,-23.81],[s*22.47,154.15,-20.31],[s*27.37,143.36,-13.81],
      [s*27.63,128.61,-14.19],[s*26.76,100.64,-16.76],[s*21.13,91.39,-19.38],[s*14.43,104.41,-20.51]],1.66,black,hull,1.18);
    k.sweep(0x932211,paint,[[s*12.87,102.37,-19.92],[s*18.39,93.61,-18.41],
      [s*24.11,109.39,-15.78],[s*25.98,130.41,-12.13],[s*23.56,136.18,-9.34]],[1.14,1.24,1.22,1.34,1.13],1,30,13);
    k.cable([[s*9.1,123,-21.19],[s*10.74,138.16,-26.28],[s*7.63,144.45,-27],[s*3.73,141.32,-24.61]],.87,tar,brass,.89);
    cylinderPack(k,[s*7.53,105.3,-21.73],[s*9.34,144.37,-22.91],1.73);
    k.oval(iron,satin,[s*18.81,145.51,-10.67],[7.54,7.33,7.51]);
    hub(k,[s*23.87,145.47,-7.04],4.24,[-.06,s*1.15,.17],tar,steel);
    for(let i=0;i<5;i++){
      k.stud(brass,bronze,[s*(15.7+i*1.7),149.06+1.11*cos(.7*i),-5.11-.49*i],.44);
    }
  }
  // Heavy rings and a leather yoke fasten the gathered top of the mantle.
  k.plate(seal,leather,[0,144.11,-26.27],26.44,6.49,3.71,.87);
  k.plate(bronzite,metal,[0,146.67,-28.41],22.81,1.13,1.18,.32);
  for(const j of [-2,-1,0,1,2]){
    k.ring(brass,bronze,[j*4.49,143.77,-28.41],1.44,.37,1.26);
    k.stud(black,metal,[j*4.49,143.93,-28.63],1.12);
  }
  k.at([0,124.81,-24.11],[0,PI,0],()=>{
    k.plate(tar,metal,[0,0,2],15.71,27.76,4.64,1.03);
    for(let i=0;i<8;i++)k.plate(i===2?brass:iron,satin,[0,.27+i*1.51,4.34],11.64,.74,.74,.27,[-.41,0,0]);
    skull(k,[0,-7.37,4.31],[.11,0,-.05],1.19,bronzite);
  });
}
function mantle(k,s){
  // Denser pleats near the shoulder resolve into wide, wind-swept
  // folds. The knots follow the hem so every torn point has a back face.
  const hem=(u)=>9.34*abs(cos(u*PI*4.19))+3.81*sin(u*58.6)+1.97*sin(u*95.41);
  const surface=(u,t,h=0)=>{
    const turn=(u-.32)*1.81;
    const fold=sin(u*24.41+t*3.17+s*.31)+.42*sin(u*48.61+t*2.91);
    const reach=31.81+18.33*t;
    const x=(.39+.61*u)*13.96*(1-t)+reach*sin(turn)*(.71+.38*t)+12.67*t+2.94*t*fold;
    const z=-11.78-reach*(.56+.41*t)*cos(turn)-7.74*t*t+fold*(2.19+t*3)+t*5.49*s;
    // Gather the cloth below the collar, then let it fan out.
    const top=1-Math.min(t*4,1);
    return [x*s*(1-.51*top),149.11-123.8*t+12.58*t*u+t**5*hem(u)+4.27*cos(4.18*u)*t-6.31*top*abs(sin(u*PI*2)),
      z+h+3.26*top];
  };
  k.sheet(s>0?oxide:rust,cloth,k.fine?61:28,k.fine?32:17,(u,t)=>surface(u,t),(c,u,t,p)=>{
    const line=.69+.21*sin(u*24.41+t*3.17+s*.31)+.11*sin(48*u+t*2.92)+.29*(1-t);
    return c.clone().multiplyScalar(line*(.927+.114*sin(t*71.4+u*43.14)));
  });
  const path=(u,n)=>Array.from({length:n+1},(_,i)=>surface(u,i/n));
  for(const u of [.021,.986])k.seam(deep,hide,path(u,38),.37,46);
  for(const u of [.16,.46,.92]){
    for(const shift of [-.006,.006])k.seam(u>.9?clay:0x6b2411,cloth,path(u+shift,31),.21,37);
  }
  for(let j=0;j<9;j++){
    const u=j*.097+.06;
    const p=surface(u,1);
    k.sweep(j%2?oxide:deep,cloth,[surface(u,.93),p,pointAt(p,2.3*s,-4.71-j*.74,.72*s)],
      [.91,1.31,.03],.36,10,7);
  }
}
const clay=0xb55923;
export function veil(r){
  r.joint('Signal pack','Spine',[0,144.11,-23.4]);
  r.sculpt('Signal pack',condenser,'Twin pressure tanks');
  r.sculpt('Signal pack',signalArray,'Relay sphere and antenna');
  for(const s of both){
    r.panel('Veil.'+(s<0?'R':'L'),'Spine',[s*11.64,146.04,-22.4],k=>mantle(k,s),.91);
  }
}
