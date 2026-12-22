import {PI,TAU,sin,cos,abs,metal,copper,cloth,paint,rubber,leather,lamp,skin,scaleColor} from './sculpt.mjs';
import {iron,steel,edge,brass,coal,boot,wax,tan,seam,ivory,oxide,amber} from './kit.mjs';
import {fieldPocket} from './wardrobe.mjs';

function pack(k,s){
  const heavy=s.heavy;
  k.box(boot,leather,[0,127,-17],[28,37.5,8.5],[-.1,0,0],2);
  k.box(heavy?iron:0x57563b,heavy?metal:cloth,[0,128,-23],[29,36,12.75],[-.09,0,0],3.9);
  k.box(heavy?steel:wax,heavy?metal:leather,[0,143,-23.3],[29,9.5,14.07],[-.16,0,0],2.2);
  for(const j of [-1,1]){
    k.edge(heavy?steel:boot,leather,[j*9.35,111,-28.32],[j*9.35,146.73,-30.8],3.45,2.1);
    k.box(brass,copper,[j*9.38,138.39,-32.03],[4.6,4.6,1]);
    k.box(boot,leather,[j*9.4,138.42,-32.62],[3.4,2.9,.91]);
    if(heavy||s.tech){
      k.at([j*15.62,127.6,-23],[-.03,0,0],()=>{
        k.tube(heavy?steel:ivory,metal,[0,-15,0],[0,14,0],4.3);
        k.oval(iron,metal,[0,14.02,0],[4.25,3.6,4.25]);
        for(const y of [-14.36,-7,7,13.5])k.tube(iron,metal,[0,y-.93,0],[0,y+.93,0],4.61);
        k.tube(s.color,paint,[0,-2.74,0],[0,2.74,0],4.5);
        k.tube(brass,copper,[0,16.22,0],[0,19.7,0],1.64);
        k.curve(boot,rubber,[[0,19.62,0],[-2*j,21.91,1],[-5.6*j,21.28,2.7],[-7.6*j,16,7.1]],.97);
      });
    }
  }
  if(heavy){
    k.box(iron,metal,[0,128,-30.3],[14,17.6,3.4],[-.06,0,0],.94);
    for(let i=-4;i<=4;i++){
      k.box(i===3&&s.powered?amber:coal,i===3&&s.powered?lamp:rubber,[0,128+1.55*i,-32.43-i*.09],[9.7,.79,.67],[-.06,0,0]);
    }
    for(const j of [-1,1])k.curve(brass,copper,[[4*j,118,-29],[6*j,111,-30],[11*j,109,-29],[14*j,111,-25]],.82);
  }else{
    k.at([0,120.3,-30],[0,PI,0],()=>fieldPocket(k,[0,0,0],[0,0,0],[16,14,6.1]));
    k.tube(0x797351,cloth,[-16,148,-22],[16,148,-22],5.6);
    for(const x of [-9,9])k.tube(boot,leather,[x-1.2,148,-22],[x+1.2,148,-22],5.93);
    for(const j of [-1,1])k.hoop(0x403c2f,cloth,[j*16.2,148,-22],3.62,.47,[0,PI*.5,0]);
  }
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
function cuirass(k,s){
  for(let i=0;i<4;i++){
    const y=101+i*5.7;
    k.form(i%2?0x787566:0x535954,metal,[[y,19+i*.53,14.4+i*.46],[y+1,20.03+i*.53,15.4+i*.46],
      [y+6.53,20.51+i*.53,15+i*.46]],.76);
    for(const j of [-1,1])k.bolt([j*6,y+3.1,15.2+i*.46],.61);
  }
  const vChest=(p,a,i)=>{if(i<3)p[1]-=cos(a)**6*4.95};
  k.form(iron,metal,[[121,22,17.1],[123,23.11,18.53],[138,24.43,18.77],
    [147.4,24.22,15.53],[152,15,12.5],[153.34,10.71,9.11]],.85,vChest);
  k.form(steel,metal,[[122,22.57,18.26],[125,23.83,19.29],[137.47,24.93,19.61],
    [143.13,24.22,18.58],[148.43,21.92,15.47],[151.99,14.96,13.84]],.81,vChest);
  k.form(brass,copper,[[122.49,22.84,18.58],[124.52,23.9,19.36]],.81,vChest);
  for(const j of [-1,1]){
    k.strip(s.id===4?oxide:s.paintwork,paint,[[j*2.25,120.4,19.47],[j*2.36,132,19.89],
      [j*2.55,142.67,18.99],[j*2.57,148.61,15.68],[j*2.71,151.97,14.16]],4.67,[0,0,1],brass);
    k.strip(boot,leather,[[j*19.2,111.82,9.4],[j*19.13,124.5,13.44],[j*19.34,137,14.77],[j*17,146.7,12.9],
      [j*16.2,152,6],[j*15.5,153.14,-6],[j*14.65,145.7,-17]],4.7,[0,.27,1],seam);
    for(const y of [128,141])k.bolt([j*19,y,14.56],.68);
    if(s.id===4){
      const tubePath=[[14*j,160.6,3],[20*j,157,11],[19*j,150,16.55],[14*j,145.61,17.2],[11*j,145,16.3]];
      k.curve(iron,rubber,tubePath,2.27,24,9);
      k.tube(iron,metal,[11.79*j,144.6,12.2],[12.1*j,145.12,17.23],3.52,3.32);
      k.tube(brass,copper,[12.1*j,145.12,16.51],[12.1*j,145.12,17.43],3.64,3.35);
      for(let i=0;i<4;i++){
        const a=tubePath[i],b=tubePath[i+1];
        const pt=t=>a.map((v,d)=>v+t*(b[d]-v));
        for(let z=0;z<4;z++)k.tube(i===0||i===3?brass:steel,metal,pt(z/4),pt(z/4+.129),2.48,2.44,12);
      }
    }
  }
  k.at([0,136.4,19.86],[-.08,0,0],()=>badge(k,s));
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
  k.tube(s.skinTone,skin,[0,145,1],[0,163,2],8.65,6.4,22);
  if(s.heavy)cuirass(k,s);else jacket(k,s);
  pack(k,s);
  // A rolled collar, with folds around the back, gathered under the chin.
  for(let n=0;n<3;n++){
    const y=148.8+3.4*n,w=(s.heavy?16.66:14.88)-n*.94,d=w*.82+.5;
    k.form(scaleColor(s.scarf,.79+.115*n),cloth,[[y,w-.9,d-.3,1],[y+1.45,w+.28,d+.46,1],
      [y+3.83,w,d+1.19,1],[y+5.11,w-2,d-.16,1]],.92,(p,a)=>{
        const drape=Math.max(0,cos(a+.21))**3;
        p[1]-=6.1*drape+sin(a*3+n)*1.18;
        p[2]+=.48*sin(a*6+n*.91)+(s.heavy?6.7:3.76)*drape*(1-.155*n);
      });
  }
  if(s.id===0||s.cowboy){
    k.oval(s.scarf,cloth,[-8.7,146.58,s.heavy?19.12:15.88],[4.34,3.52,2.13],[.05,-.26,.34]);
    for(const [x,t] of [[-9.6,-.33],[-8.1,.21]])k.at([x,144.42,s.heavy?19.84:16.72],[-.06,-.27,t],()=>{
      k.form(s.scarf,cloth,[[-13.61,1.25,.52],[-7,3.6,.82],[.6,3.14,1.12],[5,1.3,1.23]],.74,
        (p,a,i)=>{p[2]+=.69*sin(i+a*3)});
    });
  }
}
