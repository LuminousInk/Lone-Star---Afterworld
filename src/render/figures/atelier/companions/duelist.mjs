import {T,PI,TAU,both,sin,cos,abs,pointAt,lerp,leather,hide,bronze,metal,chrome,skin,jet,tar,iron,steel,
  edge,coffee,oxblood} from '../forge.mjs';
import {neck,dress,fabric,stitchLine,dart} from '../tailoring.mjs';
import {glove} from '../gauntlets.mjs';
import {armPiece} from './arms.mjs';
import {trailBoots} from './boots.mjs';
import {utility} from './belts.mjs';
import {filterHead,gasTank,complexion} from './filter.mjs';

const suedeC=0x302526,oil=0x211f21,verdigris=0x756349,gilt=0xb49360;
function harness(k){
  const cut=a=>132.4+5.36*abs(sin(2*a))*Math.max(0,cos(a))**2;
  neck(k,complexion);
  fabric(k,complexion,skin,cut,152,-.14,-PI,PI,null,(c,u,t)=>{
    const a=(u-.5)*TAU;
    const q=Math.max(0,sin(15*a+17*t-5*cos(6*a-7*t)));
    return c.clone().multiplyScalar(1-.19*q*q);
  });
  fabric(k,suedeC,leather,94,a=>cut(a)+.43,.2,-PI,PI,(y,a,t)=>.16*cos(9*a+.81*y)*sin(PI*t));
  stitchLine(k,jet,hide,.4,-PI,PI,cut,.37,92);
  for(let i=0;i<5;i++){
    const y=98+i*4.49;
    const bottom=a=>y+1.49*abs(sin(2*a))+2.31*sin(a)**2;
    const top=a=>bottom(a)+4.29;
    fabric(k,i%2?0x6b6051:verdigris,metal,bottom,top,.91);
    stitchLine(k,jet,hide,.96,-PI,PI,top,.24,66);
    for(const s of both)for(const a of [.47,1.29,2.42])k.stud(gilt,metal,dress(a*s,top(a)-1.01,1.18),.191,.18,[0,a*s,0]);
  }
  for(const s of both){
    for(const a of [.14,.93,1.49,2.14,2.82]){
      dart(k,coffee,leather,1.27,s*a,99.13,a<.5?131:128.43,a<.5?.71:.52);
      dart(k,verdigris,hide,1.67,s*(a+.024),99.89,125.01,.144);
    }
    const shoulder=[dress(s*.67,120,1.13),dress(s*.69,129,1.24),dress(s*.72,134,1.07),dress(s*.76,139,1.1),dress(s*.86,144.81,.64),
      [s*11.51,148.32,.61],[s*12.46,145.25,-7.59],dress(s*2.45,130,1.15),dress(s*2.58,112,1.1)];
    k.sweep(oil,hide,shoulder,1.53,.21,42,9,.14,[0,.04,1]);
    k.buckle(shoulder[3],3.68,4.83,[-.72,s*.38,-.21*s],steel);
    k.stitch(shoulder.map(q=>pointAt(q,s,0,.46)),verdigris,.074,.89);
    for(const i of [1,2])k.stud(edge,chrome,pointAt(shoulder[i],0,0,.54),.29);
    k.seam(0x574243,leather,[dress(s*.04,128,1.26),dress(s*.31,124.72,.81),dress(s*.68,124.24,.77),dress(s*1.1,125.32,.84),dress(s*1.42,130.43,.62)],.42,28);
    k.seam(iron,metal,[dress(s*.08,129,.82),dress(.36*s,131.23,.63),dress(.68*s,132.41,.78),dress(s,133.63,.56)],.16,29);
  }
  for(let i=0;i<10;i++){
    const y=102.37+i*2.71;
    k.edge(oil,leather,dress(-.17,y,1.68),dress(.17,y+1.71,1.68),.31,.49);
    k.edge(0x513124,leather,dress(.17,y,1.72),dress(-.17,y+1.71,1.72),.31,.48);
    for(const s of both)k.ring(steel,metal,dress(s*.153,y,1.79),.41,.108);
  }
  for(let i=0;i<4;i++){
    const b=k.belt(i===0?iron:oil,i?hide:metal,147.41+i*2.06,6.45-i*.14,6.58-i*.1,2.16,.04,.21,0,verdigris);
    k.buckle(b(.71,0,.33),2.61,1.94,[0,.71,.012],steel);
  }
  k.belt(oil,leather,119.39,14.87,10.94,3.21,-1.92,.27,.02,verdigris);
  k.buckle([1,120.24,12.17],4.34,3.89,[0,.17,-.18],steel);
}
function blade(k,s){
  // A sheathed pair of short blades. The pommels clear the air bottle.
  k.at([s*14.62,86.24,-10.4],[.33,.19*s,-s*.41],()=>{
    k.form(oil,hide,[[-34,.81,1.31],[-31,1.53,2.11],[-10,1.84,2.48],[1,2.11,2.83],[5,2.14,2.81]],.58);
    k.plate(verdigris,metal,[0,-31.69,0],3.29,3.62,4.13,.69);
    k.plate(gilt,metal,[0,5,0],4.55,1.67,6.14,.41);
    k.plate(steel,metal,[0,7,0],5.71,1.07,11.3,.41,[.063,0,0]);
    k.tube(0x4d201b,hide,[0,6.93,0],[0,22.11,0],1.52,1.36);
    for(let i=0;i<10;i++){
      const y=7.31+i*1.43;
      k.ring(i%2?coffee:oxblood,leather,[0,y,0],1.47,.31,1,[PI/2+.27,0,.16*s]);
    }
    k.tube(gilt,bronze,[0,21,0],[0,23.47,0],1.86,2.11);
    k.stud(iron,metal,[0,23.51,0],1.4,.53,[PI/2,0,0]);
  });
}
const ink=new T.Color(0x342b2d);
function tattoo(c,p,s,d){
  // Stippled sun and diamond band painted in cylindrical shoulder space.
  const x=(Math.atan2(s*p.x,p.z)-1.03)*6.13,y=p.y-d+4.31;
  const r=Math.hypot(x,y),a=Math.atan2(x,y);
  const star=3.76+1.91*Math.max(0,cos(9*a+.31*r))**2;
  const outline=r>2.41&&r<2.92||r>3.21&&r<star;
  const spark=Math.hypot(x-5.76,y-.61)<.61||Math.hypot(x+5.76,y+.61)<.61;
  const moon=Math.hypot(x+.11,y)<2.14&&Math.hypot(x-.93,y-.5)>1.69;
  const band=y<-5.43&&y>-7.89&&abs(sin(x*1.13))<.14+.71*(1-abs(y+6.66)/1.23);
  return c.clone().lerp(ink,outline||spark||moon||band?.91-.1*sin(x*31.84+12.47*y):.016);
}
function sleeve(k,s,a,b,fore){
  armPiece(k,a,b,d=>{
    if(!fore){
      const control=[[9.87,5.08,5.09],[13,5.63,5.73],[d-5,5.69,5.88],[d-2,6.18,6.32],[d+.41,6.16,6.27],[d+2.81,5.63,5.41],
        [d+4.41,4.11,4.34],[d+5.81,2.1,2.29],[d+6.02,.71,1]];
      const rows=k.fine?Array.from({length:61},(_,i)=>{
        const y=9.87+(d+6.02-9.87)*i/60;
        let j=1;while(j<control.length-1&&control[j][0]<y)j++;
        const l=control[j-1],h=control[j];
        return lerp(l,h,(y-l[0])/(h[0]-l[0]));
      }):control;
      k.form(complexion,skin,rows,1,null,96,true,(c,p)=>tattoo(c,p,s,d));
    }
    const end=fore?d:15.17,w=fore?3.61:5.08;
    k.form(0x30282a,hide,Array.from({length:14},(_,i)=>{
      const t=i/13,r=w+(fore?1.57:.73)*t+.29*sin(32*t);
      return [t*(end+1.42)-.56,r,r+.26];
    }),.97,(p,a,i)=>{p[1]+=i===0||i===13?0:sin(2*a+i)*.72;p[0]+=.14*sin(a-3*i)},30);
    k.oval(oil,hide,[0,fore?d:0,0],[5.46,5.88,5.44]);
    for(const y of fore?[2.51,6.28,10.33,18.34,d-3]:[5.11,14.48]){
      const r=w+(fore?1.62:1)*(y/end)+.71;
      const band=k.belt(oil,leather,y,r,r+.17,y>11?2.68:1.63,.87*s,.236,0,y>13?verdigris:null);
      if(y===2.51||y===18.34)k.buckle(band(.77*s,0,.13),2.97,2.46,[0,s*.77,.16],steel);
    }
  });
}
export function duelist(r){
  r.stance([13.79,10.91,.12],[18.03,-12.4,.31],1.16,.037,.11);
  trailBoots(r,'duelist');
  r.sculpt('Head',k=>k.at([0,164.28,1.06],[0,0,0],()=>filterHead(k)),'Crest and respirator');
  r.sculpt('Pelvis',k=>{utility(k,'duelist');for(const s of both)blade(k,s)},'Scabbards');
  r.sculpt('Spine',k=>{harness(k);gasTank(k)},'Pressure bottle and cuirass');
  for(const s of both){
    const a=[s*18.27,141.12,.22],b=[s*25.08,113.92,s*1.22],c=[s*30.12,89.01,8.22];
    r.arm(s,a,b,c,k=>sleeve(k,s,a,b,false),k=>sleeve(k,s,b,c,true),k=>glove(k,c,s,{c:oil,armor:tar,pose:.55}));
  }
  r.effects.push((t,w)=>{
    // Keep the breathing hose inside its socket while the wearer looks around.
    const head=r.bones.get('Head').o;
    head.rotation.y=.026+.053*sin(t)*(.81+.19*w);
  });
}
