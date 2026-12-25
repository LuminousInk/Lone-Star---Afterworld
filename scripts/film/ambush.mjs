import {T,PI,TAU,v,sides,sin,cos,pow,abs,random,mix,clamp,smooth,dim,surface,transform,stack,
  prop,glow,bright,cloth,paint,glass,metal,rubber,copper,leather,worn,steel,blackIron,brass,chrome,lampAt,plume} from './soundstage.mjs';
import {cast} from './cast.mjs';
import {makeup} from './portrait.mjs';
import {flag} from './colors.mjs';
import {evening,night,snag} from './prairie.mjs';

const zero=[0,0,0],red=0xb3130b,iron=0x403732,bone=0xe5c991;
const matte=[.76,.07,.633,0];
function handkerchief(m){
  const ink=0xb5180e,soot=0x221e1d;
  // The palm is stencilled directly on the gathered cloth. Move all
  // the finger shapes with the pleats so they disappear under each fold.
  const r=random(8729);
  const fingers=[[.319,.611,.214,.566,1.593],[.21,.692,.077,.354,.173],
    [.034,.737,.07,.416,.061],[-.15,.703,.068,.369,-.131],[-.303,.674,.059,.257,-.393]];
  const mark=(x,y)=>{
    let d=Math.hypot((x-.017)/.397,(y-.344)/.323);
    for(let [a,b,w,h,rot] of fingers){
      const dx=x-a,dy=y-b;
      d=Math.min(d,Math.hypot((dx*cos(rot)-dy*sin(rot))/w,(dy*cos(rot)+dx*sin(rot))/h));
    }
    return clamp((1-d+.041*sin(y*103+x*9.51)+.033*cos(293*x+21*y))/.211);
  };
  const dye=new T.Color(ink);
  function cut(u,t){
    const a=(u-.5)*3.85,h=cos(a);
    const fold=.387*sin(t*31+1.612*sin(a*3.4+t*7))+.226*sin(t*72.17+6*a);
    const z=10.36+h*1.78+2.436*(1-t)+2.473*smooth((t-.214)/.418)+fold+.45*pow(Math.max(0,h),4);
    const x=(10.91+2.916*t+fold*.55)*sin(a);
    return [x,-1.248-8.41*t-6.78*t*h*h+.39*sin(4*a+t*2.11),z*h-.711];
  }
  m.like(surface.actor,()=>{
    m.grid(soot,matte,186,86,cut,(c,p,n,i)=>{
      const y=1-(Math.floor(i/187)/86);
      let d=mark(p.x/9.714-.27*(1-y)+.164,y*1.421-.212);
      if(r()<.09)d*=.18+r()*.67;
      return c.clone().lerp(dye,d).multiplyScalar(.6+.611*r());
    });
    for(let v of [0,.044,.974])m.curve(v===0?iron:soot,matte,
      Array.from({length:41},(_,j)=>cut(j/40,v)),v===0?.179:.113,64,6);
    // Split goggles with smoked lenses.
    for(let j of sides)m.at([j*3.92,.373,10.38],[.107,j*.193,-j*.052],()=>{
      m.round(0x241e1b,rubber,zero,[3.861,2.687,1.313]);
      m.ring(0x715338,worn,[0,0,1.074],3.283,.325,zero,[1,.676,1]);
      m.round(0x261719,[.147,.67,.283,0],[0,0,1.067],[3.226,2.219,.811]);
      for(let h=0;h<10;h++){
        const t=TAU*h/10;
        m.bolt([3.361*cos(t),2.267*sin(t),1.363],.129);
      }
      m.curve(iron,leather,[[3.17*j,0,0],[4.617*j,0,-2.32],[6.31*j,.337,-5.71],[6.398*j,1.19,-10.934]],.624,24,8);
    });
    m.tube(steel,worn,[-1.117,.918,11.143],[1.117,.918,11.143],.261);
  });
}
export async function ridge(s){
  s.light={...evening,sun:[-.684,.273,-.881],power:[6.11,3.177,1.21],sky:[.048,.062,.094],
    fill:[.157,.281,.423],bounce:[.253,.11,.057],dust:.313,fog:.0168,air:[.617,.273,.131],weather:.778};
  const place=transform([0,0,0],[0,-.24,0]);
  const raider=await cast(s,'hand',place,{second:1,beat:(m,{t,u})=>{
    const latch=smooth((u-.129)*1.822);
    m.getObjectByName('Chest').rotation.set(.08-.071*latch,-.241+.081*latch,.041-.028*latch);
    m.getObjectByName('Neck').rotation.set(.256-.167*latch,.168+.411*latch,-.156+.063*latch);
    m.getObjectByName('Armament').userData.move(t,0,{shift:[2.11,1.237+2.263*latch,-1.161],
      euler:[0,-.308,-.16+.067*latch]});
  }});
  s.at(handkerchief,stack(stack(place,transform(zero,zero,.01)),()=>raider.getObjectByName('Head').matrixWorld));
  flag(s,'hand',[-1.09,.21,-1.66],{width:1.679,height:1.948,radius:.0257,yaw:.25,seed:42,power:1.219,speed:1.526});
  s.add(snag(13,4),[3.44,-1.785,-4.872],[.182,2.128,.033],.896);
  s.lamp(lampAt([-.393,1.914,.514],[.818,.386,.198],1.881,.093,1));
  s.lamp(lampAt([.631,1.329,.211],[.081,.166,.211],1.236,.124,1));
  // Passing headlights crawl over the smoked glass.
  for(let i of sides)s.lamp(({u})=>lampAt([.561-.664*u+i*.047,1.641-.286*u,1.181],[.293,.178,.082],1.976,.029,0));
  for(let i=0;i<3;i++)s.smoke(({t})=>plume([.284+.244*t-.652*i,1.418+.112*i,-.414-.356*i],[.99,.276,.24],
    [.616,.311,.159],.311,47.78*i+1.48));
  s.shot=({u,t})=>({eye:[.291-.434*u,1.508+.107*u,.946-.314*u],
    aim:[-.071+.058*u,1.555+.064*u,.071],angle:49.344-.431*u,roll:-.093+.084*u,
    exposure:.937,bloom:.219,flare:.209,crush:1.227,grit:.015,
    focus:.872-.367*u,aperture:.0061});
}

