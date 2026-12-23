import {both,sin,cos,abs,PI,TAU,metal,paint,chrome,bronze,rubber,lerp} from '../forge.mjs';
import {dark,tyre,lead,ferrite,copper,zinc,rim,smoked,glasslight,side,up,disk,nut} from './castings.mjs';
import {green,light,shade,china,white,navy,red,amber,brass,hide,lacquer,bare,seal,
  sgn,patina,scratch,stripe,rimline,breather,shellEdge} from './enamel.mjs';

function crown(k){
  k.oval(tyre,rubber,[0,1,-1],[11.6,15,12.32]);
  k.form(green,lacquer,[[-8,11.18,11.86,-1.14],[-6.63,12.13,12.72,-1.03],[1.11,13.12,13.24,-.41],[6.01,13.27,13.61,-.56],
    [10.51,11.47,12.23,-.91],[14.31,9.42,9.91,-.91],[17.02,5.07,5.36,-.99],[18.21,1.66,1.65,-1]],.88);
  // Each runner is mapped onto the same elliptic crown as the paint.
  const dome=(u,v,d=0)=>{
    const a=u*PI,b=(v-.5)*PI;
    return [sin(b)*(13.72+d),5.86+cos(b)*sin(a)*(13.93+d),-1.02+cos(b)*cos(a)*(14.22+d)];
  };
  k.sheet(green,lacquer,52,44,dome,patina);
  for(const [a,b,c] of [[.392,.61,white],[.412,.449,red],[.469,.551,navy]])stripe(k,dome,a,b,c);
  scratch(k,dome,30);
  for(const j of both){
    const runner=u=>dome(.09+.84*u,.5+j*.16,.06);
    rimline(k,runner,24,shade,.39);
    for(const a of [.024,.97])nut(k,runner(a),.67,[0,j*.55,0]);
    k.at([12.44*j,.78,-1.43],side(j),()=>{
      disk(k,dark,metal,-1.43,6.87,1.23);
      disk(k,china,bare,-.26,6.02,1.17);
      disk(k,green,lacquer,.83,5.47,1.01);
      k.ring(zinc,bare,[0,0,1.71],4.68,.54);
      disk(k,shade,metal,1.83,3.88,.62,12);
      for(const s of both)nut(k,[0,s*3.74,2.49],.53);
      nut(k,[0,0,2.41],1.33);
    });
  }
  // Recessed brow grille and raised, offset work lamp.
  k.at([0,11.67,11.61],[-.21,0,0],()=>{
    k.plate(dark,metal,[0,0,-.21],8.37,10.19,4.12,1.07);
    k.plate(green,lacquer,[0,-.06,1.67],8.77,9.24,.87,.43);
    for(const s of both){
      k.plate(lead,metal,[s*4.69,-.91,.16],1.82,6.63,4.97,.45);
      for(let i=0;i<5;i++)k.plate(dark,metal,[s*4.72,i*1.08-2.94,2.61],1.98,.48,.52);
    }
    breather(k,[0,-.59,2.85],3.47,false);
  });
  k.at([-7.39,13.54,9.24],[-.2,-.116,0],()=>{
    k.tube(lead,bare,[0,-4.12,-3.64],[0,-1.06,-3.64],2.47);
    disk(k,tyre,metal,-5.59,3.53,5);
    disk(k,china,bare,-2.19,3.36,5.61);
    disk(k,green,metal,2.76,3.52,1.16);
    disk(k,dark,rubber,3.89,2.97,.56);
    k.stud(0x48391f,smoked,[0,0,4.42],2.28,.72);
    k.ring(zinc,chrome,[0,0,4.61],2.64,.36);
    k.stud(0xe1ce99,glasslight,[-.84,1.14,5.18],.4,.08);
    k.cable([[-2.43,0,1.16],[-5.26,-.36,.07],[-6.23,-3.82,-.91],[-5.93,-6.76,-4.06]],.54,dark,lead,.59);
  });
}
function slit(k){
  // Narrow continuous smoked visor. The rolled top lip overhangs a smaller
  // lower lip. Both wrap under the temple latches at the far side.
  const glass=(u,v,d=0)=>{
    const j=u*2-1,a=1.23*j,c=cos(a),w=abs(j);
    return [(13.59+d)*sin(a),1.15+2.77*w**1.32+(v-.5)*(2.24+1.54*w),(15.11+d)*c+.83];
  };
  k.sheet(0x252d2c,smoked,48,8,glass);
  for(const [y,r,c,d] of [[0,.63,china,.25],[1,.93,china,.51],[.14,.29,dark,.31],[.906,.37,tyre,.41]])
    rimline(k,u=>glass(u,y,d),36,c,r);
  k.sheet(china,bare,52,8,(u,v)=>{
    const a=glass(u,1,.47),b=glass(u,1,.17);
    b[1]=8.74+sin(PI*u)*.16;b[2]-=1.24;
    return lerp(a,b,v);
  },patina);
  for(const s of both){
    const j=s<0?0:1;
    k.plate(china,bare,[s*12.84,4.06,6.31],2.42,9.03,4.93,1.06,[0,.55*s,-.09*s]);
    k.plate(zinc,metal,[s*13.49,3.26,6.96],2.33,6.54,2.61,.52,[0,.55*s,-.09*s]);
    rimline(k,t=>glass(j,t,.32),8,zinc,.81);
    for(const y of [1.14,5.47])nut(k,[s*14.68,y,6.96],.73,side(s));
  }
}
function mask(k){
  const front=(u,v,d=0)=>{
    const a=(u-.5)*2.87,f=cos(a),width=11.76+1.73*sin(v*PI)-2.07*v;
    return [(width+d)*sgn(sin(a),.81),-14.29+v*14.31+2.76*(1-f)-.94*f**3,
      3.03+f*(16.28-3.81*v+d)+.64*f**11];
  };
  k.sheet(china,lacquer,53,29,front,patina);
  scratch(k,front,32);
  k.sheet(zinc,bare,42,6,(u,v)=>lerp(front(u,0),[0,-14.79,0],v));
  rimline(k,u=>front(u,.024,.11),31,zinc,.63);
  for(const s of both){
    rimline(k,u=>front(.5+s*.054,u,.08),12,zinc,.23);
    k.plate(green,lacquer,[s*9.26,-6.41,7.96],6.99,11.76,9.71,1.36,[-.32,.26*s,s*.19]);
    k.at([s*7.71,-3.49,13.34],[-.19,s*.651,0],()=>{
      disk(k,shade,metal,-.96,2.87,1.74);
      disk(k,zinc,bare,.76,2.22,.94);
      nut(k,[0,0,1.62],1.44,[0,0,0],lead);
      k.tube(brass,bronze,[.64*s,-.47,1.27],[2.63*s,-3.11,2.11],.84);
      k.seam(shade,lacquer,[[s*2.42,-2.71,1.96],[s*3.91,-4.73,1.76],[s*6.31,-4.11,-1.34],[s*6.72,1.71,-4.76]],.78);
    });
    const path=[[s*6.44,-11.86,16.84],[s*10.62,-11.46,15.12],[s*16.48,-10.51,9.31],
      [s*17.09,-9.11,1.67],[s*14.51,-7.16,-5.93],[s*10.68,-5.29,-8.21]];
    k.cable(path,2.06,0x544c3e,0x796957,1.18);
    k.tube(lead,bare,[s*5.32,-11.89,17.19],[s*8.21,-11.72,16.38],3.04,3.15);
    k.tube(brass,bronze,[s*8.16,-11.72,16.45],[s*8.93,-11.58,16.16],2.88,2.86,12);
    shellEdge(k,[s*4.81,-6.94,16.88],[0,.38*s,0],.73);
    k.seam(lead,metal,[[s*1.06,-.22,15.66],[s*1.36,-5.46,17.73],[s*1.43,-8.71,18.91]],.28);
  }
  k.at([0,-12.17,19.18],[-.16,0,0],()=>breather(k,[0,0,0],4.32));
  k.plate(lead,bare,[0,-4.63,17.21],1.17,8.11,1.61,.21,[-.27,0,0]);
}
export function t51Helmet(k){
  k.at([0,164.82,2.09],[.014,0,0],()=>{crown(k);mask(k);slit(k)},[1.01,1.026,1]);
}
