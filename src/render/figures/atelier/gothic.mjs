// Blackened blue plate, brass relief and the ribbed field generator.
import {PI,TAU,sin,cos,abs,both,pointAt,metal,chrome,bronze,satin,rubber,glass,cloth,enamel,lens,goldLeaf,jet,
  black,steel,iron,brass,bronzite,gold,lightGold,red,wine,oxblood,hot} from './forge.mjs';
import {fabric,stitchLine,dart,neck,dress} from './tailoring.mjs';
import {hub,fins,cylinderPack,cobalt,slate,carbon} from './armory.mjs';

const night=0x1e2635,gilt=0xbe8449;
function device(k){
  k.plate(night,metal,[0,131.63,-14.13],28.43,34.74,10.49,1.83);
  k.plate(slate,satin,[0,143.16,-18.26],31.14,11.73,6.31,2.04);
  k.plate(black,metal,[0,131.23,-20.41],20.49,30.54,4.41,1.21);
  for(let i=0;i<9;i++){
    const y=119.26+i*2.91;
    k.plate(iron,satin,[0,y,-22.71],15.86,1.68,2.78,.66,[.237,0,0]);
    k.plate(i%2?hot:oxblood,i%2?lens:metal,[0,y+.96,-22.87],14.57,.42,.44,.27);
  }
  for(const s of both){
    const x=12.1*s;
    k.tube(iron,satin,[x,111.74,-18.67],[x,149.16,-18.67],3.71,4.65,20);
    k.tube(oxblood,enamel,[x,118.21,-18.67],[x,143.19,-18.67],4.69,4.88,22);
    for(let m=0;m<3;m++){
      const y=116.43+m*13.21;
      k.tube(brass,bronze,[x,y,-18.67],[x,y+2.84,-18.67],4.9,4.9,22);
    }
    k.cable([[s*13.61,115.67,-19.37],[s*17.09,109.98,-14.29],[s*16.54,101.31,-6.16],[s*13.21,100.4,-4.14]],1.37,black,steel,1.02);
    k.plate(brass,bronze,[s*3.61,132.61,-24.51],1.04,26.13,1.18,.33);
    hub(k,[s*13.01,144.56,-22.38],3.17,[0,PI,0],black,gold);
    cylinderPack(k,[s*13.37,114.63,.37],[s*17.66,136.42,-2.91],2.07,brass);
    k.oval(black,rubber,[s*18.01,137.54,-.37],[7.66,8.65,9.29]);
  }
}
function corslet(k){
  fabric(k,jet,rubber,93,146,1.62);
  for(let i=0;i<4;i++){
    const y=99.17+5.38*i,crease=a=>y+1.44-2.16*abs(cos(a));
    const rim=a=>crease(a)+6.59+.59*sin(a);
    const out=3.06-.1*i;
    fabric(k,i%2?slate:night,satin,crease,rim,out,-PI,PI,(y,a,t)=>.33*sin(t*PI));
    stitchLine(k,i===3?gilt:iron,bronze,out+.19,-PI,PI,crease,.39,57);
    for(const s of both){
      for(const x of [.27,.87])k.stud(gilt,chrome,dress(s*x,crease(x)+1.19,out+.46),.39);
      k.tube(gilt,bronze,dress(s*1.42,y+.32,3.32),dress(s*1.14,y+5.53,3.52),.66,.89);
    }
  }
  for(const s of both){
    const rounds=[104.71,109.82,117.13,123.36].map((y,i)=>dress(s*(.629+.07*i),y,3.77));
    k.sweep(black,metal,rounds,[.22,1.16,1.82,2.73],.43,14,11);
    k.seam(brass,bronze,rounds.map(p=>pointAt(p,0,0,.81)),.17);
  }
  const mid=a=>139+2.57*Math.max(0,sin(2.51*abs(a)))*cos(a)**2;
  const low=a=>121.09+3.09*abs(sin(a*2.17))**1.31;
  const high=a=>146.74+1.47*abs(sin(a*1.16));
  fabric(k,night,enamel,low,high,2.16,-PI,PI,null,(c,u,t)=>c.clone().multiplyScalar(.736+.36*sin(PI*t)));
  fabric(k,slate,satin,mid,high,2.41);
  for(const line of [high,mid,low])stitchLine(k,gilt,bronze,2.61,-PI,PI,line,.414,64);
  for(const s of both){
    const hem=a=>122.51+7.12*(1-sin(PI*abs(a)/1.2)**.591)+.76*abs(sin(a));
    const left=s<0?-1.198:.039,right=s<0?-.039:1.198;
    const fold=(y,a,t)=>.87*sin(t*PI)**.68+.18*cos(11*a)*sin(PI*t);
    fabric(k,0x242834,satin,hem,mid,2.76,left,right,fold,
      (c,u,t)=>c.clone().multiplyScalar(.682+.36*sin(t*PI)+.08*sin(u*PI)));
    stitchLine(k,black,metal,2.69,left,right,hem,.65);
    stitchLine(k,gilt,bronze,3.04,left,right,a=>hem(a)+.71,.35);
    stitchLine(k,bronzite,bronze,3.08,left,right,mid,.58);
    dart(k,iron,satin,3.18,1.16*s,126.24,144.73,.54);
    for(let i=0;i<6;i++){
      const a=s*(.28+.135*i);
      k.stud(gilt,bronze,dress(a,hem(a)+1.41,3.66),.3,.31,[0,a,0]);
    }
  }
}
function wing(k,s){
  for(let i=0;i<6;i++){
    const shift=i/5;
    function stripe(u,t){
      const p=4*t*(1-t),a=(.059+shift*.063+t*(.848-.25*shift))*s;
      const tip=1.33*(1-t*t)+.18;
      const y=136.83+1.41*t+1.86*t*t-shift*(5.13+2.31*t)+p*.72+(u-.5)*tip;
      return dress(a,y,3.59+.72*Math.min(u,1-u)*2);
    }
    k.sheet(i%2?gilt:0xd69554,bronze,6,24,stripe,(c,u,t)=>c.clone().multiplyScalar(.59+.61*u+.06*t));
    const relief=(t)=>stripe(.5,t);
    k.sweep(lightGold,goldLeaf,[relief(.08),relief(.31),relief(.56),relief(.74),relief(.98)],[.046,.113,.175,.091,.024],1,23,6);
  }
  k.seam(brass,bronze,[[s*1.54,138.71,17.69],dress(s*.39,139.69,3.83),dress(s*.95,141.23,3.73),[16.91*s,143.8,8.09]],.81,23);
}
function shrine(k){
  // Raised escutcheon on four cusps. The dark fillets keep the brass
  // engraving legible under flat lighting as well as studio lighting.
  k.at([0,135.83,20.34],[-.24,0,0],()=>{
    k.oval(night,enamel,[0,-.47,-1.32],[4.01,7.49,2.51]);
    for(const j of both){
      fins(k,[0,-10.32,.73],[j*2.81,.12,.94],[0,3.44,1.42],1.06,gilt);
      k.sweep(gold,bronze,[[0,1.61,1.14],[j*1.36,3.19,1.52],[j*3.96,4.36,.93],[j*5.12,2.76,.24],[j*4.28,2.43,.51]],
        [.41,1.17,1.49,.88,.06],.71,20,10);
      k.seam(brass,bronze,[[j*.31,2.73,2.01],[j*1.67,.71,2.41],[j*1.77,-2.21,2.05],[j*.11,-8.36,1.51]],.33);
    }
    k.sweep(lightGold,goldLeaf,[[0,2.71,1.11],[0,4.87,1.57],[0,8.41,.1]],[.45,1.71,.11],.73,18,12);
    k.ring(brass,bronze,[0,.43,2.34],1.91,.46,1.25);
    k.stud(wine,lens,[0,.36,2.47],1.89,1.21);
    k.stud(red,glass,[-.42,1,3.37],.47,.35);
    k.plate(gold,bronze,[0,-2.37,2.2],6.61,1.06,1.4,.49);
  });
}
function collar(k){
  const form=(p,a,i)=>{p[1]+=Math.min(1,i*.34)*(-3.91*cos(a)-.61*cos(3*a))};
  k.form(cobalt,satin,[[142.37,12.91,10.73,1.11],[144.31,13.24,11.69,1.09],[148.46,12.42,11.86,1.46],
    [154.67,13.64,12.47,1.57],[155.68,13.61,12.72,1.53]],.77,form,48,false);
  const ring=(u,layer)=>{const a=u*TAU,sp=x=>Math.sign(x)*abs(x)**.77;
    return [sp(sin(a))*(13.86+.78*layer),155.61-3.91*cos(a)-.61*cos(3*a)-layer*2.48,1.49+sp(cos(a))*(12.97+.17*layer)]};
  for(const layer of [0,1]){
    k.seam(layer?iron:gilt,bronze,Array.from({length:51},(_,i)=>ring(i/50,layer)),.71,65);
  }
  for(const s of both){
    k.oval(oxblood,cloth,[s*11.72,151.42,-2.17],[4.52,8.36,10.82],[0,0,s*.146]);
    const plug=[s*2.41,145.29,13.27];
    k.cable([plug,[s*6.41,145.91,13.28],[s*15.84,146.61,11.98],[s*22.63,144.57,9.43]],1.88,carbon,steel,.99);
    k.cable([[s*16.91,142.61,7.62],[s*16.29,138.09,12.29],[s*19.23,131.21,10.37],[s*21.78,126.47,5.33]],1.13,black,brass,.93);
    for(let j=1;j<5;j++)k.stud(gold,bronze,ring(s*.057*j,1),.37);
  }
  k.plate(black,metal,[0,145.1,14.09],6.56,7.37,4.57,1.42);
  k.plate(brass,bronze,[0,145.97,16.53],4.93,4.36,1.21,.64);
  for(let i=-1;i<=1;i++)k.plate(night,satin,[i*1.14,145.92,17.09],.72,3.14,.57,.26);
}
export function cuirass(k){
  device(k);neck(k,0xdaac95);corslet(k);
  for(const s of both)wing(k,s);
  shrine(k);collar(k);
}