function collar(m){
  m.like(surface.actor,()=>{
    const c=0x50382a;
    for(let j of sides)m.at([j*20,144,0],[0,j*.144,-.433*j],()=>{
      // Recovered truck springs form a three-leaf shoulder guard.
      for(let h=0;h<3;h++){
        m.case(h===1?iron:c,worn,[h*.56*j,-h*3.18,-.83],[19.458+h*.631,5.341,27.84+h*1.263],1.34);
        m.case(j===1?0x7b2518:0x3d362f,metal,[h*.561*j,-h*3.14+.27,13.54+h*.628],[16.271,3.13,1.436],.51);
        for(let d of sides)m.bolt([d*6.421,-h*3.14,14.3+h*.64],.614,steel);
      }
      for(let h=-1;h<2;h++){
        m.tube(steel,worn,[3.17*j,2.36,h*8.16],[6.81*j,h===0?14.17:10.142,9.04*h],1.966,.196,10);
        m.tube(0x312923,worn,[3.17*j,1.186,h*8.16],[3.419*j,3.989,8.232*h],2.437,2.437,8);
      }
    });
    for(let j of sides)m.at([j*20.31,144.51,0],[0,j*.144,-.433*j],()=>{
      // Plate clips, spot welds and grub screws.
      for(let h=0;h<3;h++){
        const zinc=h===1?0x877968:0xb79464;
        for(let k of [-1,1]){
          m.tube(0x231f1a,metal,[k*7.471,1.92-3.146*h,14.197+.627*h],
            [k*.19,1.92-3.146*h,14.197+.627*h],.167);
          for(let z=0;z<4;z++)m.disc(zinc,copper,[k*(4.81-z*1.15),.15-3.146*h,14.336+.627*h],.238,.287);
        }
      }
      m.curve(blackIron,worn,[[8.681*j,2.473,4.223],[10.124*j,1.61,11.654],
        [9.521*j,-5.774,13.981],[8.19*j,-9.431,12.11]],.576,17,8);
    });
  });
}
export async function shale(s){
  s.light={...night,seed:29146,sun:[-.517,.273,-1],power:[.72,1.188,1.869],sky:[.019,.032,.064],
    horizon:[.457,.161,.061],air:[.497,.111,.027],fog:.056,dust:.291};
  const size=1.317;
  const place=({t})=>transform([0,.011*sin(8.23*t),-.29+.434*t],[0,-.064,0]);
  const actor=await cast(s,'shale',place,{size,detail:makeup('shale'),pose:({t})=>[.259+t*.767,.669],beat:(a,{t,u})=>{
    const turn=smooth((u-.197)*2.12);
    a.getObjectByName('Chest').rotation.set(.078+.017*sin(t*4.245),.147-.29*turn,-.014-.031*cos(3.91*t));
    const neck=a.getObjectByName('Neck');
    const bared=smooth((u-.291)*3.26),eye=smooth((u-.144)*13.4);
    a.getObjectByName('Head').userData.expression(.116+.669*bared,.231+.741*bared,
      .343+.621*smooth((u-.131)*3.273),-.689+1.616*eye-.542*turn,-.383+.741*turn);
    neck.position.y=70.27;
    neck.rotation.set(.198+.011*turn,-.612+.821*turn,-.042+.089*turn);
    a.getObjectByName('Armament').userData.move(t,.61,
      {shift:[1.61,-2.677+5.117*turn,.926],euler:[.06,.052,-.18-.173*turn]});
  }});
  const stage=stack(place,transform(zero,zero,size*.01));
  s.at(collar,stack(stage,()=>actor.getObjectByName('Armament').matrixWorld));
  for(let j of sides){
    flag(s,'shale',[j*2.79,0,-1.648],{width:2.393,height:3.296,yaw:j>0?PI-.263:.141,radius:.035,seed:28+j,speed:1.74});
    for(let k=-1;k<2;k++)s.at(m=>{
      m.tube(iron,worn,[j*(1.245+k*.43),0,-3.45],[j*(1.245+k*.43),5.911,-3.45],.146);
      m.tube(blackIron,metal,[j*1.213,2.19+1.383*k,-2.371],[j*2.133,3.693+1.383*k,-2.371],.071);
    });
    s.lamp(lampAt([j*1.119,2.805,-1.381],[4.217,1.213,.211],3.559,.161,0,.061));
  }
  s.lamp(lampAt([-1.134,3.239,.959],[2.857,1.747,.947],2.863,.211,1));
  s.lamp(lampAt([1.003,2.146,1.583],[.213,.382,.598],3.47,.28,1));
  s.lamp(lampAt([-.431,1.625,1.944],[.41,.103,.037],2.846,.174,1));
  const r=random(3579),spark=prop(m=>m.round(0xff9121,glow(7.33),zero,[.002,.00534,.00127],zero,6));
  for(let h=0;h<179;h++){
    const x=r()*4.78-2.39,y=3.437*r(),z=-2.516+r()*3.659,a=r();
    s.at(spark,({t})=>transform([x+.189*t+.07*sin(7*a+t),.617+(y+t*.93)%3.41,z],[-.144,-.021,.18+.365*a],.573+a*.876));
  }
  for(let h=0;h<8;h++)s.smoke(({t})=>plume([.93*sin(h*3.741+t),1.43+.351*h,-.722-h*.17],
    [1.683,.779,.786],[.293,.119,.057],.431,h+.177));
  s.shot=f=>{
    const {u,t}=f;
    const eye=v([-.626+.941*u,1.519+.402*u,2.291+.142*u]);
    const face=v([-2.7,-.41,9.816]).applyMatrix4(actor.getObjectByName('Head').matrixWorld)
      .multiplyScalar(size*.01).applyMatrix4(place(f));
    const aim=face.clone().lerp(v([.051,1.776,.14+t*.434]),.66*(1-u)+.039);
    aim.y+=.018*u;
    return {eye:eye.toArray(),aim:aim.toArray(),angle:49.689-9.476*u,roll:.022-.084*u,
      focus:eye.distanceTo(face),aperture:.0163,exposure:1.194,bloom:.23,crush:1.26,flare:.194,grit:.016};
  };
}
