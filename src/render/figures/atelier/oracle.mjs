import {PI,sin,cos,both,skin,bronze,metal,satin,chrome,leather,cloth,hide,brass,bronzite,steel,iron,black,jet,
  coffee,tar} from './forge.mjs';
import {oracleHead} from './hood.mjs';
import {swathe,linen,shade,pale,brandy} from './swathe.mjs';
import {pilgrimage} from './pilgrim.mjs';
import {veil} from './veil.mjs';
import {hub,cylinderPack,skull} from './armory.mjs';
import {boots} from './gaiters.mjs';
import {stitchLine,fabric} from './tailoring.mjs';

const umber=0x4a2d22,tobacco=0x683c26,gilt=0xcc8e3e;
function waist(k){
  k.oval(tar,hide,[0,91.16,-1.27],[17.57,11.14,13.27]);
  fabric(k,linen,cloth,84,101.66,.43);
  for(let i=0;i<5;i++){
    const start=a=>83.19+3.4*i+.82*sin(a*3)+1.14*sin(a+i*.21);
    const top=a=>start(a)+3.92;
    fabric(k,i%2?0xe7dfd4:linen,cloth,start,top,.64,-PI,PI,(y,a,t)=>.14*sin(t*PI));
    stitchLine(k,shade,cloth,.73,-2.21,2.21,start,.121,70);
  }
  for(const s of both){
    const y=a=>95-s*5.49*sin(a*.83)-2.42*cos(2.49*a);
    fabric(k,coffee,hide,a=>y(a)-1.64,a=>y(a)+1.57,.97,-1.89,1.89);
    for(const j of both)stitchLine(k,tobacco,leather,1.17,-1.78,1.78,a=>y(a)+j*1.33,.19,46);
    k.plate(umber,hide,[s*11.94,91.27,9.04],3.14,9.36,1.29,.47,[.11,.734*s,-.34*s]);
    k.buckle([s*11.94,92.47,9.84],4.41,3.81,[0,.72*s,-.337*s],gilt);
    k.ring(gilt,bronze,[s*14.15,88.33,8.38],2.06,.41,1.24,[.37,.77*s,.14]);
    k.stud(black,metal,[s*10.33,95.41,11.29],.4);
  }
  k.ring(iron,metal,[0,92.11,12.94],2.42,.44,1.17);
  k.stud(gilt,bronze,[0,92,12.82],2.31,.61);
  k.stud(black,metal,[0,92.16,13.41],1.29,.52);
}
function thigh(k,s){
  k.at([s*9.84,0,0],[0,0,0],()=>{
    const warp=(p,a,i)=>{p[1]+=1.37*sin(a+1.7*s);p[0]+=.81*s*(1-i/7);p[2]+=.84*cos(a)*sin(i*.44)};
    k.form(pale,skin,[[48,5.58,5.91,2.47],[53.41,6.44,6.96,2.2],[61.44,7.29,8.17,1.06],
      [71.46,8.41,9.67,.41],[79,8.67,10.69,-.37],[83.21,8.95,10.67,-.91],[88.73,8.26,9.68,-1.41],[92.11,7.92,8.04,-1.32]],.97,warp,31);
    k.form(linen,cloth,[[67.37,8.61,10.44,.51],[70.13,8.92,10.77,.39],[77.83,9.42,11.64,-.18],[84.11,9.46,11.73,-.61],[90.44,8.9,10.71,-1.53]],.89,
      (p,a,i)=>{p[0]+=.44*s;p[1]+=(i===0?4.41:1.44)*cos(a)-2.69*sin(a)*s},31);
    for(let i=0;i<5;i++){
      const y=70.57+i*3.66,r=8.93+.18*Math.min(i,2),d=11.01+.34*Math.min(i,2);
      k.at([s*.29,0,0],[0,0,0],()=>{
        k.form(i%2?0xe0d8c8:linen,cloth,[[y-2.74,r,d,0],[y-.33,r+.22,d+.21,.06],[y+1.51,r+.1,d+.16,.06]],.888,
          (p,a,j)=>{p[1]+=(4.21-i*.33)*cos(a)-1.47*sin(a*2+i*.32)*s+.16*sin(15*a)*j;p[2]-=.72*i/4},27);
        const points=[];
        for(let j=-20;j<=20;j++){
          const a=j*.115;
          points.push([(r+.47)*sin(a),y-1.97+(4.21-i*.33)*cos(a)-1.47*sin(a*2+i*.32)*s,(d+.63)*cos(a)-.72*i/4]);
        }
        k.seam(shade,cloth,points,.13,41);
      });
    }
    // Two conical boot cuffs sit under the open edge of the wraps.
    k.form(tar,hide,[[46.38,6.04,7.41,2.14],[51.13,7.17,7.81,2.31],[58.41,7.98,8.94,1.36],[64.49,8.34,9.52,1.09]],.94,
      (p,a,i)=>{p[0]+=.78*s;if(i>2)p[1]+=1.77*cos(a)-1.19*sin(a)*s},30);
    for(const [i,y] of [56.44,63.14,78.04,85.44].entries()){
      const x=i<2?8.47:10.17,z=i<2?9.43:12.07;
      k.at([s*.72,0,i<2?1.59:-.07],[0,0,0],()=>{
        const belt=k.belt(i%2?coffee:umber,leather,y,x,z,i===3?2.11:3.65,s*(i<2?1.36:-2.36),.29,.12,tobacco,.877);
        const a=s*(i===1?.25:i>1?1.12:.76);
        k.buckle(belt(a,.04,.51),i===1?5.76:4.41,i===3?2.74:4.11,[0,a,.21*s],gilt);
        for(let j=-3;j<=3;j++)k.stud(bronzite,bronze,belt(j*.42,0,.13),.29);
      });
    }
    k.plate(umber,hide,[s*8.61,63.51,6.19],3.11,22.54,1.64,.31,[.04,.96*s,-.06*s]);
    for(let i=0;i<3;i++)k.stud(steel,chrome,[s*9.24,60.42+i*3.31,6.49],.48);
  });
}
function shin(k,s){
  k.at([11.13*s,0,0],[0,0,0],()=>{
    k.form(tar,hide,[[9.16,5.63,6.38],[14.48,5.42,6.53],[21.3,5.58,6.94],[31.23,6.71,7.88,.01],
      [37.73,7.21,8.23,.37],[42.24,6.74,7.72,1.14],[47.31,6.29,6.71,2.11],[51.73,5.98,6.63,2.48]],.88,null,29);
    for(const j of both){
      cylinderPack(k,[j*4.77,13.21,-2.07],[j*6.31,47.92,.37],1.16,iron);
      k.seam(umber,leather,[[j*2.31,13,6.36],[j*4.11,24.41,5.64],[j*5.73,39.29,6.14],[j*5.68,47.31,5.77]],.33);
    }
    for(const [i,y] of [14.61,18.31,32.14,38.74,42.91].entries()){
      const a=i<2?6.31:7.88,d=a+.86;
      const band=k.belt(i===2?brandy:umber,leather,y,a,d,2.93,-1.29*s,.37,i<2?0:.67,bronzePaint(i));
      k.buckle(band(.91*s,.04,.59),3.67,3.18,[.1,.92*s,-.17*s],brass);
    }
    k.oval(black,hide,[0,49.13,2.47],[7.41,7.73,6.74]);
    k.oval(iron,satin,[0,48.81,6.34],[7.16,8.23,5.11],[-.18,0,-.08]);
    hub(k,[s*6.16,49,2.77],3.93,[0,s*1.39,0],jet,bronzite);
    k.at([0,48.31,9.83],[.027,0,.05],()=>{
      if(s===1)skull(k,[0,0,1.03],[0,.062,0],1.17,bronzite);
      else hub(k,[0,0,1.07],4.46,[.08,.03,.02],umber,brass);
    });
    k.plate(iron,metal,[0,28.74,7.96],6.38,20.52,2.37,.83,[.09,0,0]);
    k.plate(umber,hide,[0,29,9.13],4.74,17.13,.81,.41,[.09,0,0]);
    for(let j=0;j<6;j++)k.plate(j===1?brass:iron,metal,[0,23.01+2.41*j,9.16+.25*j],3.41,.73,.61,.23,[.12,0,-.19]);
  });
}
function bronzePaint(i){return i<2?iron:bronzite}
export function oracle(r){
  pilgrimage(r);veil(r);
  r.sculpt('Spine',swathe,'Folded linen');
  r.sculpt('Head',oracleHead,'Scarlet hood and veil');
  r.sculpt('Pelvis',waist,'Crossed girdle');
  for(const s of both){
    const suffix=s<0?'.R':'.L';
    r.sculpt('Thigh'+suffix,k=>thigh(k,s));
    r.sculpt('Shin'+suffix,k=>shin(k,s));
    r.sculpt('Foot'+suffix,k=>boots(k,'oracle',s));
  }
}
