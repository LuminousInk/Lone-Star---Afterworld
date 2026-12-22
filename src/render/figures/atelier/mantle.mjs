// Cold steel armour accompanies two differently weighted cloth panels.
// The brass welt and parchment are on the garment, so the hand and
// forearm can swing without taking the inscription with them.
import {PI,TAU,sin,cos,both,pointAt,metal,bronze,satin,paint,cloth,hide,leather,enamel,jet,iron,brass,bronzite,
  gold,red,oxblood,coffee,bone} from './forge.mjs';
import {fins,skull,cobalt} from './armory.mjs';
import {trefoil} from './aureole.mjs';
const mantle=0x721120,garnet=0x9c1d22,deep=0x3c0d15;

export function cape(k,torn=false){
  const sail=(u,t)=>{
    const a=(u-.5)*2.61,heave=t*(.64+1.47*sin(PI*t));
    const r=(19.98+9.83*sin(t*PI)+19.38*t+7.67*t*t);
    const ripple=(sin(19*u-3*t)*4.51+sin(42*u+3.79*t)*(2.14+1.71*t)+sin(79*u)*1.37)*(.32+.68*t);
    const tatter=(t>.89?(t-.89)*8.9:0)*(2.1*sin(34*u)+1.7*cos(53*u)+1.74*sin(126*u));
    const x=(r+ripple)*sin(a)+heave*6.74+9.21*t;
    const y=148.12-3.39*cos(a)-t*(131-9.21*sin(a)*sin(a))+4.79*sin(8*u+t*PI)*t+tatter;
    const z=-9.62-(17.17+12.73*t+ripple)*cos(a)-21.91*t*t-11.54*t;
    return [x,y,z];
  };
  k.sheet(torn?0x83231a:mantle,cloth,k.fine?92:31,k.fine?53:19,sail,
    (col,u,t)=>col.clone().multiplyScalar(1+.26*sin(42*u+3.79*t)+.12*cos(87*u)-.26*t*t+.11*sin(19*u-3*t)));
  for(const u of [.004,.996,.031,.969]){
    const points=Array.from({length:28},(_,i)=>sail(u,i/27));
    k.seam(u<.01||u>.99?deep:brass,u<.01||u>.99?hide:bronze,points,u<.01||u>.99?.53:.236,45);
    if(u===.031||u===.969)k.stitch(points,bone,.09,1.29);
  }
  for(const t of [.956,.975,.998]){
    const points=Array.from({length:83},(_,i)=>sail(i/82,t));
    k.seam(t>.98?deep:bronzite,leather,points,t>.98?.47:.241,95);
  }
  // Double-edged stitched inset, stitched through the central fold.
  for(const s of both){
    const motif=(z,d)=>sail(.5+s*d,z);
    k.seam(gold,bronze,[motif(.24,0),motif(.38,.078),motif(.44,.11),motif(.56,.062),motif(.76,0)],.42,49);
    k.seam(brass,bronze,[motif(.38,.078),motif(.34,.23),motif(.42,.17),motif(.44,.11)],.4,47);
    k.seam(brass,bronze,[motif(.49,.096),motif(.48,.206),motif(.53,.174),motif(.57,.06)],.41,34);
  }
}
function seal(k,p){
  k.at(p,[.039,0,-.07],()=>{
    k.tube(oxblood,paint,[0,0,0],[0,0,1.54],3.29,3.49,32);
    for(let i=0;i<13;i++){
      const a=i*TAU/13,b=2.97+k.rnd()*.32;
      k.stud(garnet,hide,[b*sin(a),b*cos(a),.86+k.rnd()*.29],.76+k.rnd()*.39,.86);
    }
    k.ring(red,enamel,[0,0,1.46],2.88,.46);
    k.stud(garnet,hide,[0,0,1.52],2.72,.27);trefoil(k,0,0,1.83,1.98,brass);
  });
}
export function scroll(k){
  const point=(u,t)=>{
    const w=7.96-.92*t+.45*sin(t*8.46);
    return [-22.91-3.63*t+1.46*sin(t*6.11)+(u-.5)*w,
      152.13-43.16*t+.43*cos(PI*u)+(.53*t)*sin(t*7.31)*cos(6*u)+Math.max(0,t-.946)*16*sin(28.12*u),
      14.3+2.51*sin(PI*t)-2.48*cos(7.09*t)+.81*cos(PI*(u+.6*t))+.41*sin(t*26.31)];
  };
  k.sheet(0xd6b588,cloth,17,52,point,(c,u,t)=>c.clone().multiplyScalar(.828+.155*sin(t*PI)+.072*sin(78*t+7*u)+.041*cos(193*t)));
  for(const u of [.06,.94])k.seam(coffee,leather,Array.from({length:27},(_,i)=>pointAt(point(u,i/26),0,0,.09)),.112,51);
  for(const t of [.178,.206,.342,.792,.925]){
    k.seam(t===.206?red:bronzite,hide,Array.from({length:12},(_,i)=>pointAt(point(.13+i*.064,t),0,0,.12)),.148);
  }
  // Handset strokes broken into groups with individual ascenders.
  for(let i=0;i<14;i++){
    const t=.38+.0276*i;
    for(let j=0;j<9;j++){
      const u=.147+.078*j;
      if(k.rnd()<.19)continue;
      const a=pointAt(point(u,t+.003),0,0,.089),b=pointAt(point(u+.087,t),0,0,.092);
      k.tube(coffee,hide,a,b,.101,.072,5);
      if(k.fine&&k.rnd()<.67)k.tube(coffee,hide,b,pointAt(b,-.146,.21+k.rnd()*.33,0),.083,.031,4);
    }
  }
  const mid=point(.5,.272);
  k.at(pointAt(mid,0,0,.36),[-.41,0,-.07],()=>trefoil(k,0,0,.19,2.23,coffee));
  k.at(pointAt(point(.5,.862),0,0,.21),[0,0,-.27],()=>skull(k,[0,0,.11],[0,0,.18],.51,bronzite));
  seal(k,pointAt(point(.5,.072),0,.07,1.96));
}
export function pauldrons(k,s,a){
  k.at(pointAt(a,s*2.29,1.06,.47),[-.1,s*.14,-s*.27],()=>{
    k.oval(oxblood,hide,[0,-1.74,.01],[12.61,13.54,12.67]);
    k.form(cobalt,satin,[[-7.13,14.41,13.62],[-5.96,14.83,14.41],[-2.12,14.96,14.54],[2.11,13.94,13.93],[6.16,12.44,12.93],[9.37,9.68,9.5],
      [11.39,5.37,6.03],[11.97,3.14,3.34]],.89,
      (p,t,i)=>{p[1]-=s*2.16*sin(t)*(1-i/8)+1.9*cos(t)*cos(t)*Math.max(0,1-.27*i);p[0]+=s*1.41},43);
    for(const layer of [-7.18,-4.15,4.43]){
      const upper=layer>0;
      const rim=(u,t)=>{
        const a=TAU*u,b=upper?13.97:15.23;
        return [s*1.22+(b+.26*sin(PI*t))*sin(a),layer+2.38*t-s*1.98*sin(a)-(upper?0:1.66*cos(a)**2),
          (b-.14+.28*sin(PI*t))*cos(a)];
      };
      k.sheet(upper?bronzeColor:layer<-6?brass:garnet,upper?metal:bronze,52,4,rim,null,true);
      k.seam(upper?iron:layer<-6?gold:bronzite,bronze,Array.from({length:48},(_,i)=>rim(i/47,0)),.46,62);
      for(let i=0;i<18;i++)k.stud(layer<-6?gold:jet,metal,rim(i/18,.56),.46,.36,[0,i*TAU/18,0]);
    }
    k.at([s*13.84,1.32,.27],[0,s*1.27,.17],()=>{
      k.stud(iron,metal,[0,0,0],7.44,2.03);
      k.ring(brass,bronze,[0,0,1.18],6.48,.62);
      k.ring(bronzite,bronze,[0,0,1.83],5.76,.19);
      k.stud(oxblood,enamel,[0,0,1.53],5.68,.64);
      trefoil(k,0,0,2.21,4.63);
    });
    if(s>0){
      k.at([.46,.13,14.69],[0,.13,.04],()=>{
        k.ring(gold,bronze,[0,0,.01],4.18,.41);
        skull(k,[0,0,.43],[.01,.09,0],1.12,brass);
        for(let i=0;i<9;i++){
          const a=-1.39+.345*i;
          fins(k,[3.47*sin(a-.22),4.54*cos(a-.22),0],[3.47*sin(a+.22),4.54*cos(a+.22),0],
            [(i%2?6.73:8.43)*sin(a),(i%2?6.83:8.4)*cos(a),-1.66],.42,brass);
        }
      });
    }
  });
}
const bronzeColor=0x73401d;
