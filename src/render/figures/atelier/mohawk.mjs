import {PI,sin,cos,abs,both,pointAt,lerp,leather,metal,satin,paint,bronze,chrome,rubber,hide,tar,jet,black,coffee,
  iron,steel,brass,edge,oxblood,leatherRed,bronzite,red,ivory,bone} from './forge.mjs';
import {sleeve} from './gauntlets.mjs';
import {rider} from './crest.mjs';
import {bodice,hipRig,fabric,collar,dress,stitchLine} from './tailoring.mjs';
import {legs} from './gaiters.mjs';
import {induction} from './induction.mjs';

function breather(k){
  k.plate(black,rubber,[0,133.78,-13.64],25.41,27.59,8.92,1.64);
  for(const s of both){
    const x=s*12.57;
    k.tube(iron,metal,[x,113.29,-13.51],[x,150.55,-14.52],4.81,4.81,22);
    for(let i=0;i<6;i++){
      const y=117.13+5.32*i;
      k.tube(i%2?red:bronzite,i%2?paint:bronze,[x,y,-13.63-i*.18],[x,y+3.01,-13.79-i*.18],5.14,5.14,21);
    }
    k.tube(steel,metal,[x,146.11,-14.32],[x,172.35,-13.55],2.54,2.21,20);
    k.tube(jet,metal,[x,171.86,-13.62],[x,172.46,-13.52],1.86,1.86,20);
    k.ring(brass,bronze,[x,172.33,-13.54],2.21,.21,1,[PI/2,0,0]);
    for(let i=0;i<5;i++)for(let j=-1;j<=1;j++){
      k.stud(black,rubber,[x+1.32*j,159.86+i*2.12,-11.51-.51*abs(j)],.44,.19,[0,j*.6,0]);
    }
    for(const y of [148,152,155])k.tube(iron,metal,[x,y,-14.41],[x,y+2,-14.26],3.1,3.19);
    k.cable([[x,148.64,-13.34],[x+s*2.46,147,-4.22],[x*1.11,143,5.59],[x*.84,140.13,9.71]],1.78,black,bronzite,.75);
    k.tube(iron,chrome,[x*.83,138.84,10.06],[x*.94,140.96,8.92],2.74,2.31,16);
    k.at([s*5.96,129,-19.33],[0,.13*s,0],()=>{
      k.plate(oxblood,paint,[0,0,0],10.71,16.46,3.89,.72);
      for(let i=0;i<5;i++)k.plate(black,rubber,[0,2.54*i-4.86,-2.13],8.14,.79,.41,.15);
      k.plate(brass,metal,[0,2,0],1.83,18.92,4.37,.13);
    });
  }
}
function leatherwork(k){
  bodice(k,0x2b2425,black,0xd2a686,'mohawk');collar(k,148.74,black,steel);
  for(const j of both){
    const points=[dress(j*.101,141.12,1.22),dress(j*.292,142.22,1.47),dress(j*.536,144.26,1.21),
      [j*13.57,146.1,4.41],[j*15.11,146.53,-1.24],[j*13.12,145,-9]];
    k.strip(tar,hide,points,3.21,[0,0,1],brass);
    k.seam(coffee,hide,points,.39,28);
    k.stitch(points.map(p=>pointAt(p,0,.51,.39)),bone,.078,.63);
    const low=Array.from({length:24},(_,i)=>{
      const t=i/23;return dress(j*(.094+1.77*t),138.72-14.57*t,1.47);
    });
    const side=(u,t)=>dress(j*(.094+1.77*t),138.72-14.57*t+2.11*(u-.5),1.17);
    k.sheet(black,hide,4,34,side);
    k.sheet(tar,hide,4,8,(u,t)=>{
      const p=pointAt(dress(0,139.96,2.16),j*(.53+1.48*u),-1.46,-.18);
      return lerp(p,side(u,0),t);
    });
    for(const u of [0,1])k.seam(brass,leather,Array.from({length:29},(_,i)=>side(u,i/28)),.12,34);
    for(const p of [points[1],low[5],low[12]])k.stud(steel,metal,pointAt(p,0,0,.26),.37);
    k.buckle(dress(j*.47,143.75,1.81),2.54,3.58,[.11,.42*j,.37*j],edge);
  }
  k.ring(steel,chrome,dress(0,139.96,2.16),2.04,.43);
  k.ring(brass,bronze,dress(0,139.96,2.59),1.58,.17);
  fabric(k,0x332828,hide,97,109,1.23);
  for(let j=0;j<3;j++)stitchLine(k,j===0?leatherRed:black,hide,1.47,-PI,PI,99.76+j*3.84,.45,46);
  k.plate(oxblood,satin,[0,103.13,11.35],9.98,8.63,1.34,.82);k.buckle([0,103.13,12.29],8.73,7.91,undefined,edge);
  for(const s of both){
    for(let i=0;i<6;i++){
      const a=s*(.81+i*.16),p=dress(a,116.47,1.53);
      k.at(p,[-.11,a,-.15*s],()=>{
        k.tube(red,paint,[0,-3.91,0],[0,3.68,0],1.06,1.04,10);
        k.tube(brass,bronze,[0,2.64,0],[0,4.14,0],1.17,1.18,10);
        k.stud(steel,metal,[0,4.11,0],.48,.54);
      });
    }
    k.oval(tar,hide,[s*16.81,138.19,-1.46],[6.92,9.37,8.15]);
    k.plate(black,leather,dress(s*.74,140.52,1.21),3.67,12.53,1.36,.34,[.12,s*.78,-.56*s]);
    k.buckle(dress(s*.74,140.41,2.14),3.42,4.28,[.23,s*.61,-.5*s],brass);
  }
  breather(k);
}
function studs(k,s,a){
  k.at(a,[0,.28*s,-.27*s],()=>{
    k.form(iron,metal,[[-5.31,8.01,8.45],[-4.31,8.89,9.35],[.72,8.67,9.41],[4.23,7.56,8.91],[7.81,4.48,5.44],[8.28,3.72,4.96]],.69,null,30);
    for(const j of [-4.42,-1.89,1.52])k.ring(j<0?oxblood:brass,paint,[0,j,0],8.89,.59,1.08,[PI/2,0,0],32);
    k.plate(black,hide,[0,2.02,8.68],11.73,6.62,1.54,.81);
    // Raised stencilled numerals and double stripes.
    const letters=[[[-5,-1.32],[-5,1.62],[-3.96,.22],[-2.82,1.62],[-2.82,-1.32]],
      [[-.97,.6],[.01,1.5],[.01,-1.37]],[[2.02,1.39],[4.79,1.39],[3.42,.01],[4.71,-.47],[3.98,-1.43],[2.09,-1.43]]];
    for(const path of letters)for(let i=1;i<path.length;i++){
      const uv=([x,y])=>[x,y+2.6,9.58];
      k.edge(ivory,paint,uv(path[i-1]),uv(path[i]),.53,.22);
    }
    for(const y of [-.08,.59])k.plate(brass,bronze,[0,y,9.51],9.6,.32,.23,.068);
    for(let i=0;i<4;i++){
      const p=[s*(6.62-.66*i),3.74+i*1.23,-4.47+i*2.13];
      k.spike(p,pointAt(p,s*(4.8-.56*i),4.29+i*.28,-.86),1.28,i===2?bronzite:edge);
    }
  });
}
function pantPanels(k,s){
  k.at([s*9.24,0,0],[0,0,0],()=>{
    const pt=(a,t)=>[(8.91+t*1.12)*sin(a),62.67+12.11*t-3.22*s*sin(a-.51)*(1-t),1.92-1.49*t+(10.57+t*.84)*cos(a)];
    for(let i=0;i<11;i++){
      const a=-1.74+i*.26;
      for(const d of both){
        const pts=Array.from({length:12},(_,j)=>pt(a+j*.071*d,j/11));
        k.seam(i%3?black:tar,hide,pts,.103,12);
      }
    }
    k.seam(red,leather,[pt(s*1.47,0),pt(s*1.47,.49),pt(s*1.47,1)],.48);
  });
}

export function mohawk(r){
  legs(r,'mohawk');
  r.sculpt('Pelvis',k=>hipRig(k,'mohawk'),'Shell belt');
  r.sculpt('Head',rider,'Amber eyes and breathing rig');
  r.sculpt('Spine',leatherwork,'Dual exhaust harness');
  r.sculpt('Spine',induction,'Induction carbine and grip');
  for(const s of both){
    const a=[s*19.17,140.7,-.14],b=s<0?[-29.33,113.16,7.71]:[27.77,111.64,5.81];
    const c=s<0?[-16.51,109.12,26.78]:[19.31,95.13,25.43];
    r.arm(s,a,b,c,k=>{sleeve(k,'mohawk',s,a,b,false);studs(k,s,a)},
      k=>{sleeve(k,'mohawk',s,b,c,true);k.oval(oxblood,paint,b,[6.76,6.16,6.39])},
      k=>{k.oval(black,hide,c,[4.26,3.84,3.74]);k.ring(iron,satin,c,3.71,.58,1,[0,.38,0])});
    r.sculpt(s<0?'Thigh.R':'Thigh.L',k=>pantPanels(k,s),'Laced riding chaps');
  }
}
