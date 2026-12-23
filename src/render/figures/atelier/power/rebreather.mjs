// A continuous intake, jaw casting, and breathing apparatus. The hoses
// terminate at the back of the helmet so it can turn inside a fixed collar.
import {both,sin,cos,PI,TAU,lerp,metal,rubber,bronze} from '../forge.mjs';
import {zinc,lead,dark,tyre,copper,ferrite,plate,worn,disk,nut} from './castings.mjs';
import {patina,scratch,flake,rimline,bare,brass} from './enamel.mjs';

function cartridge(k,p){
  const r=p.forge?4.64:p.scout?3.62:4.13;
  k.at([0,-9.76,17.42],[.121,0,0],()=>{
    disk(k,tyre,rubber,-3.26,r+1.38,4.03);
    disk(k,p.trim,plate,.27,r+1,1.91,12);
    disk(k,lead,worn,1.98,r+.57,.89,12);
    disk(k,tyre,rubber,2.49,r,.71);
    k.ring(p.forge?brass:zinc,worn,[0,0,2.94],r-.24,.43);
    k.ring(lead,metal,[0,0,3.16],r-.74,.19);
    // A spun steel face with separate slats and gasket. The foundry
    // cartridge is fitted horizontally so drips run off during a pour.
    k.at([0,0,3.28],[0,0,p.forge?PI*.5:0],()=>{
      for(let i=-3;i<=3;i++){
        const x=i*(r-.71)*.255,y=Math.sqrt((r-.7)**2-x*x);
        k.edge(p.scout?ferrite:zinc,bare,[x,-y,0],[x,y,0],r*.11,.59,.13);
      }
      if(!p.scout)for(const j of both)k.edge(lead,bare,[-r+.87,j*1.38,.26],[r-.87,j*1.38,.26],.29,.46,.086);
    });
    if(k.fine)for(let i=0;i<8;i++){
      const a=TAU*(i+.5)/8;
      nut(k,[(r+.42)*sin(a),(r+.42)*cos(a),2.88],.29);
    }
  });
}
function intake(k,p,s){
  const x=p.scout?14.9:p.forge?16.98:16.02;
  const arc=[[4.25,-9.67,16.86],[8.13,-11.16,16.14],[x-1.89,-12.03,13.08],
    [x,-10.59,7.15],[x-.21,-8.07,.45],[x-2.7,-6.51,-5.03],[x-5.63,-5.18,-8.73]]
    .map(([q,y,z])=>[s*q,y,z]);
  const r=p.forge?2.23:p.scout?1.74:2.06;
  k.cable(arc,r,tyre,p.forge?0x6d5640:p.scout?0x414446:0x64625a,p.forge?1.26:.93);
  const [a,b]=arc;
  k.tube(p.trim,metal,a,b,r*1.51,r*1.43);
  for(const j of [.26,.89])k.tube(j>.5?copper:zinc,worn,lerp(a,b,j-.07),lerp(a,b,j+.09),r*1.53);
  k.at([s*(x-3.04),-5.99,-5.98],[.26,s*1.88,0],()=>{
    disk(k,tyre,rubber,-3.26,3.93,3.31);
    disk(k,p.main,plate,-.16,3.83,1.56,12);
    disk(k,p.trim,worn,1.23,3.24,1.12);
    nut(k,[0,0,2.51],1.36);
  });
  if(!k.fine)return;
  const thin=[[6.47,-4.06,14.11],[8.72,-6.79,14.48],[x-2.63,-7.83,11.86],
    [x-.45,-6.34,7],[x-1.61,-4.77,3.13],[11.21,-3.48,1.31]]
    .map(([q,y,z])=>[s*q,y,z]);
  k.seam(tyre,rubber,thin,.64,29);
  k.tube(copper,bronze,thin[0],thin[1],.98,.81);
  k.tube(zinc,metal,lerp(thin[0],thin[1],.67),lerp(thin[0],thin[1],.83),1.04);
}
export function respirator(k,p){
  const main=p.scout?0x92907e:p.main;
  k.form(p.trim,plate,[[-14.26,3.37,3.81,10.12],[-12.83,6.22,5.93,11.94],[-8.1,8.21,4.83,11.91],
    [-3.34,9.59,4.61,9.34],[.69,10.71,3.87,7.38]],.73);
  const point=(u,v,d=0)=>{
    const a=(u-.5)*PI,c=cos(a),n=sin(a);
    const w=6.44+3.34*sin(2.02*v)+1.35*v;
    const h=-13.36+13.97*v+1.82*n*n+1.14*n*n*sin(PI*v)-v*v*2.12*c*c*(1-c**6);
    const z=4.86+5*v+(12.01-7.93*v+d)*c+2.46*c**15*(.67+v*.25);
    return [(w+d)*n,h,z];
  };
  k.sheet(main,plate,k.fine?42:18,k.fine?26:9,point,patina);
  k.sheet(dark,metal,32,2,(u,t)=>lerp(point(u,0),[0,-13.09,3],t));
  scratch(k,point,18);
  flake(k,point,[[.428,.551,.026,.049],[.647,.438,.021,.081],[.78,.557,.027,.033]]);
  rimline(k,u=>point(u,.944,.036),21,lead,.32);
  for(const s of both){
    const ridge=[[s*1.44,-6.56,18.86],[s*1.13,-3.91,18.03],[s*1.06,.02,16.65],[s*.72,3.43,15.08]];
    k.seam(p.trim,worn,ridge,.37);
    k.at([s*8.91,-4.16,10.41],[-.154,s*.78,s*.19],()=>{
      k.plate(p.trim,plate,[0,0,-.09],7.91,9.83,4.76,1.63);
      if(p.forge){
        disk(k,tyre,rubber,1.24,4.04,1.68);
        disk(k,p.main,plate,2.41,3.71,1.74);
        disk(k,dark,metal,3.93,2.84,.72);
        k.ring(copper,bronze,[0,0,4.45],3.26,.28);
        for(let i=-2;i<=2;i++)k.plate(lead,worn,[0,i*.95,4.76],4.79-.38*i*i,.41,.42);
      }else{
        k.plate(p.main,plate,[0,0,2.03],7.74,8.43,1.67,1.08);
        k.plate(dark,metal,[0,.13,2.84],5.73,5.92,.57,.32);
        for(let i=-2;i<=2;i++)k.plate(lead,worn,[0,1.14*i,3.07],5.28,.51,.84,.09,[-.26,0,0]);
        nut(k,[s*2.44,-3.39,2.93],.51);
      }
    });
    k.at([s*5.89,-4.19,13.83],[0,s*.45,0],()=>{
      disk(k,dark,metal,-.88,1.66,1.79);
      nut(k,[0,0,.98],1.13,[0,0,0],zinc);
    });
    intake(k,p,s);
  }
  k.edge(main,plate,[0,-8.42,18.96],[0,4.25,14.9],1.81,1.56,.47);
  cartridge(k,p);
}
