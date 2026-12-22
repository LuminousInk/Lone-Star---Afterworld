// Fitted garments follow the same cross-sections as the waist and collar.
// All trims ride the moving surface, including curved panels on the sides.
import {T,PI,TAU,sin,cos,both,v,exp,abs,pointAt,metal,bronze,chrome,leather,hide,ebony,steel,skin,satin,iron,edge,
  brass,bronzite,coffee,sand,oxblood,jet,tar,chocolate} from './forge.mjs';
const sections=[
  [83,15.16,10.77,-.8],[87,16.58,11.59,-.92],[92,17.94,12.18,-.8],
  [96,17.58,11.93,-.7],[100,16,10.88,-.39],[104,14.29,10.04,.15],[108,13.36,9.45,.4],
  [111,12.47,9.04,.51],[116,12.28,8.98,.41],[120,13.24,9.41,.1],[124,14.35,9.84,-.34],
  [128,15.01,10.08,-.19],[131.7,15.72,10.46,-.42],[135,16.14,10.74,-.63],
  [138,16.91,10.11,-.89],[141,17.95,9.37,-1],[143.8,18.48,8.54,-1.16],
  [146,16.52,7.77,-1.11],[148,11.06,6.38,-.87],[150,6.02,5.3,-.06],[154,5.25,5.08,.05],[158,5.19,4.74,.12]
];
function cross(y){
  let j=0;while(j<sections.length-2&&sections[j+1][0]<y)j++;
  const a=sections[j],b=sections[j+1],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
  return a.map((c,i)=>c+(b[i]-c)*t);
}
// Garment sections traced around a supported upper torso. The front,
// side and back have independent profiles so a fitted seam can turn under
// each cup without broadening the whole rib cage.
const curve=(v,t)=>{
  const u=Math.max(0,Math.min(v.length-1.00001,t)),i=Math.floor(u),f=u-i;
  const a=v[Math.max(0,i-1)],b=v[i],c=v[i+1],d=v[Math.min(v.length-1,i+2)];
  return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
};
const fitX=[0,.84,2.29,4.27,6.54,8.78,10.66,12.16,13.31,14.03,14.46,14.67,14.76,14.82,14.89];
const fitZ=[12.41,14.61,16.61,17.86,18.46,18.18,17.38,16.11,14.25,12.48,10.53,8.34,5.93,3.04,.05];
const rise=[0,.008,.094,.535,.82,.958,1,.983,.903,.751,.552,.362,.192,.066,0];
export function dress(a,y,r=0,slim=1){
  const [,w,d,z]=cross(y);
  const sa=sin(a),ca=cos(a),front=Math.max(0,ca),i=Math.acos(Math.max(0,Math.min(1,ca)))*28/PI;
  const rib=exp(-(((y-130)/10.16)**2));
  // Bias the hanging edge towards the centre of each half. On the
  // flanks the contour returns to the armhole sooner. A slight left/right
  // offset avoids reflecting the full contour across the centre seam.
  const delta=.38*sa*front+1.69*T.MathUtils.smoothstep(i,6.4,11.3)+.84*exp(-((i/2.61)**2));
  const t=(y-117-delta)*.5*(1+delta*.043);
  const weight=t<=0||t>=14?0:curve(rise,t)*T.MathUtils.smoothstep(ca,0,.18);
  const x0=(w-1.33*rib)*sa;
  const z0=z+ca*d;
  const x=x0+(Math.sign(sa)*curve(fitX,i)-x0)*weight-.98*sa*sin(PI*weight)*front;
  const tz=z0+(curve(fitZ,i)-z0)*weight;
  const hip=2.02*exp(-(((y-91.24)/6.87)**2))*Math.max(0,-ca);
  return [(x+r*sa)*slim,y,tz+r*ca-hip];
}
const slope=(value,t)=>typeof value==='function'?value(t):value;
export function fabric(k,c,f,bottom,top,r=0,from=-PI,to=PI,fold=null,shade=null){
  const q=Math.min(1,(to-from)/TAU);
  const n=Math.max(10,Math.round((k.fine?112:42)*q)),m=k.fine?38:18;
  k.sheet(c,f,n,m,(u,t)=>{
    const a=from+(to-from)*u,b=slope(bottom,a),y=b+(slope(top,a)-b)*t;
    const height=slope(r,y)+(fold?fold(y,a,t):0);
    return dress(a,y,height);
  },shade,q===1);
}
export function stitchLine(k,c,f,r,a0,a1,y,thick=.2,n=26){
  const points=Array.from({length:n+1},(_,i)=>{
    const a=a0+(a1-a0)*i/n,h=slope(y,a);return dress(a,h,slope(r,h));
  });
  k.curve(c,f,points,thick,n*2,5);return points;
}
export function dart(k,c,f,r,a,y0,y1,w=.21,detail=false){
  const path=Array.from({length:21},(_,i)=>{
    const h=y0+(y1-y0)*i*.05;
    return dress(slope(a,h),h,slope(r,h));
  });
  k.seam(c,f,path,w,32);
  if(detail)k.stitch(path.map(p=>pointAt(p,.23,0,.06)),sand,.062,.71);
}
export function collar(k,base,c=coffee,metalC=brass){
  k.form(c,hide,[[base-1,5.71,5.74],[base,6.13,6.09],[base+3,5.91,5.74],[base+3.4,5.5,5.46]],1,null,32,false);
  for(let j=0;j<9;j++){
    const a=j*.327-1.308;
    k.stud(metalC,bronze,[5.96*sin(a),base+1.25,5.92*cos(a)],.3,.34,[0,a,0]);
  }
  k.ring(metalC,bronze,[0,base-.34,6.14],1.19,.28);
}
export function neck(k,c){
  k.form(c,skin,[[139,8.32,6.26,-1],[146,6.52,6.96,-1],[150,5.41,5.39,0],[155,5.22,5.11,.33],[160,5.64,5.7,.62]],1,null,36);
}
export function bodice(k,c,trim,skinTone,variant){
  const scout=variant==='scout',punk=variant==='mohawk';
  const low=a=>scout?104.8+2.4*abs(sin(a))-.72*cos(4*a):99.1+1.72*cos(2*a);
  const top=a=>132.3-2.26*exp(-((a/.14)**2))+4.49*abs(sin(2.71*a))*Math.max(0,cos(a))**2+.59*sin(a);
  // The waist is fitted to the underlayer. Only the neckline and narrow
  // region above the hip harness are visible between garments.
  fabric(k,skinTone,skin,94,low,-.19);
  fabric(k,skinTone,skin,a=>top(a)-.61,151,-.26);
  neck(k,skinTone);
  const fold=(y,a,t)=>.14*cos(a*6-y)*sin(PI*t)**3+.089*sin(8*a-y*.84)*sin(PI*t);
  fabric(k,c,scout?hide:ebony,low,top,.59,-PI,PI,fold,(col,u,t)=>{
    const a=(u-.5)*TAU;
    return col.clone().multiplyScalar((.89+.16*cos(a*6))*(.9+.12*sin(PI*t))*(.95+.06*cos(a*58+sin(39*t))));
  });
  for(const edge of [low,top]){
    stitchLine(k,trim,hide,.694,-PI,PI,edge,.33,67);
    stitchLine(k,scout?bronzite:steel,bronze,.883,-PI,PI,a=>edge(a)+(edge===low?.55:-.55),.112,68);
  }
  for(let i=-7;i<=7;i++){
    const a=i*.412;
    const line=y=>a+Math.sign(i)*(.028-.118*exp(-(((y-127)/5.71)**2)))*(abs(i)===2?1:abs(i)===1?-.46:0);
    dart(k,trim,leather,.772,line,low(a),top(a),.153,i!==0&&abs(i)<4);
  }
  // A crescent seam transfers the weight into the stays below. Darting
  // along the lower edge keeps the front curved even under satin lighting.
  for(const j of both){
    const points=Array.from({length:39},(_,i)=>{
      const t=i/38,a=j*(.051+t*.938),y=129.23+2.24*t-7.12*Math.sin(Math.PI*t)**.56;
      return dress(a,y,.939);
    });
    k.seam(trim,hide,points,.205,44);
    k.stitch(points.map(p=>pointAt(p,0,-.33,-.14)),scout?sand:bronzite,.071,.65);
  }
  if(scout){
    // Rigid busk, punched eyelets and individually closed hooks.
    for(let i=0;i<8;i++){
      const y=106.36+i*3.29;
      for(const j of both){
        const p=dress(j*.066,y,1.04);
        k.ring(edge,chrome,p,.368,.122,1.13,undefined,12);
        if(j<0)k.seam(steel,chrome,[p,dress(-.025,y+.18,1.34),dress(.08,y+.18,1.27),dress(.087,y-.12,1.28)],.119,7);
      }
    }
    for(const j of both)for(let i=0;i<5;i++){
      const y=109.61+i*4.86;
      k.seam(0xb16e53,leather,[dress(j*.18,y+.05,.914),dress(j*.12,y+1.27,.914),dress(j*.24,y+2.42,.914),
        dress(j*.297,y+1.4,.914),dress(j*.21,y+.85,.914)],.099,18);
    }
    fabric(k,coffee,hide,118.37,121.67,1.24);
    for(const y of [118.59,121.44])stitchLine(k,sand,leather,1.45,-PI,PI,y,.118,45);
    k.buckle(pointAt(dress(0,119.93,1.63),0,0,.33),5.33,3.82);
    for(let j=-4;j<=4;j++)if(j)k.stud(brass,bronze,dress(j*.277,119.98,1.66),.26);
  }
  for(const j of both){
    const strap=[dress(j*.68,134.54,1.04),dress(j*.71,139.71,1.13),dress(j*.72,144.19,1.18),[j*12.55,146.33,6.11],[j*13.19,148.54,-.39],[j*12.29,145,-7.63],dress(j*2.59,137,1.34),dress(j*2.62,131,1.34)];
    const path=new T.CatmullRomCurve3(strap.map(v));
    k.sheet(trim,hide,5,18,(u,t)=>{
      const c=path.getPointAt(t);
      return [c.x+(u-.5)*3.56,c.y+.14*sin(u*PI),c.z+.14*sin(u*PI)];
    });
    for(const m of both)k.seam(scout?sand:edge,leather,strap.map(p=>pointAt(p,m*1.67,0,.13)),.123,23);
    k.buckle(pointAt(strap[1],0,0,.36),3.91,4.43,[.85,j*.65,-j*.23],edge);
  }
  if(punk)for(const j of both)for(let i=0;i<4;i++){
    const y=111+i*3.42;
    k.stud(steel,chrome,dress(j*.22,y,1.14),.31);
    k.seam(oxblood,hide,[dress(j*.22,y,1.08),dress(0,y+.98,1.31),dress(-j*.22,y+3.28,1.24)],.16,8);
  }
}

