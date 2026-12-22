import {T,PI,abs,cos,sin,both,v,pointAt,exp,color,rubber,metal,leather,hair,hide,suede,chrome,bronze,satin,black,
  jet,tar,chocolate,coffee,bone,ivory,leatherRed,steel,edge,iron,brass,bronzite} from './forge.mjs';
import {features,lock} from './visage.mjs';

// The high front edge starts behind a riveted leather comb. Bundles sweep
// along a curved cap all the way to the nape, with a darker band at the tip.
function hawk(k){
  const root=0x6b3826,tip=0x332420;
  const base=new T.CatmullRomCurve3([[0,4.51,9.88],[0,9.31,6.55],[0,10.92,.26],
    [0,9.56,-5.84],[0,3.85,-9.44],[0,-4.05,-8.4]].map(v));
  const upper=new T.CatmullRomCurve3([[0,26.37,14.11],[0,28.82,4.91],[0,27.77,-5.86],
    [0,22.01,-15.92],[0,12.55,-23.23],[0,-2.63,-23.71],[0,-9.55,-18.18]].map(v));
  const shape=(s,u,t)=>{
    const a=base.getPointAt(u),b=upper.getPointAt(u);
    const w=(1.11+2.7*t**.77)*(1-.48*u);
    const x=s*(w+.22*sin(u*101+.58*t)+.09*sin(459*u));
    const p=a.lerp(b,t);
    return [x,p.y+.33*sin(88*u+2*t)*t**6,p.z+1.81*sin(t*PI)*cos(PI*u)+.16*sin(u*145)*t**3];
  };
  for(const s of both){
    k.sheet(0xd2a26e,hair,k.fine?136:45,k.fine?23:11,(u,t)=>shape(s,u,t),
      (c,u,t)=>c.clone().lerp(new T.Color(root),Math.max(0,.58-t*2.84)).lerp(new T.Color(tip),
        T.MathUtils.smoothstep(t,.69+.07*sin(76*u),.94)).multiplyScalar(.88+.28*sin(u*142)+.23*cos(u*243)));
    for(let i=0;i<=27;i++){
      const u=i/27,len=.94+.06*k.rnd(),d=(t)=>pointAt(shape(s,u,t),s*.12,0,0);
      k.sweep(i%3?root:bone,hair,[d(.02),d(.31),d(.65),d(len)],[.13,.14,.097,.021],.84,13,6);
    }
  }
  k.sheet(tip,hair,8,71,(u,t)=>shape(2*u-1,t,1));
  for(const x of [0,1])k.sheet(x?root:0xe2c28f,hair,18,36,(u,t)=>{
    const p=shape(2*u-1,x,t);p[2]+=(x?-1:1)*(1.22+.2*sin(57*u))*sin(PI*u);return p;
  },(c,u,t)=>c.clone().lerp(new T.Color(tip),T.MathUtils.smoothstep(t,.68+.14*sin(31*u),.97)).multiplyScalar(.88+.26*cos(39*u)));
  for(const s of both){
    // Stitched crown edge follows the scalp from forehead to nape.
    const strip=Array.from({length:17},(_,i)=>shape(s*1.16,i/16,.02));
    k.seam(chocolate,leather,strip,.48,34);k.stitch(strip.map(p=>pointAt(p,.44*s,.22,.04)),edge,.072);
    for(let i=0;i<7;i++){
      const d=i*.64;
      const p=[[s*(1.29+d*.27),9.29,6.19],[s*(3.85+d*.45),8.69,8.33-d*.37],[s*(3.43+d*.83),5.06,10.52-d*.48],
        [s*(3.41+d*.92),2.93+.26*d,10.34-d*.64],[s*(2.65+d-.42*sin(i)),1.12+.35*d+.74*sin(i*.99),10.66-d*.68]];
      lock(k,p,i%2?0xe9c494:0xf4d3a1,1.12,.68,-.35*s,0xffe8c1);
    }
    for(let i=0;i<4;i++)lock(k,[[s*5.12,6.41,5.61],[s*(6.66+i*.29),3.31,6.43],
      [s*(6.8+i*.48),-1.01,6.69],[s*(7.41+i*.36),-4-i*1.72,5.69]],0xd5ae78,.69,.38,s*.34,ivory);
  }
  k.sheet(leatherRed,hide,12,18,(u,t)=>{
    const a=t*1.65;
    return [(u-.5)*(2.86+1.47*t),2.54+10.28*sin(a),10.2*cos(a)+.36-.38*(u-.5)**2];
  });
  for(let i=0;i<6;i++){
    const a=.18*i+.05;
    for(const j of both)k.stud(i%3===0?iron:brass,bronze,[j*.81,2.52+10.45*sin(a),10.48*cos(a)+.33],.211);
  }
  k.ring(edge,bronze,[0,2.69,10.77],.421,.106);
  k.plate(brass,bronze,[0,1.86,10.67],.63,1.03,.34,.14);
}
function mask(k){
  const copperMask=0x9e4524,trim=0x54271c;
  const point=(u,t,r=0)=>{
    const a=u*1.56,yy=-10.78+(8.36+.44*abs(u))*t;
    const bridge=exp(-((u/.254)**2));
    const y=yy+bridge*1.54*t*t+1.64*u*u;
    const x=sin(a)*(6.61+1.52*t+r);
    const z=3.59+(8.32-1.83*t*t+r)*cos(a)+bridge*(1.91-.92*t*t)+.7*sin(PI*u)**2;
    return [x,y,z];
  };
  k.sheet(copperMask,hide,k.fine?48:22,18,(u,t)=>point(2*u-1,t),(_,u,t)=>{
    const edge=1-.46*Math.pow(abs(2*t-1),8);
    return color(copperMask,edge*(.95+.063*sin(u*43+t*7)));
  });
  for(const j of [0,1])k.seam(trim,leather,Array.from({length:37},(_,i)=>point(i/18-1,j,.067)),.24,40);
  k.seam(tar,hide,Array.from({length:41},(_,i)=>point(i/20-1,.98,-.46)),.56,44);
  for(const i of both)k.seam(chocolate,leather,[point(i,.02),point(i,.48),point(i,1)],.38);
  for(const s of both){
    const a=s*.395;
    const xy=(t,delta=0,r=.16)=>point(a+s*delta,t,r);
    k.seam(coffee,leather,[xy(.04),xy(.36),xy(.79),xy(1)],.157);
    for(let i=0;i<4;i++){
      const t=.394+i*.143;
      for(const j of both)k.seam(bone,suede,[xy(t,j*.044),xy(t+.05,0,.34),xy(t+.107,-j*.044)],.092,6);
    }
    for(let i=0;i<6;i++)k.stud(chocolate,hide,point(s*.071,.234+i*.12,.018),.172);
    k.at([s*3.41,-7.19,11.24],[.069,s*.54,0],()=>{
      k.tube(iron,metal,[0,0,-.31],[0,0,.86],2.35,2.29,24);
      for(const r of [2.36,1.94,1.35])k.ring(r===1.94?bronzite:brass,bronze,[0,0,.83],r,.154);
      for(let i=0;i<6;i++){
        const a=PI*i/6;
        k.plate(steel,metal,[0,0,1.04],3.34,.21,.31,.038,[0,0,a]);
      }
      k.stud(coffee,satin,[0,0,1.31],.73);
    });
    k.seam(black,hide,[[s*6.14,-4.62,8.49],[s*8.02,-3.23,3.91],[s*8.27,-1.49,-1.08],[s*6.69,.53,-6.38]],.87);
    for(const j of [0,1]){
      const x=s*(7.81-j*.28);
      k.plate(leatherRed,hide,[x,-4.06,4.35+j*1.38],.81,4.14,1.71,.13,[.38,s*.57,.09]);
      k.stud(edge,chrome,[s*8.12,-3.99,4.57+j*1.28],.24,.42,[0,1.4*s,0]);
    }
    k.cable([[s*5.43,-8.67,7.93],[s*8.95,-9.46,8.79],[s*11.8,-6.56,6.62],
      [s*10.61,-1.41,.62],[s*9.36,-4.48,-5.24],[s*12.06,-12.57,-11.8]],1.43,tar,iron,.84);
    k.tube(iron,metal,[s*6.69,-7.44,7.19],[s*7.01,-10.29,8.8],1.86,1.81);
  }
  k.at([0,-10.81,11.59],[.41,0,0],()=>{
    k.tube(iron,metal,[0,0,-2.67],[0,0,3.14],2.83,2.97,24);
    for(let j=0;j<6;j++)k.ring(j===5?brass:jet,j===5?bronze:metal,[0,0,.77+j*.48],3.08,.227);
    for(let j=-3;j<=3;j++)k.plate(black,rubber,[0,j*.67,3.32],4.01-.29*abs(j),.24,.15,.04);
  });
}
export function rider(k){
  k.at([0,164.2,1.3],[0,0,0],()=>{
    features(k,'mohawk',0xd2a686);hawk(k);mask(k);
  });
}
