import {PI,TAU,sin,cos,metal,copper,cloth,paint,rubber,leather,lamp,skin,scaleColor} from './sculpt.mjs';
import {iron,steel,edge,brass,boot,wax,tan,ivory,oxide} from './kit.mjs';
import {webbing} from './fieldcraft.mjs';
import {fieldPocket} from './wardrobe.mjs';

import {fieldTorso} from './atelier/power/field.mjs';

function pack(k,s){
  k.box(boot,leather,[0,127,-17],[28,37.5,8.5],[-.1,0,0],2);
  k.box(0x57563b,cloth,[0,128,-23],[29,36,12.75],[-.09,0,0],3.9);
  k.box(wax,leather,[0,143,-23.3],[29,9.5,14.07],[-.16,0,0],2.2);
  for(const j of [-1,1]){
    k.edge(boot,leather,[j*9.35,111,-28.32],[j*9.35,146.73,-30.8],3.45,2.1);
    k.box(brass,copper,[j*9.38,138.39,-32.03],[4.6,4.6,1]);
    k.box(boot,leather,[j*9.4,138.42,-32.62],[3.4,2.9,.91]);
    if(s.tech){
      k.at([j*15.62,127.6,-23],[-.03,0,0],()=>{
        k.tube(ivory,metal,[0,-15,0],[0,14,0],4.3);
        k.oval(iron,metal,[0,14.02,0],[4.25,3.6,4.25]);
        for(const y of [-14.36,-7,7,13.5])k.tube(iron,metal,[0,y-.93,0],[0,y+.93,0],4.61);
        k.tube(s.color,paint,[0,-2.74,0],[0,2.74,0],4.5);
        k.tube(brass,copper,[0,16.22,0],[0,19.7,0],1.64);
        k.curve(boot,rubber,[[0,19.62,0],[-2*j,21.91,1],[-5.6*j,21.28,2.7],[-7.6*j,16,7.1]],.97);
      });
    }
  }
  k.at([0,120.3,-30],[0,PI,0],()=>fieldPocket(k,[0,0,0],[0,0,0],[16,14,6.1]));
  k.tube(0x797351,cloth,[-16,148,-22],[16,148,-22],5.6);
  for(const x of [-9,9])k.tube(boot,leather,[x-1.2,148,-22],[x+1.2,148,-22],5.93);
  for(const j of [-1,1])k.hoop(0x403c2f,cloth,[j*16.2,148,-22],3.62,.47,[0,PI*.5,0]);
  if(s.faction==='eden'){
    k.at([0,123,-33],[0,PI,0],()=>{
      k.box(iron,metal,[0,0,0],[15.43,12.1,5.64],[0,0,0],2);
      for(let i=-1;i<=1;i++){
        k.tube(0xa2ce4b,lamp,[4.47*i,-4.41,3.9],[4.47*i,4.41,3.9],1.46);
        for(const y of [-4,4])k.tube(steel,metal,[4.47*i,y-.77,3.9],[4.47*i,y+.77,3.9],1.85);
      }
    });
  }
  if(s.tech){
    k.tube(iron,metal,[-13,139,-21],[-13,160,-21],1.04);
    k.tube(steel,metal,[-13,160,-21],[-14.4,178,-23],.38,.17);
    k.oval(oxide,paint,[-14.4,178,-23],[.51,.76,.52]);
  }
}
function badge(k,s){
  k.tube(iron,metal,[0,0,-1],[0,0,.37],4.55,4.62,28);
  k.hoop(edge,metal,[0,0,.44],4.37,.34);
  if(s.faction==='eden'&&!s.medic){
    for(const j of [-1,1])k.oval(s.color,paint,[j*1.48,.31,.81],[1.24,2.53,.47],[0,0,-.71*j]);
    k.tube(brass,metal,[0,-3.38,1.03],[0,.5,1.03],.34);
  }else if(s.id===5){
    k.box(ivory,paint,[0,0,.4],[6.77,6.77,.86]);
    k.box(oxide,paint,[0,0,1.03],[1.6,5.57,.58]);k.box(oxide,paint,[0,0,1.03],[5.57,1.6,.58]);
  }else{
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      k.edge(s.color,paint,[0,0,.74],[sin(a)*3.65,cos(a)*3.65,.79],1.51,.6);
    }
    k.bolt([0,0,1.13],.92,brass);
  }
}
// The mutant's jaw rests on a hollow wrapped collar. End caps on
// sloped loops cross the throat, so close every fold on its inner wall.
function mantle(k,s){
  const col=s.scarf;
  const fold=(a,n)=>{
    const front=Math.max(0,cos(a+.196))**3,w=15.189-.83*n;
    const dent=.173*sin(a*12+.641*n)+.237*cos(a*6+n*.911);
    return [w+.24*sin(a*5+n),145.91+n*3.17-10.641*front-1.093*sin(3*a+n)+dent,
      w*.86+.957,1.261+3.164*front*(1-.097*n)+dent];
  };
  for(let n=0;n<3;n++){
    const shape=[[0,.63],[.5,.993],[1.4,1.137],[2.65,1.409],[3.78,.621],[4.255,-.76],
      [4.18,-2.14],[3.6,-4.97],[.6,-5.24],[0,.63]];
    k.form(scaleColor(col,.76+.162*n),cloth,shape.map(([h])=>[h,1,1]),.92,(p,a,i)=>{
      const [w,y,d,z]=fold(a,n),r=shape[i][1];
      p[0]*=w+r;p[1]+=y;p[2]=p[2]*(d+r)+z;
    },k.fine?64:20,false);
    if(!k.fine)continue;
    const trail=(a,h,r)=>{
      const [w,y,d,z]=fold(a,n);
      const ellipse=f=>Math.sign(f)*Math.abs(f)**.92;
      return [(w+r)*ellipse(sin(a)),y+h,(d+r)*ellipse(cos(a))+z];
    };
    const path=Array.from({length:43},(_,i)=>trail(i*.081-1.66,2.211,1.403));
    k.curve(scaleColor(col,.64),cloth,path,.104,64,5);
    for(let l=-19;l<19;l++){
      const a=.0795*l;
      k.tube(scaleColor(col,l%7?1.81:1.226),cloth,trail(a,2.35,1.534),trail(a+.031,2.383,1.51),.056,.046,4);
    }
  }
}

