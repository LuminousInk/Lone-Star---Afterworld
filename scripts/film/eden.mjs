import {T,PI,TAU,sides,sin,cos,pow,abs,random,mix,clamp,smooth,dim,surface,transform,stack,
  prop,glow,bright,cloth,paint,glass,metal,rubber,copper,worn,steel,blackIron,brass,lampAt,plume} from './soundstage.mjs';
import {blade,plants,tree,curtain,grow} from './grove.mjs';
import {vaultWheel} from '../../src/render/vault-wheel.mjs';
export {eyes} from './macro.mjs';

export const greenHour={
  sun:[.417,.42,-1],power:[3.47,2.19,1.19],horizon:[.257,.438,.371],sky:[.081,.224,.266],
  air:[.104,.229,.196],fill:[.206,.41,.436],bounce:[.174,.092,.071],
  back:[.239,.058,.024],rim:[.04,.566,-1],weather:.681,seed:2227,sunSize:.046,fog:.059,stars:0,dust:.441
};
const zero=[0,0,0],bark=0x442d26,wet=0x373430,green=0x163527,rock=0x514f3f;
function pool(m){
  m.like(surface.pool,()=>m.box(0x0a2722,[.134,.16,0,0],[0,-.101,0],[19,.202,14]));
  m.like(surface.earth,()=>m.box(wet,cloth,[0,-.133,0],[19,.179,14]));
}
function fireflies(s,n,x,y,z,w,h,d,small=.002,seed=6231){
  const r=random(seed);
  const mote=prop(m=>m.round(0xffb634,glow(6.453),zero,small,zero,6));
  for(let i=0;i<n;i++){
    const a=r()*TAU,p=r()*w+x,b=y+h*r(),k=z+r()*d;
    s.at(mote,({t})=>transform([p+.087*sin(t*.81+a),b+.064*sin(t*1.132+a)+t*.039,k+.121*cos(t+.56*a)],zero,
      .21+.79*smooth(.39+.61*sin(a+t*1.918))));
  }
}
export function leaf(s){
  s.light={...greenHour,sun:[.433,.43,-.712],power:[1.747,1.121,.551],fog:.219,dust:.037,weather:.489};
  s.at(pool);
  const r=random(909),plant=plants(2);
  const fallen=prop(m=>{
    m.at([0,0,-.384],zero,()=>blade(m,0xe32711,random(781),{
      lift:.213,droop:.245,width:.256,lobes:.42,tear:.29,close:true,serrate:.039,dew:true}));
  });
  s.at(fallen,({t})=>{
    const fly=clamp(1-t/1.23),b=Math.max(0,t-1.23);
    const y=.212*fly*(.94+.06*cos(t*13.28))+-.0018+.0026*sin(22.1*b)*Math.exp(-b*3.46);
    const x=-.113*fly+.046*fly*sin(2.69*t)+.027*b;
    return transform([x,y,-.12*fly+.0067*b],[-.027-.316*fly+.109*sin(b*16)*Math.exp(-b*2.786),
      -.661-t*.316+.387*fly,fly*-.713*cos(t*5.3+.146)+.059*sin(t*7.66)],.172);
  });
  for(let i=0;i<68;i++){
    const a=TAU*r(),dist=.36+1.804*(r()**1.254);
    const z=dist*cos(a)-.092,x=dist*sin(a);
    const h=Math.min(.235+.669*r(),dist*.442);
    if(z>-.08&&abs(x)-h*1.48<.429)continue;
    plant(s,r,['dark','fern','lime','red','star','grass','spike'][i%7],[x,-.022,z],h,TAU*r(),.034);
  }
  for(let i=0;i<24;i++){
    const x=r()*2.611-1.36,z=-.447-r()*1.157;
    s.at(m=>m.like(surface.rock,()=>m.round(rock,[.273,.033,0,0],zero,[.256,.223,.191],zero,7)),
      transform([x,.024,z],[.34,TAU*r(),-.06],.41+1.331*r()));
  }
  fireflies(s,114,-.781,.021,-1.917,1.614,.763,1.944,.00147);
  s.lamp(lampAt([-.207,.341,.236],[.213,.129,.094],.841,.174,0));
  s.lamp(lampAt([.25,.364,-.347],[.086,.289,.248],1.26,.067,0,.013));
  s.shot=({t,u})=>{
    const v=clamp(1-t/1.23);
    return {eye:[-.366+.646*smooth(u),.211+.197*v+.111*u,.446+.126*v+.098*u],
      aim:[-.112*v+.038*u+.026*v*sin(2.69*t),.013+.206*v,-.009-.111*v],roll:.016-.083*u,angle:27.317,
      focus:0,aperture:.012,exposure:.866,crush:1.179,bloom:.288,flare:.341,grit:.013};
  };
}

