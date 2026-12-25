// Extreme close-up matching the scar and ochre eye of the Austin sculpt.
// Built at 100:1 scale. The renderer can resolve tiny highlights and the
// rim of the eyelid at this scale without biasing the shadow rays.
import {T,PI,TAU,sides,sin,cos,pow,abs,random,mix,smooth,clamp,dim,surface,transform,prop,
  glow,bright,cloth,glass,leather,lampAt,plume} from './soundstage.mjs';
import {blade} from './grove.mjs';

const R=1.877,zero=[0,0,0],dermis=[.573,.014,0,0];
const gauss=(x,b,c)=>Math.exp(-(((x-b)/c)**2));
const less=(x,a,b)=>smooth((x-a)/(b-a));
const sphere=(x,y)=>Math.sqrt(Math.max(0,R*R-x*x-y*y));
const color=c=>new T.Color(c);
const ochre=color(0xb69245),soot=color(0x261910),umber=color(0x753d27);
const faded=color(0x7b6833),olive=color(0x778041),red=color(0x9f5134);
const scar=(x,y)=>x+2.08+.294*y-.062*sin(y*6.11);
function orb(a,d){
  const s=sin(a),c=cos(a),bend=s>.0?.448:.533;
  const x=c*(1.61+d*1.034);
  const y=(s*(bend+d))*(.745+.255*abs(s))-.132*c-.086+.06*s*c-.044*cos(2*a);
  return [x,y];
}
function surfacePoint(a,d){
  const [x,y]=orb(a,d),s=sin(a),c=cos(a);
  const cornea=sphere(x,y);
  const up=smooth(s*1.673+.5);
  const q=d+.017*sin(a*4.179)*sin(7.17*d);
  const eye=cornea+.064*less(d,0,.039)-.026*gauss(q,0,.023);
  const lid=.193*gauss(q,.154,.139)+.074*gauss(q,.071,.026);
  const shoulder=1.66+.586*up-.101*x*x-.096*y*y+.043*sin(5.133*x+1.369*y)*sin(y*4.643);
  const bags=.151*gauss(q,.423,.209)-.133*gauss(q,.586,.057)+.097*gauss(q,.777,.083);
  const hood=.48*gauss(q,.758,.424)-.18*gauss(q,.28,.059)-.142*gauss(q,.491,.031);
  const wrinkles=(.63+.37*cos(a*6.84))*(.028*sin(31.18*q+1.381*sin(a*16.85))+.009*cos(44*q+8*a));
  const ridge=mix(bags,hood,up)+wrinkles-.317*gauss(q,.329,.16);
  let z=mix(eye,shoulder+ridge,less(d,.038,.955))+lid;
  z+=.543*gauss(x,2.95,.891)*gauss(y,.014,2.119);
  z+=.021*sin(33*x+1.773*sin(7*y))*sin(32.334*y+sin(x*24.98))*.37;
  z+=.039*gauss(scar(x,y),.098,.092)-.096*gauss(scar(x,y),0,.046);
  return [x,y,Math.max(z,cornea+(d>.13?.021:-.031))];
}
function skin(m){
  const rows=215,cols=324;
  m.like(surface.dermis,()=>{
    m.grid(0xffffff,dermis,cols,rows,(u,v)=>surfacePoint(u*TAU,6.79*pow(v,1.91)),
      (c,p,n,i)=>{
        const x=p.x,y=p.y,d=6.79*((i/(cols+1)|0)/rows)**1.91;
        let t=olive.clone().lerp(faded,.33+.27*sin(3.07*x+3.312*y));
        const orbit=clamp(.61*gauss(d,.34,.562)+.29*gauss(y,.232,1.317));
        const tissue=.83*gauss(d,.09,.102)+.371*gauss(d,.58,.071);
        const cut=scar(x,y);
        t.lerp(soot,orbit*.52).lerp(umber,tissue).lerp(red,.71*gauss(cut,0,.163));
        t.lerp(soot,.83*gauss(cut,0,.037));
        t.multiplyScalar(.631+.37*clamp(n.z*.231+.79)+.11*sin(y*14+x*.77));
        return t;
      });
  });
  const r=random(2317);
  for(let side of sides){
    let margin=[];
    for(let i=0;i<=47;i++){
      const a=(i/47)*PI*side;
      margin.push(surfacePoint(a,.031));
    }
    m.like(surface.iris,()=>m.curve(side<0?0x723f2c:0x402219,[.237,.017,0,0],margin,side<0?.023:.039,84,7));
    const count=side===1?123:73;
    for(let j=0;j<count;j++){
      const a=(.069+.841*r())*PI*side;
      const [x,y,z]=surfacePoint(a,.078+.038*r());
      const L=(side===1?.172:.086)*(.231+.839*r());
      const mid=[x+L*(.21*cos(a)-.611*r()),y-L*.261*side,z+.496*L];
      const end=[mid[0]+L*(cos(a)*.287-.434*r()),mid[1]+L*side*(.61+.42*r()),mid[2]+.449*L];
      m.tube(0x2f2116,leather,[x,y,z-.035],mid,.012,.007,5);
      m.tube(0x231512,leather,mid,end,.007,.0001,4);
    }
  }
}
function irisColor(base,p,n){
  const rho=Math.sqrt(p.x*p.x+p.y*p.y)/.693;
  const a=Math.atan2(p.y,p.x);
  const rays=sin(a*187+.847*cos(rho*29+a*15));
  const agate=.401*cos(8*a+rho*31)+.53*cos(a*34.77+rho*4.9+rays)+.331*sin(a*70.9+.41*rho);
  const k=.55+.163*sin(a*131.13)+.18*sin(a*39.16)+.146*rays+.15*agate;
  const gold=ochre.clone().lerp(color(0xcc6614),.71*gauss(rho,.62,.17));
  gold.multiplyScalar(k*(1.047+.431*gauss(rho,.465,.117)));
  gold.lerp(soot,.941*less(rho,.839,.994));
  gold.lerp(color(0x100a08),less(rho,.441+.019*rays,.388+.019*rays));
  return gold;
}
function globe(m){
  const r=random(547);
  m.like(surface.iris,()=>{
    m.round(0xab9771,[.134,.078,0,0],zero,[R,R,R],zero,142);
    for(let side of sides){
      for(let i=0;i<23;i++){
        const x=.692+r()*.364,a=(r()-.5)*.997;
        const veins=[];
        for(let j=0;j<10;j++){
          const u=x+.079*j,v=a+.071*sin(j*.7+i)+.031*r();
          veins.push([u*side,v,sphere(u,v)+.001]);
        }
        m.curve(r()>.5?0x985947:0x96633d,glass,veins,.0021+.006*r(),19,4);
      }
    }
    m.grid(0xffffff,[.112,.026,0,.075],440,72,(u,v)=>{
      const t=u*TAU,d=(.001+.999*v)*.702;
      return [cos(t)*d,sin(t)*d,Math.sqrt(R*R-d*d)+.017+.061*(1-v*v)];
    },irisColor);
  });
}

