// A complete fan of independently curved primary and trailing feathers.
// Split barbs, spotted ends and shafts are built as geometry, not cutouts.
import {T,PI,TAU,cos,sin,both,abs,exp,pointAt,cloth,rubber,leather,metal,hide,satin,bronze,brass,iron,edge,coffee,
  leatherRed,black,bone,ivory,wine,oxblood,gold,steel,tar} from './forge.mjs';

function quill(k,length,width,sway,curve,dark=false,seed=0){
  const n=k.fine?38:13,m=k.fine?10:4;
  const ground=new T.Color(dark?0x231a18:0xccae81),inside=new T.Color(dark?0x413029:0xeee3c8);
  const tip=new T.Color(dark?0x160f14:0x383140);
  const cuts=[.31+.49*k.rnd(),.12+.5*k.rnd(),.65+.26*k.rnd()];
  const spine=t=>[sway*(t**1.53)+.32*sin(t*3.94),t*length,curve*t*t+1.15*sin(PI*t)];
  const surface=(u,t)=>{
    const side=u*2-1,y=Math.min(1,Math.max(0,t));
    const cut=cuts.reduce((s,z,i)=>s+((i===1?side>0:side<0)?0:.58*exp(-(((t-z)*m*6)**2))),0);
    const fringe=.045*cos(t*133+side*79)+.025*sin(t*92+seed);
    const profile=Math.pow(Math.max(.00015,sin(PI*y**1.19)),.62)*(1-.16*t);
    const x=width*profile*side*(1-cut+fringe);
    const a=spine(y);
    return [a[0]+x,a[1]+abs(x)*.58,a[2]-.31*abs(x)+.17*sin(side*3+t*7)];
  };
  k.sheet(bone,cloth,m,n,surface,(_,u,t)=>{
    const dx=(u-.5)*2,shadow=.81+.14*cos(dx*PI*2)+.13*cos((t-.02*abs(dx))*72);
    const speck=exp(-((abs(dx)-.44)**2)/.038)*Math.pow(.52+.51*sin((t-abs(dx)*.022)*58),2);
    const mark=Math.max(T.MathUtils.smoothstep(t-.028*abs(dx),.69,.89),T.MathUtils.smoothstep(t,.43,.64)*speck);
    return ground.clone().lerp(inside,.27+.21*dx+.28*sin(t*PI)).lerp(tip,mark).lerp(new T.Color(0x18121b),T.MathUtils.smoothstep(t,.54,.74)*speck*.91).multiplyScalar(shadow);
  });
  const points=[0,.19,.48,.72,.94,1].map(t=>pointAt(spine(t),0,0,.108));
  k.sweep(dark?coffee:0x926e4b,hide,points,[.18,.15,.095,.074,.039,.014],1,12,5);
  if(k.fine)for(const s of both)for(let i=0;i<7;i++){
    const t=.23+i*.105+.023*k.rnd(),q=surface(s>0?1:0,t);
    const a=surface(.5+s*.19,t-.022),p=[q[0]+s*.61*k.rnd(),q[1]+.87,q[2]+.16];
    k.tube(i%3?dark?0x34242a:0xe5cea0:coffee,cloth,a,p,.049,.012,4);
  }
}

export function fan(k){
  for(let i=-8;i<=8;i++){
    const t=i/8,a=t*1.55;
    const x=8*sin(a),y=3+5.6*cos(a),z=5.83-5.97*abs(t)**1.6;
    k.at([x,y,z],[0,t*.63,-a],()=>{
      // Rear feathers sweep back and frame the silhouette in profile.
      const len=24+5*cos(t*PI)+4*k.rnd();
      if(i%2===0||k.fine)k.at([0,0,-1.45],[-.83-.58*abs(t),.16*t,.01],()=>{
        quill(k,len*1.18,2.34,-t*3.14,-5.62,true,i);
      });
      k.at([0,1,0],[-.26-.29*abs(t),.17*t,.042*sin(41*i)],()=>{
        quill(k,len-2.7*(i%2!==0),1.85+.59*k.rnd(),t*1.82+2*(k.rnd()-.5),-3.2+1.94*k.rnd(),false,i);
        k.tube(coffee,leather,[0,-1.3,0],[0,4,0],1.06,.65,12);
        for(let j=0;j<7;j++){
          const r=1.11-j*.061;
          k.tube([leatherRed,wine,bone,oxblood,ivory,wine,brass][j],j===6?bronze:cloth,[0,-.66+j*.63,0],[0,-.08+j*.63,0],r,r*.95,12);
        }
      });
    });
  }
  // The temples carry a second, much longer layer of hanging feathers.
  for(const s of both){
    for(let j=0;j<5;j++){
      k.at([s*(8+.48*j),4-j*.71,-1.75*j],[.081,-.11*s*j,-s*(1.76+j*.18)],()=>{
        quill(k,23+3*j,2.38,4.2*s,-4.18,true,j);
      });
    }
    for(const j of [0,1,2]){
      const p=[s*(8+.46*j),.5,-1.56*j];
      const pins=[[p[0],p[1],p[2]],[s*(10+j*1.04),-7,-.29+j*1.12],[s*(10.67+j*.8),-12-2*j,2.2+j*1.67]];
      k.seam(bone,leather,pins,.164);
      const end=pins[2];
      for(let i=0;i<7;i++)k.tube([brass,ivory,redPaint,wine,bone,coffee,brass][i],i%3===0?bronze:cloth,
        pointAt(end,0,.72*i,0),pointAt(end,0,.72*i+.68,0),.57,.54,9);
      k.at(end,[0,.38*s,PI+s*(.09+.22*j)],()=>quill(k,13+j*1.5,1.42,1.8*s,-1.66,j===0,j));
    }
  }
  const points=Array.from({length:23},(_,i)=>{
    const a=(i/22-.5)*PI;return [8.77*sin(a),2.38+5.5*cos(a),6.72*cos(a)];
  });
  k.seam(coffee,hide,points,1.62,32);
  for(const m of both)k.seam(brass,bronze,points.map(p=>pointAt(p,0,.74*m,1.27)),.115,32);
  for(let i=0;i<23;i++)k.stud(i%2?gold:steel,satin,pointAt(points[i],0,0,1.55),i%2?.32:.53);
}
const redPaint=0xb0432d;

