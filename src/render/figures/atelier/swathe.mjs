// Folded linen, seam tape and the laced girdle use the underlying
// torso surface. This keeps the wrap continuous across the front and flank.
import {PI,TAU,sin,cos,abs,both,pointAt,skin,metal,cloth,chrome,bronze,leather,hide,glass,iron,steel,brass,ivory,
  edge,black,tar,coffee,oxblood} from './forge.mjs';
import {skull} from './armory.mjs';
import {dress,fabric,stitchLine,neck,dart} from './tailoring.mjs';
export const linen=0xdad6cd,shade=0x918376,clay=0xae5930,brandy=0x78412c,pale=0xe1ab86;
const wrap=0xbdb3a5,tan=0xa17746;
const low=a=>118.23+4.46*(1-cos(a))*.71+2.33*abs(sin(a))-.74*sin(2*a);
const line=a=>Math.min(148,128.52+17.56*Math.pow(abs(sin(a)),.89)+2.64*sin(a)+3.6*(1-cos(a)));
function sash(k){
  fabric(k,wrap,cloth,low,line,.34);
  stitchLine(k,coffee,hide,.57,-2.01,2.01,low,.22,72);
  stitchLine(k,shade,cloth,.63,-1.8,1.8,line,.26,56);
  for(let i=0;i<5;i++){
    const p=i/5,q=(i+1)/5;
    const crease=(a,t)=>low(a)+(line(a)-low(a))*t+.31*sin(a*5+i*.81)*sin(t*PI);
    const bottom=a=>crease(a,p)-.03,top=a=>crease(a,q)+.18;
    fabric(k,[0xd9cdc1,linen,0xcac4b7,0xe7dfcf,0xe1dacd][i],cloth,bottom,top,.52,-PI,PI,
      (y,a,t)=>.18*sin(t*PI)+.072*cos(4*a+t*TAU)+.041*sin(31*a+5*t),
      (c,u,t)=>c.clone().multiplyScalar(.89+.16*sin(t*PI)+.03*sin(54*u+8*t)));
    stitchLine(k,shade,cloth,.69,-1.98,1.98,bottom,.083,64);
    if(k.fine)stitchLine(k,ivory,cloth,.78,-1.68,1.68,a=>bottom(a)+.27,.061,47);
  }
  for(const s of both){
    const across=t=>s*(.84+.297*t+.054*sin(t*TAU));
    for(let i=0;i<4;i++){
      const t=.2+i*.201,a=across(t),y=low(a)+(line(a)-low(a))*t;
      const p=dress(a,y,1.22);
      k.at(p,[.17,a,-s*.337],()=>{
        k.plate(coffee,leather,[0,0,0],4.47,1.54,.55,.31);
        k.plate(tan,hide,[.13,.05,.24],3.82,1.16,.28,.16);
        for(const j of both)k.stud(steel,chrome,[j*1.29,0,.46],.274);
        k.plate(black,metal,[0,0,.41],.55,1.49,.51,.17);
      });
    }
    // Shoulder apices are independent from the banded halter.
    const pts=[[s*12,135.41,13.56],[s*13.77,141.46,7.39],[s*14.86,146.39,3.67],
      [s*15.43,147.37,-1.4],[s*14.91,144.66,-6.61],[s*12.39,136.71,-9.36]];
    k.sweep(linen,cloth,pts,[1.91,2.14,2.53,2.53,2.27,2.07],.31,24,9,0,[0,0,1]);
    for(const j of both)k.seam(shade,hide,pts.map(p=>pointAt(p,j*1.72,.27,.23)),.136);
    k.plate(coffee,hide,[s*13.79,142.13,7.77],4.14,3.27,1.22,.4,[-.47,s*.46,-s*.33]);
    k.buckle([s*13.74,142.13,8.38],4.19,2.11,[-.43,s*.47,-s*.3],brass);
  }
  // The lower edge is supported by a narrow strap that curves underneath.
  fabric(k,brandy,hide,a=>low(a)-1.17,a=>low(a)+.25,.81);
  stitchLine(k,brass,bronze,.94,-1.62,1.62,a=>low(a)-1.14,.134,51);
  k.at([.02,119.12,11.46],[.25,0,.05],()=>{
    k.ring(brass,bronze,[0,0,.29],1.16,.284,1.28);
    k.stud(oxblood,glass,[0,0,.28],.86);
  });
}
function girdle(k){
  const high=a=>117.37-3.29*abs(sin(a))+.91*cos(a*3);
  fabric(k,coffee,leather,99,high,.61);
  for(const s of both){
    for(let i=0;i<5;i++){
      const a=s*(.16+i*.33),p=y=>a+s*.051*sin((y-99)*.22);
      dart(k,i%2?clay:brandy,hide,.69,p,99,high(a),.31,true);
    }
  }
  stitchLine(k,tar,hide,.84,-PI,PI,high,.42,88);
  stitchLine(k,brass,bronze,.92,-PI,PI,high,.16,88);
  for(const [i,y] of [101.21,105.03,112.26].entries()){
    const h=a=>y+1.19*sin(a*(i?1:2)-.63);
    fabric(k,i===1?brandy:tar,hide,a=>h(a)-1.31,a=>h(a)+1.34,1.05);
    for(const s of both)stitchLine(k,i===1?shade:tan,cloth,1.27,-PI,PI,a=>h(a)+s*1.11,.087,76);
    for(let j=-6;j<=6;j++)k.stud(brass,metal,dress(j*.229,h(j*.229),1.36),.246);
  }
  k.plate(brandy,leather,[0,107.13,10.94],6.23,17.81,1.03,.43);
  k.oval(iron,metal,[0,106.42,11.68],[4.76,5.94,1.31]);
  k.ring(brass,bronze,[0,106.39,12.61],4.14,.49,1.28);
  skull(k,[0,106.39,13.46],[-.031,.04,.114],1.06,brass);
  for(let i=0;i<3;i++)k.buckle([9.4,101.67+4.61*i,8.65],3.64,2.91,[.048,.79,.27],brass);
  for(const s of both)k.chain([[s*.51,103.19,12.13],[s*6.4,99.1,11.91],[s*11.59,99.37,8.11],[s*15.34,102.3,1.89]],.4,steel,1.01);
}
export function swathe(k){
  fabric(k,pale,skin,97,152,.04);neck(k,pale);
  sash(k);girdle(k);
  // Layered throat wrapping and a segmented choker.
  for(let i=0;i<4;i++){
    const y=146.41+i*1.91,r=[10.98,8.74,6.17,5.56][i];
    k.belt(i%2?linen:wrap,cloth,y,r,r*.43+3.14,2.32,.86*(i%2?1:-1),.24,.26,shade);
  }
  k.belt(brandy,leather,149.21,8.09,7.54,1.86,-.66,.19,.13,brass);
  k.buckle([1.16,149.32,7.85],3.51,2.19,[-.13,.19,-.09],brass);
  for(const s of both){
    k.oval(pale,skin,[s*17.87,141.01,-.39],[5.47,5.71,5.81]);
    const sling=[[s*6.81,148.36,4.59],[s*8.72,146.84,6.82],[s*10.46,145.43,7.04],[s*11.69,143.48,7.59],[s*12.84,141.54,8.56]];
    k.sweep(brandy,hide,sling,[.89,1.01,1.17,1.15,1.04],.64,19,10,0,[0,0,1]);
    k.seam(edge,bronze,sling.map(p=>pointAt(p,-s*.4,.12,.59)),.115,15);
    k.stud(brass,bronze,pointAt(sling[2],0,0,.61),.399);
    k.oval(linen,cloth,[s*16.49,143.69,-.7],[3.51,4.73,5.3],[0,.11*s,.51*s]);
  }
}