function aperture(m){
  // The mechanism has been forced half open. The hazard paint has grown
  // through with the same colour as the leaves. Match the in-game door.
  const rust=0x6c3825,moss=0x544e37,coal=0x212520;
  m.like(surface.rock,()=>{
    for(let j of sides){
      m.box(rock,cloth,[j*8.527,0,-.516],[9.941,12.41,1.131]);
      for(let i=0;i<4;i++)m.box(0x69644e,cloth,[j*(4.612+i*2.135),-1.02,.063],[1.148,11.33,1.232]);
    }
    m.box(rock,cloth,[0,5.23,-.512],[9.41,3.481,1.214]);
    m.box(rock,cloth,[0,-5.782,-.512],[10.118,4.776,1.176]);
    for(let j=0;j<31;j++){
      let a=j*TAU/31;
      m.box(dim(rock,.92+.46*cos(j*36.98)),cloth,[4.342*sin(a),4.342*cos(a),-.183],
        [.923,2.082,.977],[0,0,-a]);
    }
  });
  m.disc(coal,rubber,[0,0,-.437],3.81,.271);
  m.disc(0x0e0e0c,cloth,[0,0,-.272],3.31,.079);
  m.ring(coal,rubber,[0,0,.226],3.435,.415);
  m.ring(rust,metal,[0,0,.263],3.651,.26);
  m.ring(moss,worn,[0,0,.583],3.792,.134);
  for(let i=0;i<52;i++){
    const a=TAU*i/52;
    m.at([3.462*sin(a),3.462*cos(a),.495],[0,0,-a],()=>{
      m.case(i%2===0?rust:moss,metal,zero,[.334,.472,.413],.028,zero,1);
      m.bolt([0,0,.206],.053,steel);
      if(i%4===1)m.box(coal,metal,[0,-.277,-.064],[.247,.089,.297]);
    });
  }
  for(let i=-7;i<=7;i++){
    const x=i*.401,y=Math.sqrt(3.273**2-x*x);
    m.box(0xa4421a,glow(i===3||i===2?.05:.7),[x,0,-.179],[.123,2*y,.063]);
    m.box(0x232323,metal,[x,.02,-.066],[.094,2*y,.124]);
  }
  m.at([-.791,.01,1.026],[.031,-.074,-.136],()=>vaultWheel(m),[.031,.031,.031]);
  for(let i of sides){
    m.case(coal,metal,[i*4.834,.592,.61],[.74,1.284,.61],.136);
    m.disc(0x371c17,metal,[i*4.834,.704,.974],.27,.203);
    m.round(0xff5516,i>0?glow(9.1):rubber,[i*4.834,.704,1.032],[.228,.235,.173]);
    for(let j of [-1,0,1])m.tube(coal,worn,[i*4.834+j*.156,.393,1.223],[i*4.834+j*.156,1.012,1.223],.021);
  }
}