// Spherical lenses in threaded brass housings. The mesh stays detailed
// from close side views, including the neck manifold and its retaining clips.
export function respirator(k){
  k.form(0x4a2b21,hide,[
    [-11.88,3.1,3.15,5.07],[-10.6,4.86,4.82,4.45],[-7.5,6.5,7.38,3.78],
    [-4.3,7.04,8.64,3.27],[-1.4,7.41,9.22,2.37],[1.9,7.55,8.35,1.77],[4.68,7.52,7.92,1.07],[6.74,6.8,6.93,.92],[8.79,5.4,5.18,.6]
  ],.84,(p,a)=>{p[2]+=1.48*(cos(a)**8)*exp(-(((p[1]+3.58)/2.45)**2))},48);
  k.oval(0x36231e,hide,[0,1.31,-.62],[8.01,10.95,9.62]);
  for(const j of both){
    k.at([j*3.86,.16,10.52],[.045,j*.258,0],()=>{
      const gasket=[0,0,0];
      k.tube(tar,rubber,[0,0,-2.1],[0,0,.19],3.84,3.97,32);
      k.ring(0x925836,hide,gasket,3.94,.34,1,undefined,36);
      k.tube(0x503324,bronze,[0,0,.12],[0,0,1.04],3.52,3.35,36);
      for(const [z,r] of [[.37,3.55],[.97,3.35],[1.21,2.84]]){
        k.ring(r<3?gold:edge,bronze,[0,0,z],r,.136,1,undefined,36);
      }
      k.oval(0x610517,[.17,.34,.05,.16],[0,0,1.22],[2.88,2.91,.83]);
      k.oval(0x870f21,[.146,.26,.05,.16],[0,0,1.62],[2.38,2.36,.63]);
      k.oval(0xfac1b9,[.09,.31,.04,.64],[-.79,.82,2.159],[.37,.18,.14],[0,0,.68]);
      for(let m=0;m<16;m++){
        const t=TAU*m/16;
        k.stud(m%4?brass:edge,bronze,[3.81*sin(t),3.81*cos(t),.32],m%4?.104:.24);
      }
    },[.879,.879,1]);
    k.seam(leatherRed,leather,[[j*.08,-2,11.79],[j*1.82,-3.19,11.78],[j*4.91,-4.38,9.63],[j*6.76,-5.94,5.43],[j*7.82,-2.5,.05]],.27);
    k.seam(brass,bronze,[[j*.06,-4.2,13.21],[j*2.22,-4.42,13.02],[j*4.69,-6.22,10.39],[j*4.08,-8.29,9.52]],.15);
    k.seam(coffee,leather,[[j*.1,-3.96,13.44],[j*2.33,-4.13,13.18],[j*5.2,-5.29,10.7],[j*6.3,-5.02,8.02]],.23);
    k.stitch([[j*.09,-3.46,13.41],[j*2.21,-3.83,13.17],[j*4.7,-4.68,11.26],[j*6.47,-4.09,8.41]],bone,.064,.56);
    k.stitch([[j*.07,1.93,11.83],[j*1.42,4.05,10.22],[j*3.07,5.04,8.41],[j*7.46,3.2,4.05]],bone,.098,.55);
    k.cable([[j*3.26,-9,8.7],[j*4.96,-13.6,8.92],[j*8.53,-18.6,9.9],
      [j*12.31,-20.2,5.04],[j*11.5,-17.8,-4.8],[j*9.5,-13.15,-10.21]],1.39,black,0x5d4736,.68);
    k.tube(iron,metal,[j*3.3,-7.41,8.7],[j*4.07,-10.94,9.16],1.87,1.81,16);
  }
  k.tube(tar,rubber,[0,-8.01,8.95],[0,-8.51,13.35],3.33,2.7,28);
  for(let i=0;i<6;i++)k.ring(i%2?iron:edge,satin,[0,-8.18-i*.068,10.34+i*.67],3.1-i*.1,.145,1,[.08,0,0]);
  k.oval(black,ebonyTone,[0,-8.48,13.75],[2.41,2.31,.54]);
  for(let i=-2;i<=2;i++)k.plate(steel,metal,[0,-8.51+.69*i,14.25],3.81-.3*abs(i),.2,.37,.068);
  k.cable([[0,-10,11.75],[0,-13.1,12.96],[0,-15.8,10.24],[0,-16.69,5.52]],1.94,black,iron,.82);
}
const ebonyTone=[.387,.16,.27,0];
