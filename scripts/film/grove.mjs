import {T,PI,TAU,sides,sin,cos,pow,abs,random,mix,clamp,smooth,dim,surface,transform,prop,
  glow,bright,cloth,paint,glass,metal,lampAt,plume} from './soundstage.mjs';

// Eden's foliage. A few deep crimson undersides, many dark leaves. Avoid
// painting every leaf the same red or the depth of the forest disappears.
const moss=0x425039,bark=0x473226,stem=0x6d4222;
const reds=[0xd61619,0xb5150e,0xb3121d,0xa6210e,0x871424,0xef3714,0x740911];
const shadow=[0x291820,0x142e28,0x49151a,0x263927,0x611417];
const wax=[.359,.018,0,0];
const skin=[.491,.021,0,.012];
const zero=[0,0,0],seed=(r,a)=>a[(r()*a.length)|0];

// The width and lift are measured from the main rib. The tip can curl
// independently of the petiole. The small tears split the blade at its edge.
export function blade(m,tone,r,{lift=.58,droop=.41,width=.18,lobes=0,
  tear=.1,veins=false,dew=false,close=false,serrate=.017}={}){
  const skew=(r()-.5)*.23,fold=r()*.114+.053,t=(r()-.5)*.641;
  const dents=[];
  for(let j=0;j<7;j++){
    dents.push([.18+.73*r(),.03*r()+.005,r()*tear,r()>.5?-1:1]);
  }
  const L=close?78:veins?46:26,W=close?20:veins?10:6;
  function point(u,v){
    const b=u*2-1,a=abs(b),v0=clamp(v);
    const q=pow(Math.max(.00001,sin(v0*PI)),.725);
    let span=width*q*(1.25-.582*v0);
    span*=1-.079*lobes*(1+cos(v*PI*11.4));
    for(let [p,k,d,s] of dents)if(Math.sign(b)===s&&abs(v-p)<k)
      span*=1-d*(1-abs(v-p)/k);
    const edge=(1+serrate*sin(v*194.9+b*.19)*a);
    const h=lift*v-droop*v*v+fold*a*q*(.37+.26*sin(v*9.771+t))+.009*q*sin(v*37+t)*a;
    const x=span*b*edge;
    const roll=t*sin(v*3.52);
    return [x*cos(roll)+skew*v*v,h+x*sin(roll),v*.881-lobes*.012*a*sin(v*33)+.011*a*q];
  }
  m.like(surface.leaf,()=>{
    m.grid(tone,close?wax:skin,W,L,point,(c,p,n,i)=>{
      const v=(i/(W+1)|0)/L;
      return c.clone().multiplyScalar(.44+.53*v+.401*sin(v*PI)+.07*sin(v*68.51));
    });
    if(veins||close){
      const twig=dim(tone,2.241);
      for(let s of sides){
        for(let j=0;j<(close?16:8);j++){
          const v=.031+j*(close?.05:.108);
          let h=point(.5,v);
          for(let k=1;k<5;k++){
            let a=point(.5+k*.106*s,v+.116*k/4+.042*sin(k*.79));
            m.tube(twig,skin,h,a,(1.7-.31*k)*.00173,(1.39-.31*k)*.00173,5);
            h=a;
          }
        }
      }
    }
  });
  if(close||veins){
    let p=point(.5,-.129);
    for(let j=0;j<14;j++){
      const q=point(.5,j/13);
      m.tube(0xaf5521,cloth,p,q,.0117-.000759*j,.01093-.000759*j,7);p=q;
    }
    if(dew)for(let j=0;j<37;j++){
      const v=.09+r()*.774,u=.082+r()*.836;
      const p=point(u,v),w=.003+r()**4*.019;
      p[1]+=.39*w;
      m.like(surface.window,()=>m.round(0x756959,[.088,.14,0,0],p,[w,w*.73,w*1.162],zero,9));
    }
  }
}
function bush(n,deep=false,spiky=false){
  const r=random(n),count=Math.floor(6+r()*7);
  return prop(m=>{
    for(let i=0;i<count;i++){
      const k=i/(count-1),a=i*2.412+1.133*r(),size=.651+.437*r()-.171*k;
      const color=seed(r,deep?shadow:reds);
      m.at([.021*cos(a),0,.021*sin(a)],[0,a,0],()=>{
        m.at(zero,[-k*.993,0,(r()-.5)*.537],()=>blade(m,color,r,{
          lift:.426+.736*r(),droop:.51+.406*r(),tear:spiky?.49:.25,
          width:spiky?.067+.049*r():.121+r()*.111,lobes:k<.48?1:0,
          serrate:.017}),[size,size,size]);
      });
    }
  });
}
function fern(n,deep){
  const r=random(n);
  return prop(m=>{
    for(let i=0;i<6;i++){
      let a=i*2.41;
      const tilt=r()*.71,gap=r()*.032+.047;
      const color=seed(r,deep?shadow:reds);
      m.at(zero,[0,a,0],()=>{
        const base=t=>[.024*t,.023+t*(.901+tilt)-t*t*.696,t*.83];
        const pts=Array.from({length:12},(_,j)=>base(j/11));
        m.curve(stem,cloth,pts,.006,13,5);
        m.like(surface.leaf,()=>{
          for(let v=.21;v<1;v+=gap)for(let s of sides){
            const l=(.03+.239*(1-v)**.571)*(.84+.2*r());
            m.grid(dim(color,.74+.699*r()),skin,2,5,(u,t)=>{
              const [x,y,z]=base(v),q=(u-.5)*sin(PI*t)*gap*1.17;
              return [x+s*(l*t*.731-q*.76),y+.067*t-.061*t*t+q*.36-abs(u-.5)*.018,z+l*t*.817+q];
            });
          }
        });
      });
    }
  });
}
function fan(n){
  const r=random(n);
  return prop(m=>{
    const col=seed(r,reds);
    const size=.762+.612*r();
    for(let i=-4;i<=4;i++){
      let reach=size*(1.366-.177*abs(i));
      m.at(zero,[0,i*.317,0],()=>{
        m.at(zero,[-.106+.217*r(),0,i*.184],()=>blade(m,dim(col,.718+.42*r()),
          r,{lift:1.513,droop:1.036,width:.181,tear:.384,lobes:1,serrate:.021}),[reach,reach,reach]);
      });
    }
  });
}
function reed(n){
  const r=random(n);
  return prop(m=>{
    const color=seed(r,shadow);
    for(let i=0;i<23;i++){
      const len=.431+.756*r(),b=r()*.42;
      m.at([r()*.371-.18,0,r()*.371-.18],[0,TAU*r(),0],()=>{
        m.like(surface.leaf,()=>m.grid(color,skin,2,9,(u,v)=>
          [(u-.5)*.065*pow(1-v,.505),len*v*(1.51-.903*v)-.029*abs(u-.5),v*b+v*v*.39]));
      });
    }
  });
}
function lily(n){
  const r=random(n);
  return prop(m=>{
    for(let i=0;i<7;i++){
      const x=.25*r()-.125,z=.27*r()-.135,h=.27+.13*r();
      m.curve(0x631d17,paint,[[x,0,z],[x+.033,h*.61,z-.017],[x,h,z]],.004,7,5);
      for(let j=0;j<7;j++)m.at([x,h,z],[0,j*.893,0],()=>{
        m.like(surface.leaf,()=>m.grid(j%3===2?0xff2e12:0xff8411,[.363,.021,.02,.193],3,8,
          (u,v)=>[(u-.5)*.038*sin(v*PI)**.42,.091*v-.057*v*v-.007*abs(u-.5),.047*v]));
      });
      m.round(0xff9823,glow(1.192),[x,h+.014,z],.009,zero,6);
    }
  });
}
export function plants(count=3){
  const kinds={wide:[],dark:[],red:[],grass:[],fern:[],lime:[],star:[],spike:[]};
  for(let i=0;i<count;i++){
    kinds.wide.push(fan(i+787));
    kinds.dark.push(bush(i+823,true));kinds.red.push(bush(i+421));
    kinds.grass.push(reed(i+511));kinds.spike.push(bush(i+34,false,true));
    kinds.fern.push(fern(i+214,false));kinds.lime.push(fern(i+615,true));kinds.star.push(lily(i+743));
  }
  const green=(s,r,kind,p,height,angle=TAU*r(),sway=0)=>{
    const group=seed(r,kinds[kind]);
    if(!sway)s.add(group,p,[0,angle,0],height);
    else{
      const phase=r()*TAU;
      s.at(group,({t})=>transform(p,[.641*sway*sin(t*.94+phase),angle,sway*cos(t*.71+phase)],height));
    }
  };
  return green;
}