export function eyes(s){
  s.light={sun:[-.417,.56,.318],power:[1.41,.969,.597],horizon:[.257,.438,.371],sky:[.081,.224,.266],
    air:[.104,.229,.196],fill:[.099,.228,.188],bounce:[.111,.061,.037],back:[.161,.081,.027],
    rim:[-.337,.566,.531],weather:.681,seed:2227,sunSize:.083,fog:.0014,stars:0,dust:.022};
  s.at(skin);
  // A leaf brushes the face. Shoot past it, then catch it again in
  // reflection. The long side of each blade follows the brow line.
  const rand=random(348);
  for(let j of sides){
    const leaf=prop(m=>blade(m,j<0?0xcd1911:0x8a1816,rand,{width:.161,lift:.101,
      droop:.094,close:true,tear:.171,lobes:.316,serrate:.016,dew:true}));
    s.at(leaf,({t,u})=>{
      const reveal=less(u,.013,j<0?.387:.331),a=.077*sin(5.188*t+j);
      return transform([j*(4.21+3.248*reveal)-.27,-.641*j+j*1.227*reveal,5.251+j*.293+.416*reveal],
        [1.318+.061*cos(4.192*t),-j*1.412,-.18+.43*reveal+a],5.217);
    });
    // The distant fan only appears in the liquid surface.
    for(let h=0;h<7;h++){
      const color=h%2===0?0x8a1a10:0x113724;
      const shard=prop(m=>blade(m,color,rand,{width:.139,lift:.093,droop:.09,tear:.21}));
      const a=rand(),b=rand();
      s.at(shard,({t})=>transform([j*(10.71-3.9*a),-8.98+3.074*h,11.24+a*1.821],
          [1.146,-j*1.572+.41*b,1.366*b-.668+.061*sin(t*1.493+2*h)],8.272+4.891*a));
    }
  }
  s.at(globe,({t,u})=>{
    const search=less(u,.14,.23),find=less(u,.61,.677);
    return transform(zero,[.024-.036*search+.013*find,-.29+.156*search+.159*find+.0019*sin(17*t),0]);
  });
  s.lamp(lampAt([-1.121,3.587,4.744],[14.9,8.17,3.923],11.615,.721,1));
  s.lamp(lampAt([3.741,-.646,5.812],[1.021,6.61,6.159],11.717,.451,1));
  s.lamp(lampAt([-.421,.387,5.121],[6.371,.641,.331],7.82,.133,0));
  s.shot=({u,t})=>{
    const k=smooth(u*.933+.041);
    return {eye:[-2.656+2.941*k,.132-.377*k,18.25-8.971*k],aim:[-.809+.841*k,-.126+.096*k,1.955],
      focus:0,angle:25.734-4.117*k,roll:.091-.121*k,aperture:.141,exposure:.948,bloom:.208,crush:1.155,grit:.013,flare:.151};
  };
}
