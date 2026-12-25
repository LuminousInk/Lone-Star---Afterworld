import {T,prop,surface,transform,stack,value,sides,PI,TAU,sin,cos,pow,sqrt,abs,dim,mix,smooth,clamp,random,
  blackIron,steel,rust,brass,chrome,ivory,metal,copper,paint,enamel,worn,bright,rubber,
  cloth,glass,leather,glow,lampAt,plume} from './soundstage.mjs';

export const evening={
  sun:[.411,.154,-1],power:[6.07,2.135,.705],horizon:[.775,.349,.108],
  sky:[.017,.057,.105],air:[.681,.319,.117],fill:[.235,.337,.48],bounce:[.19,.114,.079],
  back:[0,0,0],weather:.69,seed:9012,sunSize:.044,fog:.008,stars:.27,dust:.84
};
export const morning={
  sun:[-.427,.092,-1],power:[6.19,2.538,.762],horizon:[.681,.238,.107],
  sky:[.025,.062,.138],air:[.465,.228,.137],fill:[.225,.32,.439],bounce:[.178,.12,.088],
  back:[0,0,0],weather:.655,seed:2741,sunSize:.032,fog:.0073,stars:.257,dust:.61
};
export const night={
  sun:[.462,.427,-1],power:[.364,.645,1.185],horizon:[.115,.139,.182],
  sky:[.004,.007,.029],air:[.039,.089,.13],fill:[.069,.118,.218],bounce:[.052,.034,.032],
  back:[0,0,0],weather:.521,seed:398,sunSize:.024,fog:.0144,stars:1.8,dust:.65
};
const iron=0x443933,wood=0x6d583d,vine=0x534530,ash=0x342b24;
function lump(random,land=false){
  const geometry=new T.IcosahedronGeometry(1,land?5:1),a=geometry.attributes.position;
  const phase=random()*TAU;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
    const noise=.72+.091*sin(5.17*x-3*z+phase)-.13*cos(2.48*z+3.1*y+phase)+.065*sin(15*y+x+z);
    let width=noise;
    if(land)width*=1.37-.49*y+.047*sin(13*x+5*z)+.046*cos(27*z)+.034*sin(32*y+2.1*x);
    a.setXYZ(i,x*width,land?Math.min(y*.83,.514+.027*cos(9*x+z)+.011*sin(26*z-x)+.0046*cos(32*x)):y*.803*noise,z*width);
  }
  geometry.computeVertexNormals();
  const c=land?0x825640:random()<.51?0x614437:0x917257;
  return prop(m=>m.like(surface.rock,()=>m.put(geometry,c,cloth)));
}
function bush(random){
  return prop(m=>{
    const color=[0x927748,0x706c3d,0xb7935b,0x665e40][Math.floor(random()*4)];
    for(let i=0;i<18;i++){
      const t=random()*TAU,d=.12+.64*random(),x=sin(t)*d,z=cos(t)*d;
      const y=.11+.53*(1-d)+.16*random();
      m.tube(0x513e2d,cloth,[0,-.08,0],[x,y,z],.016,.009,4);
      for(let j=0;j<4;j++){
        const a=t+2*j;
        const shaft=[x*.69,y*.7,z*.69];
        m.tube(dim(color,.5+.774*random()),cloth,shaft,
          [x+.168*sin(a),y+.064+.251*random(),z+.171*cos(a)],.021,.006,3);
      }
    }
  },false);
}
function agave(random){
  return prop(m=>{
    for(let i=0;i<29;i++){
      const t=i*2.4,R=.05+.022*i,h=.94-.018*i+.14*random(),r=.02+random()*.03;
      const sx=sin(t),sz=cos(t);
      const start=[.02*sx,-.05,.02*sz],mid=[.64*sx*R,h*.576,.64*sz*R];
      m.tube(i%3?0x656335:0x838054,cloth,start,mid,.045,r,4);
      m.tube(i%3?0xa19754:0x786f44,cloth,mid,[sx*R,h,sz*R],r,.001,4);
    }
    m.tube(0x7b652c,cloth,[0,0,0],[.01,1.47,-.01],.022,.006,5);
    for(let i=0;i<8;i++){
      m.tube(0xad813a,cloth,[0,1.12+i*.04,0],[.047*sin(1.4*i),1.21+i*.04,.076*cos(i*1.41)],.026,0,5);
    }
  },false);
}
export function snag(seed=229,deep=4){
  const roll=random(seed);
  return prop(m=>m.like(surface.wood,()=>{
    function limb(base,rad,height,a,q,depth){
      const az=a+roll()*.4-.2;
      const direction=[sin(q)*sin(az),cos(q),cos(az)*sin(q)];
      const middle=base.map((p,i)=>p+direction[i]*height*.43+(roll()-.5)*.1*height);
      const tip=base.map((p,i)=>p+direction[i]*height);
      m.tube(dim(wood,.44+roll()*.28),cloth,base,middle,rad,rad*.81,depth<deep?6:10);
      m.tube(dim(wood,.48+roll()*.28),cloth,middle,tip,rad*.81,rad*.52,depth<deep?6:10);
      if(!depth)return;
      const n=3-(depth<3&&roll()<.67?1:0);
      for(let i=0;i<n;i++){
        const y=i===0?tip:middle;
        const k=i===0?roll()*.571:q*.14+.38+roll()*.98;
        limb(y,rad*(i===0?.58:.4),height*(.41+.435*roll()),a+TAU*i/n+roll(),k,depth-1);
      }
    }
    limb([0,-.143,0],.189,1.95,4.2,.121,deep);
  }),false);
}
export function desert(s,{seed=5481,range=80,center=0,width=4.65,amount=1,trees=14,grass=true,plateau=1,custom=()=>0,exclude=()=>false}={}){
  const roll=random(seed);
  const rise=(x,z)=>{
    let u=abs(x);
    const margin=smooth((u-width+.25)/5.4);
    const grit=(sin(x*.384+.17*z)*.086+.097*sin(.174*x-.248*z)+.06*cos(.831*x-.612*z));
    const hills=1.7+1.2*cos(x*.129+.007*z)+.89*cos(z*.079-.045*x);
    return -.116+margin*(grit+.29+smooth((u-8)/26)*hills+custom(x,z)+smooth((u-44)/45)*(4.3+1.6*cos(z*.1)+1.26*sin(.12*x+.16*z)));
  };
  const ground=prop(m=>m.like(surface.earth,()=>{
    m.box(0x926749,cloth,[0,-2.49,center],[1000,3.46,850]);
    m.grid(0x977357,cloth,166,232,(u,v,x,y)=>{
      const X=111*(u-.5)+.173*sin(78*u+54*v)+115*pow(2*u-1,11),Z=center+((v-.5)+pow(2*v-1,11)*.6)*range*2;
      return [X,rise(X,Z),Z];
    },(c,p)=>dim(c,.811+.159*roll()+.143*cos(p.x*.64+.32*p.z)));
  }));
  s.at(ground);
  if(plateau){
    const ridges=Array.from({length:5},()=>lump(roll,true));
    for(let i=0;i<107;i++){
      const a=i*2.414;
      const dist=172+176*roll(),sz=18+45*roll(),height=(10+58*roll())*plateau;
      s.add(ridges[i%5],[dist*sin(a),-6,center+dist*cos(a)],[0,5*roll(),-.075+.147*roll()],[sz,height,sz*.72]);
    }
  }
  const stones=Array.from({length:7},()=>lump(roll));
  const plants=grass?[bush(roll),bush(roll),agave(roll),bush(roll)]:[];
  const forest=trees>0?[snag(88),snag(9113),snag(534),snag(1506)]:[];
  function scatter(n,items,low,high,off,span){
    if(!items.length)return;
    for(let i=0;i<n;i++){
      const scale=mix(low,high,roll()**2);
      const x=(i%2?1:-1)*(width+off+pow(roll(),1.78)*span);
      const z=center+range*(2*roll()-1);
      if(exclude(x,z))continue;
      const y=rise(x,z);
      s.add(items[i%items.length],[x,y,z],[.051*roll(),TAU*roll(),roll()*.144-.07],
        [scale*(.61+roll()*.89),scale,scale]);
    }
  }
  scatter(1254*amount,stones,.031,.481,-.3,24);
  scatter(94*amount,stones,.21,1.838,5.2,31);
  scatter(432*amount,plants,.29,1.46,-.16,21);
  scatter(trees,forest,.46,1.66,1.69,27);
  return rise;
}