export function hipRig(k,variant){
  const scout=variant==='scout',goth=variant==='halo';
  const tone=goth?tar:scout?coffee:jet,w=goth?20.65:18.74;
  const carry=k.belt(tone,hide,95,w,14.39,5.35,scout?2.54:-2.1,.46,-1,scout?sand:iron);
  const y=carry(.04)[1];
  k.plate(goth?bronzite:steel,satin,[0,y,14.07],8.67,5.66,1.2,.42,[0,0,scout?.139:-.119]);
  k.plate(tone,hide,[0,y,14.91],7.48,4.58,.65,.25,[0,0,scout?.14:-.12]);
  k.buckle([0,y,15.22],7.48,4.67,[0,0,scout?.14:-.12],brass);
  for(let i=-15;i<=15;i++){
    if(abs(i)<2)continue;
    const a=i*.193,p=carry(a,.03,.19);
    if(i%4===0)k.plate(iron,metal,p,1.18,5.78,1,.34,[0,a,0]);
    else k.ring(i%2?edge:brass,bronze,p,.466,.136,1,[0,a,0],12);
  }
  for(const j of both){
    const r=carry(j*1.44,0,1.79);
    k.at(r,[.02,j*1.42,scout?.15:-.16],()=>{
      k.plate(tone,leather,[0,-1.64,0],8.93,9.36,4.83,1.4);
      k.plate(scout?chocolate:iron,leather,[0,.74,2.33],9.45,5.38,1.31,.61);
      k.plate(tar,hide,[0,-1.02,3.19],2.21,5.76,.72,.39);
      k.stud(brass,bronze,[0,-1.68,3.68],.62);
      k.buckle([0,-.13,3.78],2.36,2.23,undefined,brass);
    });
    if(scout){
      const p=carry(.88*j,0,.67);
      k.at(p,[0,j*.84,-.11],()=>{
        k.ring(edge,metal,[0,0,.56],2.76,.26);
        k.stud(bronzite,bronze,[0,0,.56],2.6,1.26);
        for(let i=0;i<9;i++)k.stud(edge,satin,[2.1*cos(i*TAU/9),2.1*sin(i*TAU/9),1.23],.26);
      });
    }
  }
  if(scout)k.chain([carry(.49,-1,.4),[13.35,86.94,12.51],[19.4,88.3,9.34],carry(1.48,0,1)],.57,brass,1.09);
}
