// Patched vault suit, enamel-lined salvaged chest piece, coil gun and wrist radio.
import {PI,both,sin,cos,abs,exp,pointAt,metal,satin,chrome,bronze,rubber,paint,lens,lamp,glass,hide,leather,
  cloth,suede,black,jet,tar,brass,iron,steel,bronzite,edge,leatherRed,chocolate,coffee} from '../forge.mjs';
import {fabric,stitchLine,dart,dress,neck} from '../tailoring.mjs';
import {hub} from '../armory.mjs';
import {glove} from '../gauntlets.mjs';
import {sleeve,armPiece} from './arms.mjs';
import {trailBoots} from './boots.mjs';
import {utility} from './belts.mjs';
import {westernHead,trail} from './hats.mjs';
const denim=0x294a6c,piping=0xe9b531,verdigris=0x316f82,patina=0x695240,guards=0xb36135;
const wear=(c,u,t)=>c.clone().multiplyScalar(.83+.15*sin(29*u-13*t)*cos(17*t)+.11*cos(39*u+45*t)+.1*cos(81*u+t));
function vault(k){
  const low=a=>125.41-8.82*exp(-((a/.58)**2))-2.14*cos(a*5.19);
  const high=a=>144.93-2.7*cos(2.5*a)-1.96*cos(a);
  neck(k,trail.ranger.skin);
  fabric(k,denim,suede,94,151,.14,-PI,PI,(y,a,t)=>.23*sin(a*7.9+y*.72)*sin(PI*t));
  for(const s of both){
    const seam=(a,y0,y1)=>dart(k,0x57483b,cloth,.41,a,y0,y1,.22,true);
    seam(s*.71,97,147);seam(s*1.61,94,143);
    for(let i=0;i<3;i++){
      const q=110.1+i*2.67;
      stitchLine(k,denim,suede,.31,s<0?-1.36:.29,s<0?-.29:1.36,a=>q-2.77*abs(a),.154);
    }
    const from=s<0?-.252:.063,to=s<0?-.063:.252;
    fabric(k,piping,hide,97,126,.58,from,to);
  }
  dart(k,iron,metal,.53,0,96,120,.22);
  k.belt(piping,hide,103.11,15.17,10.86,3.07,-.18,.26,.22);
  // Thick steel apron bends over the padded suit and tapers at the abdomen.
  fabric(k,patina,metal,a=>low(a)-.74,a=>high(a)+.76,1.01,-PI,PI,null,wear);
  fabric(k,guards,paint,low,high,1.5,-PI,PI,(y,a,t)=>.29*cos(a*9)*sin(t*PI),wear);
  for(const h of [low,high])stitchLine(k,0x7e4128,metal,1.57,-PI,PI,h,.49,96);
  for(const s of both){
    const pts=[[s*3.49,142.33,9.38],[s*4.88,139.44,12.14],[s*9.36,134.63,18.74],[s*12.51,131.86,17.61],[s*15.84,128.08,12.21]];
    k.seam(patina,metal,pts,.84,26);
    k.seam(edge,chrome,pts.map(q=>pointAt(q,0,.21,.51)),.19,23);
    const path=[dress(s*.76,134.04,1.93),dress(s*.99,139.44,1.64),[s*14.12,144.21,6.22],[s*13.02,148.56,.24],[s*11.41,145.29,-8.11],dress(s*2.21,134.6,1.7)];
    k.sweep(chocolate,leather,path,[2,2.89,3.05,2.96,2.24],.21,22,12,.07,[0,.04,1]);
    k.buckle(path[1],5.74,5.48,[-.74,s*.48,-.26*s],steel);
    k.stud(edge,metal,path[0],.83);
    for(let i=0;i<7;i++){
      const a=s*(.16+.188*i);
      k.stud(steel,metal,dress(a,low(a)+1.7,1.9),.37,.31,[0,a,0]);
    }
    k.seam(edge,chrome,[[s*1.53,119.3,13.49],[s*2.54,121.42,14.59],[s*2.39,126.32,18.48]],.27);
  }
  k.form(0x8f4828,paint,[[140.85,10.47,10.92],[143.58,10.23,10.58],[146.86,9.56,9.27],[150.71,9.54,8.87],[151.11,9.29,8.58]],.74,
    (q,a)=>q[1]-=2.04*cos(a),32,false);
  k.belt(steel,satin,148.84,9.73,9.43,1.11,.54,.21,.18);
  for(let i=-1;i<2;i++)k.at([i*5.19,145.63,9.48-abs(i)*.8],[-.18,i*.46,0],()=>{
    k.plate(bronzite,metal,[0,0,0],5.46,4.77,.91,.31);
    k.plate(black,rubber,[0,0,.38],4.24,3.48,.54,.17);
    for(const s of both)k.stud(edge,chrome,[s*2.12,1.9,.57],.21);
  });
  k.at([0,127,-14.77],[.079,0,0],()=>{
    k.plate(0x4b3927,leather,[0,0,0],26.12,26,9,1.74);
    k.plate(0x766343,cloth,[0,7.31,-4.69],24.81,13.71,5.47,2.31);
    for(const s of both){
      k.plate(coffee,leather,[s*6.9,1.4,-6.98],2.98,24.86,1.41,.5);
      k.buckle([s*6.9,1.5,-7.91],4.56,4.83,[0,PI,0],edge);
      k.plate(iron,metal,[s*11.73,0,-5],1.47,28.1,1.76,.41);
    }
    k.tube(jet,rubber,[-13,-11,-8],[13,-11,-8],4.11,4.23);
    k.tube(tar,suede,[-12.42,-11,-8],[12.42,-11,-8],4.54,4.61);
    for(const s of both)k.tube(chocolate,leather,[s*7.1,-11,-8],[s*9.31,-11,-8],4.84,4.86);
  });
}
function pad(k){
  k.at([19.71,142.4,.83],[-.13,.14,-.41],()=>{
    k.form(patina,metal,[[-4.87,8.64,8.62],[-3.89,8.97,9.32],[1,8.86,9.17],[4.76,7.31,8.17],[6.44,3.68,5.68],[6.71,1.77,2.91]],.71,null,26);
    k.form(guards,paint,[[-3.2,9.17,9.67],[-1.73,9.34,9.86],[3.41,8.56,9.23],[5.68,6.91,8.32],[7.63,3.21,4.56],[7.82,2.68,2.17]],.68,null,26);
    k.belt(iron,metal,-2.62,9.29,9.97,1.33,.04,.29,0,brass,.69);
    for(let i=-1;i<2;i++){
      const z=i*4.56;
      k.tube(bronzite,metal,[3.89,5.42,z],[6.19,8.27,z],1.27,1.03,8);
      k.spike([6.05,7.97,z],[9.81,11.67,z+i*1.7],.91,edge);
    }
    for(const s of both)hub(k,[s*4.01,1.84,8.47],1.28,[0,s*.32,0],iron,steel);
  });
}
export function terminal(k){
  k.at([0,10.32,5.41],[.04,0,.06],()=>{
    k.plate(coffee,leather,[0,0,0],13.12,13.93,7.06,2.14);
    k.plate(0x5d6654,paint,[.01,0,2],13.84,13.04,5.76,1.54);
    k.plate(steel,metal,[-.58,0,4.24],10.94,10.76,2.22,1.08);
    k.plate(black,rubber,[-.58,0,5.09],9.91,9.53,1.68,1.18);
    k.plate(0x113426,glass,[-.58,.35,5.81],8.42,7.76,.86,.42);
    const led=0x84ed73;
    for(let i=-2;i<=2;i++)k.plate(led,lens,[-3.56+1.42*(2+i),2.98,6.31],.96,.27,.14,.04);
    k.ring(led,lens,[-1,.12,6.31],2.01,.11);
    k.edge(led,lamp,[-1,.12,6.31],[.52,1.45,6.31],.26,.19);
    k.plate(led,lens,[-1,-2.61,6.35],5.07,.21,.16,.04);
    for(const y of [-3.54,-1.04,1.46,3.96])k.stud(y>0?brass:edge,metal,[5.68,y,4.95],.74,.71);
    k.tube(iron,satin,[0,-6.47,1],[0,-8.11,1],2.43,2.71,16);
    k.tube(brass,chrome,[0,-7.41,1],[0,-8.34,1],1.92,1.94,16);
  });
}
// Weapon model uses the same local space as the glove with the stock above it.
export function coil(k){
  k.plate(coffee,hide,[0,0,0],3.18,4.54,12.53,.97,[.21,0,0]);
  k.form(0x703b20,hide,[[1.13,1.92,2.74,5.1],[4.87,2.31,2.33,6.97],[13.24,2.51,3.41,7.22],[23,2.79,5.83,6.54],[26.7,2.68,6.17,5.82]],.47);
  k.plate(tar,rubber,[0,26.48,5.84],6.28,1.41,12.28,.64);
  k.plate(iron,metal,[0,-9.36,6.87],6.97,26.92,11.34,1.41);
  k.plate(guards,paint,[0,-6.21,7.31],7.32,14.33,12.5,.91);
  k.plate(black,rubber,[0,-19.11,6.89],6.17,20.42,8.56,.85);
  k.plate(bronzite,bronze,[0,-29.14,6.91],7.42,25.94,10.67,.76);
  k.plate(verdigris,paint,[0,-34.31,8.4],8.13,16.63,10.21,1.18);
  k.tube(iron,metal,[0,-38.31,8.4],[0,-53.76,8.4],3.07,2.61,16);
  k.tube(black,ebonyTint,[0,-53.63,8.4],[0,-54,8.4],1.95,2.06,16);
  for(let i=0;i<7;i++)k.tube(i%2?patina:steel,metal,[0,-42.87-i*1.24,8.4],[0,-43.63-i*1.24,8.4],3.62,3.67,12);
  k.tube(bronzite,metal,[0,-44,3.23],[0,-57.13,3.23],1.28,1.04);
  for(const s of both){
    k.tube(steel,chrome,[3.67*s,-8.64,10.01],[3.67*s,-34.11,10.01],1.36,1.23);
    for(let i=0;i<7;i++){
      const a=-11.37-i*1.91;
      k.tube(i%2?0x50d2e5:iron,i%2?lens:metal,[s*3.67,a,10.01],[s*3.67,a-.96,10.01],1.58,1.62);
    }
    k.cable([[s*3.61,-8,6.68],[s*5.9,-13.3,4.31],[s*6,-24,4.67],[s*3.66,-31.32,7.36]],.84,0x282526,patina,.84);
    for(const y of [-3,-5,-7,-32,-34,-36,-38])k.plate(black,rubber,[s*(y<-20?4.06:3.67),y,y<-20?6.68:7.27],.26,.83,4.76,.08);
    for(const y of [-2.51,-9.18,-27.67,-40.32])k.stud(edge,chrome,[s*3.86,y,11.37],.51,.42,[0,PI/2*s,0]);
  }
  hub(k,[0,-2.86,12.96],2.86,[0,0,0],patina,brass);
}
const ebonyTint=[.73,.17,.15,0];
export function ranger(r){
  r.stance([17.88,-9.04,.25],[15.91,13.93,.41],-2.6,.018,-.22);
  trailBoots(r,'ranger');
  r.sculpt('Pelvis',k=>utility(k,'ranger'),'Bandolier and bags');
  r.sculpt('Spine',vault,'Vault leathers');
  r.sculpt('Head',k=>k.at([0,164.28,1.06],[0,0,0],()=>westernHead(k,'ranger')),'Survey hat and shades');
  const p={coat:denim,lining:chocolate,trim:brass};
  for(const s of both){
    const a=[s*18.53,141.29,.01],b=s<0?[-26.54,114.41,-.85]:[37.56,121.4,-.03];
    const c=s<0?[-33.19,91.13,11.62]:[20.53,104.03,8.88];
    r.arm(s,a,b,c,k=>{sleeve(k,s,a,b,p,false);if(s>0)pad(k)},k=>{
      sleeve(k,s,b,c,p,true,s<0);
      if(s>0)armPiece(k,b,c,()=>terminal(k));
    },k=>{
      k.at(c,s<0?[-.39,1.02,.12]:[-.07,.43,-.64],()=>{
        glove(k,[0,0,0],s,{grip:s<0,c:s<0?coffee:leatherRed,armor:tar});
        if(s<0)k.at([1.81,-8.13,.17],[0,PI,0],()=>coil(k));
      });
    });
  }
  r.effects.push((t,w)=>{
    const q=n=>r.bones.get(n).o.rotation;
    q('Arm.R').x=-.064+(.022+w*.087)*sin(t);
    q('Arm.L').x=.012*sin(t);q('Forearm.L').x=-.021;
    q('Hand.R').x=-.04+.033*cos(t);
  });
}