export function grow(m,points,width,{color=bark,roll=0,segments=26,fine=false,root=true}={}){
  const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  const f=path.computeFrenetFrames(segments,false);
  const v=new T.Vector3();
  const kind=root?surface.wood:surface.leaf;
  const rings=Array.from({length:segments+1},(_,k)=>path.getPointAt(k/segments));
  m.like(kind,()=>{
    m.grid(color,root?[.409,.029,.05,0]:cloth,fine?17:9,segments,(a,b,i,j)=>{
      const theta=a*TAU+roll*b;
      const r=(typeof width==='number'?width:width(b))*(1+.097*sin(theta*6+2*b)+.048*cos(theta*4-b*1.341));
      return v.copy(rings[j]).addScaledVector(f.normals[j],cos(theta)*r)
        .addScaledVector(f.binormals[j],sin(theta)*r).toArray();
    },(c,p,n,i)=>c.clone().multiplyScalar(.72+.773*clamp(n.y*.862+.354)));
  });
}
export function tree(n,scarlet=false){
  const r=random(n),tint=scarlet?0x5a231d:0x382523;
  return prop(m=>{
    let x=(r()-.5)*2,z=(r()-.5)*2;
    grow(m,[[0,-.5,0],[.07,.6,.11],[0,2.86,.31],[x*.39,4.36,.267],[x,6.3,z*.6],[x*2,8.28,z]],
      k=>.136+.32*(1-k)+.35*pow(1-k,12),{color:tint,fine:true,roll:1.738});
    for(let i=0;i<14;i++){
      const a=TAU*(i+r()*.61)/14,b=.514+1.62*r(),c=sin(a),d=cos(a);
      const h=1.881+1.721*r(),k=.097+.177*r();
      grow(m,[[0,-.381,0],[b*c,-.017,b*d],[b*c*.861,.471+r()*.446,b*d*.742],
        [.49*c+.031,1.27+.811*r(),.517*d+.164],[.316*c,h,.293*d+.301],[.068,h*1.31,.266]],
        t=>k*(.38+.67*sin(t*PI)),{color:tint,roll:2,segments:15});
      if(i%3===0){
        const h=2.941+r()*1.37;
        grow(m,[[.04,h,.231],[c*.869,h+.587,d*.94],[c*1.677,h+1.846,d*1.7],
          [c*2.76,h+1.921+r()*1.339,d*2.61]],v=>.241*(1.029-v),{color:tint,segments:15});
      }
    }
    for(let i=0;i<8;i++){
      const a=r()*TAU,start=.937+r()*3.11;
      const group=[];
      for(let k=0;k<=15;k++){
        const h=k*.212+start;
        const d=.419+.326*Math.exp(-h);
        group.push([.045+sin(a+.098*k)*d+Math.max(0,h-3.36)*.238*x,h,.214+d*cos(a+.098*k)]);
      }
      grow(m,group,.021+.05*r(),{color:i%2?0x551b15:moss,segments:18});
    }
  });
}
export function curtain(n,h=6){
  const r=random(n);
  return prop(m=>{
    for(let i=0;i<11;i++){
      const a=r()*1.376,x=r()*1.326,z=r()*.671,H=h*(.257+.74*r());
      grow(m,[[x,h,z],[x+.17*sin(a),h-H*.561,z+.136],[x+.141*cos(a),h-H*.819,z-.01],[x+.014,h-H,z+.214]],
        k=>(.011*k+.023)*(.093+1-k),{color:i%3===0?0x741814:0x48382d,segments:11});
      if(i%2)for(let j=0;j<7;j++){
        m.at([x+.17*sin(a),h-H*.521-j*.086,z+.14],[0,j*2.061,0],()=>{
          blade(m,seed(r,i%3===0?reds:shadow),r,{lift:.092,droop:.637,width:.236});
        },[.19,.19,.19]);
      }
    }
  });
}
