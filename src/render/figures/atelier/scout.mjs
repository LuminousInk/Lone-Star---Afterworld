import {PI,sin,cos,both,pointAt,metal,chrome,bronze,satin,leather,hide,cloth,hair,suede,coffee,tar,iron,steel,
  brass,bone,oxblood,leatherRed,sand,bronzite,edge,chocolate} from './forge.mjs';
import {fins} from './armory.mjs';
import {fan,respirator} from './plumes.mjs';
import {sleeve,glove,shotgun} from './gauntlets.mjs';
import {legs} from './gaiters.mjs';
import {hipRig,bodice,collar,dress,fabric,dart,stitchLine} from './tailoring.mjs';

function jacket(k){
  const lower=a=>110.71+3.36*cos(a*2.66);
  const upper=a=>145.65+2.36*cos(2*a);
  const fold=(y,a,t)=>.17*sin(42*a+.57*y)+.19*cos(y*.93-8*a)+.37*sin(8*a);
  for(const s of both){
    const from=s===1?.989:-PI,to=s===1?PI:-.989;
    fabric(k,0x39271e,hide,lower,upper,2.07,from,to,fold);
    const hem=stitchLine(k,coffee,leather,2.11,from,to,lower,.65);
    k.stitch(hem.map(p=>pointAt(p,0,.42,0)),sand,.087);
    dart(k,leatherRed,hide,2.35,s*.992,lower(.992),upper(.992),.68);
    for(let i=0;i<29;i++){
      const p=dress(s*.981,109.43+i*1.13,2.61);
      k.plate(i%2?brass:bronzite,bronze,p,.87,.77,.52,.15,[0,s*.88,-.09*s]);
    }
    k.ring(edge,metal,dress(s*.981,109.21,2.99),.84,.21,1.3);
    for(const a of [1.4,1.74,2.43])dart(k,coffee,hide,2.44,s*a,lower(a),upper(a),.23,true);
    k.at([s*13.67,116.68,7.01],[-.14,s*.89,.09*s],()=>{
      k.plate(tar,hide,[0,0,0],6.04,9.18,2.36,.76);
      k.plate(coffee,leather,[0,1.94,1.46],6.14,4.87,1.48,.39);
      k.stud(brass,bronze,[0,1,2.21],.46);
    });
    k.oval(coffee,hide,[s*14.17,142.52,-.76],[7.84,5.09,8.62],[0,.23*s,.064*s]);
    const lapel=[dress(.99*s,130,3.02),dress(.99*s,134,2.89),dress(.99*s,139.41,2.81),dress(.99*s,143.23,2.31),[s*10.1,146.42,6.35],
      [s*8.83,151.43,-1.21],[s*10.92,149.77,-8.91],[s*15.44,144,-8.04]];
    k.seam(chocolate,hide,lapel,1.19,29);
    k.seam(sand,leather,lapel.map(p=>pointAt(p,0,.39,1.07)),.18);
    k.stud(edge,bronze,dress(.99*s,140.26,3.65),.74);
  }
  // Twin filter cartridges seat the shoulder hose ends.
  k.plate(coffee,leather,[0,134.37,-12.04],22.32,24.61,6.77,1.78);
  k.plate(leatherRed,leather,[0,143.37,-15.76],23.11,8.32,3.41,1.66);
  for(const j of both){
    const x=j*8.4;
    k.tube(iron,metal,[x,122,-14.99],[x,148.11,-11.86],3.78,3.28,22);
    for(const y of [123,129,141,146])k.tube(y%2?bronzite:edge,bronze,[x,y,-14.9+(y-122)*.122],[x,y+1.47,-14.72+(y-122)*.122],3.92,3.91,18);
    k.seam(tar,hide,[[x,147,-12],[x,150,-11],[x*1.24,152,-9.43]],1.69);
    k.tube(iron,metal,[j*3,125,-15.71],[j*3,143,-17.23],1.21,1.16);
  }
  // A pendant rests on the neckline.
  k.seam(brass,bronze,[[-5.67,149,4.18],dress(-.17,145.09,.33),dress(0,141.21,1.14),dress(.17,145.09,.33),[5.67,149,4.18]],.154,26);
  k.ring(brass,bronze,dress(0,140.22,1.38),1.46,.28,1.28);
  k.tube(bone,satin,dress(0,140,1.46),dress(0,136.93,1.62),1.12,.16);
}
function hatchet(k){
  // Carried at the back of the left hip on a swivelling leather loop.
  k.at([18.91,95.6,-1.04],[.27,-.42,-.64],()=>{
    k.ring(brass,bronze,[0,0,0],2.84,.43);
    k.tube(leatherRed,hide,[0,5.69,-1.04],[0,-29.71,-1.61],1.41,1.07,15);
    k.plate(iron,metal,[1.76,3.31,-1.13],10.33,5.44,3.54,.69);
    k.plate(bronzite,bronze,[0,3.58,-1.07],4.18,6.22,3.81,.55);
    k.stud(steel,chrome,[0,3.48,.82],.87);
    k.stud(steel,chrome,[0,3.48,-3.02],.87);
    fins(k,[3.02,5.87,-1.13],[12.07,5.33,-1.13],[9.36,-5.94,-1.13],1.83,iron);
    fins(k,[10.63,5.41,-1.13],[12.16,5.32,-1.13],[9.33,-6.01,-1.13],1.93,steel);
    k.sweep(edge,satin,[[12.09,5.41,-1.12],[12.21,2.07,-1.13],[11.18,-1.78,-1.13],[9.37,-5.94,-1.13]],[.33,.42,.36,.13]);
    for(let i=0;i<14;i++){
      const a=[0,-10.16-i*1.32,-1.4];
      k.tube(i%4?coffee:bronzite,leather,a,pointAt(a,0,-1.21,0),1.51,1.48,10);
    }
    k.plate(coffee,leather,[-.56,-2.01,-1.12],6.14,4.41,4.61,.72);
    k.stud(brass,metal,[0,-1.66,1.27],.67);
    k.ring(iron,satin,[0,-29.44,-1.76],1.78,.27);
  });
}
function train(k,layer){
  const flow=(u,t)=>{
    const v=layer?u:(u*1.12-.06);
    const a=.333+2.01*v,spread=(1.92+v*3.84)*t*t;
    const edge=1.74*sin(v*13.1)+1.27*sin(53*v)+.9*sin(83*v);
    const seam=t>.935?t*t*edge:0;
    const wave=(sin(v*15+1.2*t)*(2.2+1.78*t)+1.05*cos(v*39-t))*Math.min(1,8*t);
    const drift=(v-.5)*8;
    const flair=Math.min(1,6*t),bias=layer?1.14:-.53,heave=sin(t*PI*.55);
    return [-(16.28+2.6*flair+8.4*t+.81*bias)*sin(a)-35*heave*t-3.86*t-spread-1.02*wave,
      92.95-t*(77.2-drift)+4.21*sin(t*2.69+v)*flair+seam,
      (13.48+1.67*flair+1.44*bias)*cos(a)-8.18*t-6.91*t*t+wave+bias*.67-.78];
  };
  const c=layer?0x9a846c:0x85291d;
  k.sheet(c,suede,k.fine?50:22,k.fine?36:13,flow,(col,u,t)=>col.clone().multiplyScalar((.77+.18*sin(16*u+t)+.086*cos(54*u-3*t))*(1-.24*t+.041*sin(t*119))));
  for(const u of [.01,.98]){
    const points=Array.from({length:26},(_,i)=>flow(u,i/25));
    k.seam(layer?0x6c4738:oxblood,hide,points,.33,32);k.stitch(points,layer?sand:coffee);
  }
  if(layer)for(const u of [.044,.93]){
    const points=Array.from({length:24},(_,i)=>pointAt(flow(u,i/23),-.56,0,.38));
    k.seam(coffee,hide,points,.18,35);k.stitch(points,bone,.09,1.28);
  }
  for(let i=0;i<38;i++){
    const u=i/38,a=flow(u,.971),b=flow(u,1);
    k.tube(i%3?c:coffee,cloth,a,pointAt(b,-3.58*k.rnd(),-5.1*k.rnd(),k.rnd()*2),.38+k.rnd()*.36,.067,5);
  }
}
function locks(k){
  for(let i=-11;i<=11;i++){
    const a=i*.139,back=cos(a);
    const x=sin(a),w=.95+.57*k.rnd();
    const points=[[x*6.87,5.49,-7.01*back],[x*9.05,.47,-9.71*back],[x*10.93,-6,-10.67*back+1.52],
      [x*12.3,-15.14,-12.17*back+1],[x*12.7,-24.42,-14.98*back+1.72],
      [x*14.96,-30-6.2*k.rnd(),-16.76*back+1.85],[x*14.94,-34.26-7.72*k.rnd(),-16.31*back+2.71]];
    k.sweep(i%3?0x25191a:0x462b20,hair,points,[w,w*.92,w*1.14,w*.84,.18,.031],.867,23,8);
    if(k.fine)k.seam(i%3?coffee:0x734c37,hair,points.map(p=>pointAt(p,.26,0,-.52)),.099,23);
    if(i%3===1||i%3===-1)k.tube(brass,bronze,points[3],pointAt(points[3],.22,-2.38,-.71),w*1.14,w*1.07,12);
  }
}
export function scout(r){
  legs(r,'scout');
  r.sculpt('Pelvis',k=>{
    hipRig(k,'scout');hatchet(k);
    for(let i=0;i<6;i++){
      const a=.65+i*.091,x=18.27*sin(a),z=14.12*cos(a);
      k.tube(oxblood,hide,[x,94,z],[x+.31,100.86,z+.91],.83,.83,12);
      k.tube(brass,bronze,[x+.27,99.76,z+.74],[x+.36,101.17,z+.94],.91,.93,12);
    }
    for(const j of both)for(let i=0;i<2;i++){
      const d=(a,y)=>dress(j*a,y,.14);
      k.seam(0x78504b,cloth,[d(.23,99.34+i),d(.52,102.7+i),d(.76,101.02+i),d(.59,100.53+i),d(.44,101.33+i)],.122,21);
    }
  },'Ranger belt');
  r.sculpt('Spine',k=>{bodice(k,0x7c2836,coffee,0xb97d60,'scout');jacket(k);collar(k,149)},'Embroidered jacket');
  r.sculpt('Head',k=>{
    k.at([0,164.28,1.06],[0,0,0],()=>{locks(k);respirator(k);fan(k)});
  },'Fan and breathing gear');
  for(const s of both){
    const a=[18.86*s,141.11,.12],b=[26.48*s,114,s>0?-2.53:1.47],c=[33.72*s,90.13,s>0?11.36:12.91];
    r.arm(s,a,b,c,k=>sleeve(k,'scout',s,a,b,false),k=>sleeve(k,'scout',s,b,c,true),k=>{
      glove(k,c,s,{grip:s<0});
      if(s<0)shotgun(k,pointAt(c,2.14,-8.63,1.76));
    });
  }
  r.panel('Dust coat','Pelvis',[-14,94,5],k=>{train(k,0);train(k,1)},1);
}