export function highway(s,{width=4.58,center=0,length=307,seed=982}={}){
  const roll=random(seed);
  s.at(m=>{
    m.like(surface.road,()=>m.box(0x454341,cloth,[0,-.087,center],[width*2,.17,length]));
    for(const side of sides){
      for(let i=0;i<length/2;i++){
        const z=2*i-length/2+center;
        if(roll()>.07)m.box(dim(0xddd0aa,.34+roll()*.47),cloth,[side*(width-.347)+.018*sin(z),0,z],[.13,.005,1.999],[0,.007*roll(),0]);
        if(roll()>.09)m.box(dim(0xd9a03c,.42+roll()*.46),cloth,[side*.152,-.001,z],[.125,.006,1.97],[0,.011*(roll()-.5),0]);
        for(let j=0;j<4;j++){
          const x=side*(.126+roll()*(width-.1)),r=.01+roll()*.055;
          m.oval(roll()<.5?0x715947:0x514034,cloth,[x,.0015,z+roll()],[r,r*.3,r*.62],[0,TAU*roll(),0]);
        }
      }
      for(let i=0;i<length*.65;i++){
        const z=roll()*length-length*.5+center;
        let pt=[side*(width*.426+roll()*width*.73),.002,z];
        for(let j=0;j<9;j++){
          const end=[pt[0]-side*roll()*.37,.0017,pt[2]+roll()*.558-.21];
          m.tube(0x251d1b,cloth,pt,end,.019-j*.00191,.017-j*.0019,4);
          pt=end;
        }
      }
      for(let j=0;j<length/4;j++){
        const z=j*4-length*.5+center;
        for(let i=0;i<6;i++){
          const x=(i+.36+roll())/6;
          m.box(dim(0x997658,.47+.4*roll()),cloth,[side*(width-x*.23),0,z+roll()],[.07,.013,.3+3.58*roll()],[0,roll()*.148,0]);
        }
      }
    }
  });
}
export function wires(s,{seed=918,side=1,start=51,end=-147,interval=17,x=6.98,rise=()=>0}={}){
  const roll=random(seed);
  const pole=prop(m=>{
    m.like(surface.wood,()=>{
      m.tube(wood,cloth,[0,-.4,0],[0,5.8,0],.121,.084,12);
      for(let y of [4.77,5.299]){
        m.box(wood,worn,[0,y,.093],[2.616,.124,.153]);
        for(let a of [-1.146,-.781,-.468,.468,.781,1.146]){
          m.tube(steel,metal,[a,y,.09],[a,y+.202,.09],.03);
          m.tube(0x466354,glass,[a,y+.144,.09],[a,y+.244,.09],.061);
          m.tube(0x627f76,glass,[a,y+.179,.09],[a,y+.214,.09],.084);
        }
      }
      for(let j of sides)m.tube(steel,worn,[0,4.125,.06],[j*1.133,4.801,.094],.027);
    });
    m.tube(steel,metal,[.26,3.152,0],[.26,3.804,0],.183);
    for(const y of [3.188,3.432,3.784])m.tube(iron,worn,[.26,y,0],[.26,y+.071,0],.206);
    m.box(iron,metal,[0,3.319,0],[.512,.049,.148]);
  });
  let previous;
  s.at(m=>{
    for(let z=start;z>end;z-=interval){
      const px=x*side+roll()*.245;
      const py=rise(px,z);
      const bend=(roll()-.5)*.13+(roll()>.853?(roll()-.5)*.54:0);
      s.add(pole,[px,py,z],[0,0,bend]);
      const contacts=[-1.15,-.77,.46,.78,1.14].map((dx,i)=>[px+dx-sin(bend)*5.51,py+cos(bend)*(5.52-i%2*.546),z]);
      if(previous){
        contacts.forEach((a,i)=>{
          const other=previous[i],missing=roll()<.069;
          const b=missing?[px+roll(),.065,z+interval*.53]:other;
          m.curve(0x251f1c,metal,[a,[(a[0]+b[0])*.5-.36,(a[1]+b[1])*.5-.57-.53*roll(),
            (a[2]+b[2])*.5],b],.014,12,5);
        });
      }
      previous=contacts;
    }
  });
}
export function roadSign(s,name,p,angle=0,w=5,h=2){
  const sign=prop(m=>{
    for(const a of sides){
      m.tube(steel,worn,[a*w*.296,-p[1]-.5,0],[a*w*.296,h*.55,0],.065);
      m.tube(iron,metal,[a*w*.297,-p[1]-.5,-.51],[a*w*.296,-h*.32,0],.041);
    }
    m.case(0x8e816b,metal,[0,0,.051],[w+.055,h+.07,.097],.046);
    m.sign(name,[0,0,.103],w,h,undefined,0xfdf7e8,[.63,.046,.51,.107]);
    for(const a of sides)for(const b of sides)m.bolt([a*w*.296,b*h*.436,.117],.04,steel);
  });
  s.add(sign,p,[0,angle,.028]);
}
export function mill(s,pos,scale=1,rot=0){
  const foot=transform(pos,[0,rot,0],scale);
  s.at(m=>{
    for(const x of sides)for(const z of sides){
      m.tube(iron,worn,[x*.96,-.11,z*.96],[x*.29,6.37,z*.29],.043);
      for(let k=0;k<5;k++){
        const r=.954-k*.129;
        m.tube(iron,metal,[x*r,1.21*k,z*r],[-x*(r-.13),1.21*(k+1),z*(r-.13)],.017);
        m.tube(steel,worn,[x*r,1.21*k,z*r],[x*(r-.13),1.21*(k+1),-z*(r-.13)],.017);
      }
    }
    m.box(steel,metal,[0,6.18,0],[.953,.145,1.16]);
    m.tube(iron,metal,[0,5.893,0],[0,7.019,0],.108);
    m.disc(steel,worn,[0,7,.183],.22,1.151);
    m.tube(iron,metal,[0,7,0],[2.14,7.016,-1.34],.049);
    m.case(0x956a51,paint,[1.847,7.007,-1.206],[1.121,.876,.065],.03,[-.04,.559,.094]);
  },foot);
  s.at(m=>{
    for(let i=0;i<18;i++){
      const a=TAU*i/18;
      m.at([0,0,0],[0,0,a],()=>{
        m.tube(iron,worn,[0,0,0],[0,1.72,0],.022);
        if(i!==5&&i!==10)m.box(i%4?0x887c6b:0x835339,metal,[0,1.239,0],[.302,1.042,.03],[0,.423,.023]);
      });
    }
    m.ring(steel,metal,[0,0,0],.913,.027);
    m.ring(iron,metal,[0,0,0],1.66,.024);
    m.disc(0xaf5939,worn,[0,0,.119],.224,.233);
  },stack(foot,({t})=>transform([0,7,.811],[0,0,.59*t])));
}