function jacket(k,s){
  k.form(s.linen,cloth,[[98.58,19.9,14.73],[103.3,20,14.42],[106.81,18.43,13.72,.51],[111.47,18.37,13.1],
    [120.1,19.35,13.25],[128.3,21.28,14.47],[135.49,21.91,15.4],[143.55,22.37,13.42],[149.1,18.31,11.6],[153,11.55,10.4]],.83,
    (p,a,i)=>{p[2]+=.36*cos(a*10+i*.92);p[0]+=.43*sin(a*9+i*1.31)});
  for(const j of [-1,1]){
    k.strip(boot,leather,[[17*j,100,9],[15.6*j,115.61,9.8],[14*j,132.75,13.64],[13.73*j,144.51,11.52],
      [14.33*j,151.17,4],[14*j,151.59,-6],[12.61*j,145,-16]],4.23,[0,.31,1],tan);
    k.box(brass,copper,[j*14.68,131,14.42],[4.74,5.52,1.03],[-.03,.38*j,.06*j],.39);
    k.box(boot,leather,[j*14.87,131,14.85],[3.17,3.43,.94],[-.03,.38*j,.06*j]);
    fieldPocket(k,[j*8,114.72,12.07],[-.04,j*.26,0],[10.43,11.64,5],0x594b39);
  }
  k.strip(wax,leather,[[18,148.4,8.1],[12,141,15],[6,135,16.24],[-4,125.66,15.12],[-13.77,114.75,15],[-17.67,101.2,11.34]],5.42,[0,0,1],tan);
  for(let i=0;i<5;i++){
    const x=5.5-i*1.91,y=134.2-1.83*i,z=16.54-.16*i;
    k.tube(brass,metal,[x-1.67,y+1.7,z],[x+1.67,y-1.7,z],.81);
    k.tube(oxide,paint,[x+1.69,y-1.7,z],[x+2.5,y-2.53,z],.81,.21);
  }
  if(s.medic||s.id===3||s.id===6)k.at([-8,138.1,14.11],[-.14,-.25,0],()=>badge(k,s));
}
export function torso(k,s){
  if(s.heavy)return fieldTorso(k,s);
  k.tube(s.skinTone,skin,[0,145,1],[0,163,2],8.65,6.4,22);
  jacket(k,s);
  webbing(k,s);
  pack(k,s);
  // A rolled collar, with folds around the back, gathered under the chin.
  if(s.mutant)mantle(k,s);
  else for(let n=0;n<3;n++){
    const y=148.8+3.4*n,w=14.88-n*.94,d=w*.82+.5;
    k.form(scaleColor(s.scarf,.79+.115*n),cloth,[[y,w-.9,d-.3,1],[y+1.45,w+.28,d+.46,1],
      [y+3.83,w,d+1.19,1],[y+5.11,w-2,d-.16,1]],.92,(p,a)=>{
        const drape=Math.max(0,cos(a+.21))**3;
        p[1]-=6.1*drape+sin(a*3+n)*1.18;
        p[2]+=.48*sin(a*6+n*.91)+3.76*drape*(1-.155*n);
      });
  }
  if(s.id===0||s.cowboy){
    k.oval(s.scarf,cloth,[-8.7,146.58,15.88],[4.34,3.52,2.13],[.05,-.26,.34]);
    for(const [x,t] of [[-9.6,-.33],[-8.1,.21]])k.at([x,144.42,16.72],[-.06,-.27,t],()=>{
      k.form(s.scarf,cloth,[[-13.61,1.25,.52],[-7,3.6,.82],[.6,3.14,1.12],[5,1.3,1.23]],.74,
        (p,a,i)=>{p[2]+=.69*sin(i+a*3)});
    });
  }
}