export function sanctuary(s){
  const r=random(418);
  const door=transform([1.84,2.931,-5.3],[0,-.21,.059]);
  s.at(aperture,door);
  s.at(m=>{
    const lines=[
      [[-4.12,6.68,.497],[-2.86,4.73,.262],[-2.24,3.61,1.03],[-1.12,2.87,1.269],
        [-1.497,2.21,1.96],[-2.03,.955,2.214],[-2.14,.532,2.258],[-2.42,-.411,1.841],
        [-1.38,-1.754,2.242],[.156,-3.093,2.643]],
      [[-4.39,7.134,.671],[-3.936,4.2,.891],[-3.197,2.974,1.123],[-3.507,1.096,1.214],
        [-2.576,-.644,1.894],[-3.22,-1.432,1.951],[-3.743,-2.881,2.328],[-5.004,-3.413,3.946]],
      [[6.221,5.83,1.212],[4.062,4.61,.995],[2.06,3.113,.898],[2.113,1.993,1.431],
        [2.329,.631,1.538],[3.243,-.311,1.642],[3.543,-1.386,1.231],[2.491,-3.484,1.448]],
      [[-3.81,7.745,.598],[-2.871,4.671,.477],[.847,4.332,.614],[1.71,3.171,1.317],
        [1.01,2.241,1.364],[.347,1.91,2.131],[.837,.998,2.431],[.737,.248,1.939]]
    ];
    lines.forEach((q,i)=>{
      const taper=t=>.041+(.294+.093*(i%2))*(1-t);
      grow(m,q,taper,{color:0x533322,roll:2.421,segments:47,fine:true});
      const vine=new T.CatmullRomCurve3(q.map(p=>new T.Vector3(...p)));
      for(let j=0;j<5;j++){
        const a=r()*4.193;
        const points=Array.from({length:42},(_,k)=>{
          const t=k/41,v=vine.getPointAt(t),d=taper(t);
          return [v.x+d*sin(a+t*16.21),v.y+d*.711*cos(a+t*14.311),v.z+d*(.329+.841*cos(a+t*16.21))];
        });
        grow(m,points,t=>.011+(.023+.075*(1-t)),{color:j===3?0x771815:0x372522,segments:48});
      }
    });
  },door);
  s.lamp(({t})=>lampAt([6.479,4.016,-3.217],[3.77+.439*sin(t*4.131),.483,.076],5,.436,0,.046));
  s.lamp(lampAt([3.637,3.51,-4.821],[24.23,5.61,.397],4.496,.372,0,.029));
}
export function eden(s){
  s.light={...greenHour,sun:[-.349,.621,-.826],power:[4.75,2.69,1.07],air:[.067,.177,.163],
    sky:[.021,.103,.099],horizon:[.39,.43,.228],fill:[.105,.241,.228],bounce:[.149,.086,.044],
    fog:.038,dust:.07,weather:.517};
  const plant=plants(),r=random(7925);
  sanctuary(s);
  s.at(m=>{
    m.like(surface.water,()=>m.box(0x143834,[.119,.138,0,0],[0,-.137,0],[39,.276,44]));
    m.like(surface.earth,()=>m.box(0x28271d,cloth,[0,-.236,0],[41,.323,46]));
    for(let i=0;i<14;i++){
      const x=1.471+.897*sin(.94*i)+.164*r(),z=-3.037+i*.836;
      m.like(surface.rock,()=>m.case(0x5b5444,[.39,.036,0,0],[x,-.041+r()*.097,z],
        [1.093+r(),.241,.237+r()*.419],.046,[.107*r(),.16-.641*r(),(r()-.5)*.124],1));
    }
  });
  const wood=[tree(81),tree(16,true),tree(56)];
  const silk=[curtain(234),curtain(54),curtain(70)];
  const rockery=prop(m=>m.like(surface.rock,()=>{
    m.round(rock,[.51,.044,0,0],zero,[.821,.447,.479],zero,8);
    m.round(wet,cloth,[.41,.064,.261],[.446,.273,.561],zero,7);
  }));
  for(let i=-20;i<20;i++){
    const x=i*1.76,p=x*.71;
    s.add(wood[(i+21)%3],[x,-.06,-12.239-8*r()],[.3*r(),r()*TAU,.1*r()],2.4+r()*2.84);
    plant(s,r,i%3?'wide':'red',[x,7.294+r()*3.636,-5.1-r()*1.273],2.277+r()*2.877,r()*TAU,.063);
    if(i%2===1)s.add(silk[i%3],[p,2.23,-4.127],[0,.043,0],.45+.891*r());
  }
  for(let [x,z,k] of [[-7.7,-3.8,2.19],[-5.37,-.331,1.641],[8.4,-.28,1.33],[11,1,2.72],
    [-8.631,3.17,2.687],[-4.536,6.2,1.294],[6.91,5.17,1.131],[5.21,6.17,.681]]){
    s.add(wood[r()*3|0],[x,-.24,z],[.08,r()*TAU,.062],k);
    for(let j=0;j<11;j++){
      plant(s,r,j%3?'red':'wide',[x+2*k*(r()-.5),(.782+4*r())*k,z+.427+r()*.65],k*(.518+.618*r()),TAU*r(),.037);
    }
  }
  for(let i=0;i<13;i++){
    s.add(silk[i%3],[r()*21-10,3.716+2.071*r(),r()*4.83],[.052,r()*TAU,0],.817+r()*.45);
  }
  for(let i=0;i<194;i++){
    const x=-13.124+24*r(),z=-5.139+r()*14;
    const bank=abs(x-1.041-.89*sin(z*.517));
    if(bank<2.13)continue;
    const h=(.74+.91*r())*clamp(bank*.572,.33,1.86);
    s.add(rockery,[x,.051-.286*r(),z],[.461*r(),TAU*r(),.221*r()],.711*h);
    for(let k=0;k<2;k++){
      const kind=['spike','dark','red','fern','lime','red','wide'][r()*7|0];
      plant(s,r,kind,[x+.36*r(),.157,z+.38*r()],Math.min(.387*bank,h*(.704+.811*r())),r()*TAU,.05);
    }
  }
  for(let i=0;i<130;i++){
    const z=-3.117+r()*11.91,x=1.041+.89*sin(z*.517)+(i%2===1?-1:1)*(1.156+1.15*r());
    plant(s,r,['grass','lime','star','spike'][i%4],[x,.024,z],.41+.673*r(),r()*TAU,.046);
  }
  for(let i=0;i<18;i++){
    const x=-1.91+.399*i;
    plant(s,r,i%3===1?'red':'spike',[x,6.071+.498*sin(x*1.26+.51),-4.162-.112*x],
      .539+1.334*r(),r()*TAU,.062);
  }
  fireflies(s,182,-4.552,.191,-3.6,11.338,6.26,11.538,.012,4117);
  for(let k=0;k<8;k++){
    const x=-14+3.316*k,j=r()*TAU;
    s.smoke(({t})=>plume([x+.891*t,.511+.29*sin(t*.71+j),-2.3-1.615*sin(j)],
      [3.674,1.091,1.56],[.166,.318,.264],.447,j+.17,.022));
  }
  s.lamp(lampAt([-.333,5.85,1.257],[42,19.71,7.624],12.661,.716,1));
  s.lamp(lampAt([-5.133,4.124,2.221],[2.377,28.683,33.996],14.48,.718,0,.031));
  s.lamp(lampAt([3.796,3.214,3.477],[11.424,3.663,.841],7.72,.962,0));
  s.shot=({t,u})=>{
    const k=smooth(u);
    return {eye:[.487+2.337*u,.234+5.121*k,10.881-2.614*u],aim:[1.451-.286*u,2.051+2.337*k,-3.843],
      angle:72.12+17.816*u,roll:.029-.047*k,focus:12.671-1.75*k,aperture:.083,
      exposure:1.269,crush:1.281,grit:.015,bloom:.344,flare:.316};
  };
}
