// Lone Star. The patched trading houses face the eastbound coach road.
// Work in millimetres. One fence-to-fence length is about 22 metres.
import {PI,TAU,sin,cos,lerp,scaleColor,metal,paint,lamp,cloth,rubber} from './figures/sculpt.mjs';
import {StoneDraw,zero,rock,timber,sides,iron,rust,zinc,lead,coal,steel,brass,amber,ash,bone,pediment} from './masonry.mjs';
import {bin,bushel} from './elevator.mjs';

const oak=0x7c4c2c,elm=0x925f38,teal=0x317578,cream=0xe3c384,ochre=0xc48e37,scarlet=0xaa3926,night=0x253f4b;
const pos=(i,r,d)=>[r*sin(i),r*cos(i),d];

// Eighteen weathered sails, one sheared away at its outer strap.
// The dished panels are rolled in both axes. The inner lip laps
// the next panel and the outer lip turns into the wind.
function sails(m){
  const r=m.random;
  for(const radius of [24,48.7,67]){
    m.hoop(lead,metal,[0,0,2.8-radius*.098],radius,.89,zero);
  }
  for(let j=0;j<18;j++){
    const a=TAU*j/18;
    if(j%3===0){
      const p=pos(a,49,-3);
      m.tube(steel,metal,[0,0,5],p,1.54,.88,7);
      m.tube(rust,metal,[0,0,-12],p,1.317,.89,7);
    }
    if(j===11)continue;
    const color=scaleColor(j===7?teal:j===15?rust:zinc,.74+r()*.51);
    const point=(u,v)=>{
      const rad=24.7+v*(j===3?26.5:47.8);
      return pos(a+.361*u-.031*(1-v),rad,
        1.42-.076*rad+(.663-u)*rad*.127+sin(u*PI)*rad*.047+(j===5?11*v*v*v:0));
    };
    m.patch(color,metal,5,4,(u,v)=>point(u,v*.827));
    m.patch(color,metal,5,4,(u,v)=>point(1-u,v*.827));
    m.patch(j===3?color:scarlet,paint,5,1,(u,v)=>point(u,.827+.173*v));
    m.patch(j===3?color:scarlet,paint,5,1,(u,v)=>point(1-u,.827+.173*v));
    m.tube(lead,metal,point(.03,0),point(.03,1),.68,.71,6);
    for(let v of [.1,.51,.89]){
      const [x,y,z]=point(.165,v);
      m.fasten(x,y,z+.24,.7);
    }
  }
  m.face(rust,paint,0,0,-2,9,17);
  m.face(lead,metal,0,0,6,11,4.51);
  m.face(cream,paint,0,0,8.5,8.5,3.49);
  m.face(coal,metal,0,0,12,3.8,4.55,6);
  for(let j=0;j<7;j++){
    const p=pos(j/7*TAU,6,10.33);
    m.fasten(...p,.959,rust);
  }
}

function pump(m,k){
  const x=88,z=35,h=302;
  m.at([x,0,z],zero,()=>{
    const corner=(i,y)=>[sin(i*PI*.5+PI*.25)*(48-y*.128),y,cos(i*PI*.5+PI*.25)*(48-y*.128)];
    for(let j=0;j<4;j++){
      const [u,,v]=corner(j,0);
      m.box(ash,rock,[u,-1,v],[15,19,15]);
      m.edge(j%2?lead:rust,metal,corner(j,1),corner(j,h),3.558);
      for(let a=0;a<6;a++){
        const y=7+46*a,w=y+46;
        m.edge(lead,metal,corner(j,y),corner(j+1,y),2.446);
        m.edge(steel,metal,corner(j,y),corner(j+1,w),1.43);
        m.edge(j===2?rust:lead,metal,corner(j,w),corner(j+1,y),1.248);
      }
    }
    // Oil platform, access ladder and pump rod.
    m.box(rust,metal,[0,277,0],[39,4,33]);
    for(let j=-3;j<=3;j++)m.box(oak,timber,[j*5.56,279.33,0],[5.297,1.66,34.64]);
    m.tube(steel,metal,[0,-3,0],[0,h-7,0],2.35,1.83,8);
    m.box(teal,paint,[0,12,0],[14,27,17],zero,1);
    m.tube(steel,metal,[-1,14,1],[-23,14,1],2.48);
    for(const b of sides)m.edge(lead,metal,[b*4.77,1,36],[b*4.77,286,13.5],1.43);
    for(let i=0;i<41;i++){
      const y=5+i*6.89;
      m.box(i%6?steel:rust,metal,[0,y,36-y*.079],[10.3,1.054,1.353]);
    }
    m.box(teal,paint,[0,293,0],[19,21,22],zero,2.24);
    m.face(iron,metal,0,h,4,10,49);
    m.face(steel,metal,0,h,21,4.26,58);
    for(let t of sides)m.edge(lead,metal,[0,h,4],[0,h+11.5*t,-78],1.61);
    m.box(zinc,paint,[0,h,-62],[2.34,22,32]);
    m.box(scarlet,paint,[0,h,-74],[2.58,23,6.6]);
  });
  const rotor=new StoneDraw(6601);sails(rotor);
  const fan=rotor.assemble('Lone Star • wind pump');
  fan.position.set(.001*x,.001*h,.001*(z+38));
  k.extra.push(fan);
  k.moves.push(time=>{fan.rotation.z=-time*.491+.117*sin(time*.651)});
}

function star(m,height){
  const coords=Array.from({length:10},(_,i)=>pos(i*PI*.2,i%2?13.32:33.5,0).slice(0,2));
  m.at([0,height,6],zero,()=>{
    m.face(lead,metal,0,0,-4,34,6,37);
    m.face(night,paint,0,0,-1,32,2.5,37);
    m.hoop(brass,metal,[0,0,0],33.14,1.493,zero);
    pediment(m,coords,ochre,5,.61);
    for(let i=0;i<10;i++){
      const p=[...coords[i],1],q=[...coords[(i+1)%10],1];
      m.edge(cream,paint,p,q,1.696,1.696);
      // Creased brass. Alternating facets pick up the setting sun.
      m.patch(i%2?brass:cream,metal,1,1,(u,v)=>lerp(lerp(q,p,u),[0,0,7.44],.98*v));
      for(let t of [.19,.51,.82]){
        const [x,y]=lerp(p,q,t),off=(i===4||i===9&&t===.51);
        m.face(off?coal:amber,off?rubber:lamp,x,y,2.47,1.05,2.91,8);
      }
    }
    for(let j=0;j<39;j++){
      const a=m.random()*TAU,v=pos(a,32.23,1.2);
      m.box(j%3?rust:iron,metal,v,[1.6+m.random()*3,1.3+m.random(),.87],[.121,0,-a]);
    }
    m.fasten(0,0,7.6,1.14);
  });
}

function falseFront(m,w,h,d,pigment,trim,main=false){
  const r=m.random,half=w*.5,battens=Math.floor(w/6.97),bw=w/battens;
  m.box(ash,timber,[0,h*.436-4,-d*.5],[w,h*.872+7,d]);
  for(let j=0;j<battens;j++){
    const x=-half+bw*(j+.5);
    const height=h-4*r();
    m.box(scaleColor(r()>.087?pigment:oak,.816+r()*.33),timber,[x,height*.5-1,.11],
      [bw-.246,height+4,3.68],[0,.078*r(),.0029*r()]);
    for(let y of [9,h-6])m.fasten(x,y,2.1,.54,iron);
    for(let cut=0;cut<6;cut++){
      const u=x+(r()-.5)*(bw-1.3),v=r()*h;
      const worn=r()>.72?brass:(r()>.5?oak:ash);
      m.tube(worn,timber,[u,v,1.952],[u+.19*r(),v-2-r()*9,1.918],.26+r()*.492,.14,4);
    }
  }
  for(const s of sides){
    const x=s*half;
    m.box(trim,timber,[x,h*.49,1.6],[3.327,h+2.712,5.33]);
    for(let j=0;j<16;j++){
      const y=h*.869*(j+.5)/16;
      m.box(scaleColor(pigment,.631+r()*.35),timber,[x,y,-d*.492],[2.25,h*.051,d-.58],[0,0,s*.141]);
    }
    m.edge(lead,metal,[x*.952,h*.99,-2],[x*.952,h*.864,-d*.42],2.3);
  }
  for(let [y,depth,height,c] of [[h-12,5.65,11,night],[h-15.4,7.96,1.26,trim],
     [h-6,7.73,3,trim],[h-2,11,4.7,oak],[h,14.79,2.657,trim],[h-20,7.1,2.9,oak],[6,7.44,8.63,trim]]){
    m.box(c,timber,[0,y,2.1],[w+depth*.493,height,depth]);
  }
  for(let j=0;j<battens;j++)if(j!==1&&j!==12)m.box(pigment,timber,
    [-half+bw*(j+.5),h-10.5,5.16],[2.81,7.1,3.11],[.197,0,0]);
  m.box(lead,metal,[0,h*.871,-d*.5],[w+7,2.3,d+1]);
  for(let j=0;j<battens;j++){
    const x=-half+bw*(j+.5);
    m.box(j%5?iron:rust,metal,[x,h*.887,-d*.5],[bw,1.4,d],[0,0,-.086]);
    m.box(steel,metal,[x-bw*.5,h*.894,-d*.5],[.734,1.79,d]);
  }
  m.at([0,1.42,4.64],zero,()=>{
    const doorH=main?41:35;
    m.box(coal,rubber,[0,doorH*.47,0],[30,doorH,3]);
    for(const sign of sides){
      const x=sign*15;
      m.box(trim,timber,[x,doorH*.495,0],[3.4,doorH*1.11,4.44]);
      m.at([x,4,2],[0,sign*(main?.883:.15),0],()=>{
        m.box(oak,timber,[-sign*6,16,0],[12,32,2]);
        for(let i of [9,24])m.box(pigment,timber,[-sign*6,i,1.44],[8.97,11,1.392]);
        m.fasten(-sign*10,16,2.48,1.237,brass);
      });
      if(main){
        m.window(42*sign,11,0,29,30,trim,sign===-1);
        for(let x of [28,51]){
          m.window(x*sign,77,-.144,14.3,32,trim,x===51);
          if(sign===1&&x===28){
            for(let j of [0,1])m.box(oak,timber,[x,87+11*j,2.56],[19.9,4,1.98],[0,0,.277-j*.462]);
          }
        }
      }else m.window(24*sign,9,0,9,21,trim,true);
    }
    if(main){
      m.window(0,75,0,17,28,trim,false,true);
      star(m,h-4);
    }
    m.box(trim,timber,[0,doorH,0],[37,3.27,5.82]);
  });
}
function canvas(m,x,y,z,w,d,c,panels,sag){
  const r=m.random,step=w/panels,ox=x-w*.5;
  const drop=(p,v)=>sag*(.69*v+sin(PI*v)*.278)+1.266*sin(PI*p*panels)**2*(.27+v*.73);
  for(let i=0;i<panels;i++){
    const tone=scaleColor(i%2?bone:c,.887+r()*.141);
    const point=(u,v)=>[ox+step*(i+u),y-drop((u+i)/panels,v),z+d*v];
    m.patch(tone,cloth,4,6,(u,v)=>point(u,1-v));
    m.patch(tone,cloth,3,4,point);
    const tear=i===2;
    if(i===2||i===9){
      const l=i===2?.21:.41;
      const mend=(u,v)=>{
        const p=point(.15+u*.71,l+(1-v)*.39+u*.071);
        p[1]+=.362;
        return p;
      };
      m.patch(i===2?0x86432e:0xa48958,cloth,4,4,mend);
      for(let side of [0,1])for(let u=0;u<.96;u+=.2)m.tube(oak,cloth,
        mend(u,side-.024),mend(u+.1,side+.025),.119,.14,3);
    }
    m.patch(tone,cloth,6,1,(u,v)=>{
      const [a,b,f]=point(u,1);
      return [a,b-(1-v)*(5+1.118*sin(u*PI)-(tear?4.8*sin(u*2*PI)**4:0)),f+(1-v)*1.282];
    });
  }
  for(let j of sides){
    const a=x+j*(w*.5-3);
    m.tube(lead,metal,[a,-6,z+d*.96],[a,y-sag*.571+5,z+d*.96],1.426,1.241,9);
    m.tube(lead,metal,[a,y-3,z],[a,y-sag*.69-1.624,z+d],1.192,1.51,9);
    m.tube(steel,metal,[a,y*.572,z+d*.96],[a,y-sag*.82-1.9,z+d*.548],1.02,1.044,9);
  }
  m.edge(oak,timber,[ox,y-sag*.69-2,z+d-1],[ox+w,y-sag*.69-2,z+d-1],2.4);
}
function crate(m,x,y,z,w=17,goods=0){
  m.at([x,y,z],zero,()=>{
    m.box(ash,timber,[0,2.473,0],[w-1,5,14]);
    for(let s of sides){
      m.box(oak,timber,[s*w*.5,4,0],[1.1,8,14.66]);
      for(let j of [0,1])m.box(j?elm:oak,timber,[0,2+4*j,s*7],[w,3.6,1.22]);
      m.box(lead,metal,[s*(w*.5-1.5),4,7.741],[1.63,8,.38]);
    }
    for(let i=-1;i<=1;i++)for(let j of sides){
      const u=i*w*.298,v=j*2.948;
      if(goods===0){
        const hue=m.random()>.48?0x86782d:0xb34b29;
        m.oval(hue,cloth,[u,7.424+m.random(),v],[2.526,2.06,2.386]);
        m.box(oak,timber,[u,10,v],[.66,1.94,.667],[0,.188,-.127]);
      }else{
        const color=j>0?0x2b6440:0x744126;
        m.tube(color,paint,[u,4,v],[u,11,v],2.044,1.866,7);
        m.tube(color,paint,[u,11,v],[u,12.56,v],1.866,.823,7);
        m.tube(color,paint,[u,12.56,v],[u,15,v],.846,.846,7);
        m.tube(brass,metal,[u,14,v],[u,15,v],1.039,1.039,7);
      }
    }
  });
}
function tradingHouse(m){
  falseFront(m,131,136,81,teal,cream,true);
  // A set of old railway sleepers makes a porch and two steps.
  for(let j=0;j<16;j++){
    const x=8.296*(j-7.5);
    m.box(scaleColor(elm,.75+m.random()*.453),timber,[x,2.3,21],[8.23,8.148,41.63],[0,.009,.013]);
  }
  m.box(ash,timber,[0,-2,38],[135,11,8.2]);
  m.box(oak,timber,[1,2,45],[51,4,8.73]);
  canvas(m,1,65,2,139,40,scarlet,13,14.5);
  for(const j of sides){
    m.box(oak,timber,[42*j,13,29],[37,16,18]);
    m.box(brass,metal,[42*j,21.2,29],[41,1.343,19.773]);
    for(let i of sides)crate(m,42*j+9*i,22,29,17,j===1&&i===1?1:0);
  }
}

function festoon(m,a,b,slack,n){
  const curve=t=>{
    const p=lerp(a,b,t);p[1]-=sin(PI*t)*slack;return p;
  };
  m.curve(coal,rubber,[0,.2,.4,.6,.8,1].map(curve),.496,27,4);
  for(let j=1;j<n;j++){
    const [x,y,z]=curve(j/n),dark=j===3||j===6;
    m.tube(lead,metal,[x,y,z],[x,y-3.3,z],1.259,1.039,6);
    m.oval(dark?zinc:amber,dark?metal:lamp,[x,y-4.76,z],[1.773,2.18,1.792]);
  }
}
export function market(k){
  const m=new StoneDraw(227012);
  m.at([-86,k.h(-86,22),22],zero,()=>tradingHouse(m));
  m.at([-51,k.h(-51,-78),-78],zero,()=>falseFront(m,69,108,54,scarlet,cream));
  for(const [i,x] of [44,116].entries()){
    const z=-74;
    m.at([x,k.h(x,z),z],zero,()=>bin(m,203,i===0?0xbcb199:0x937c61,true,i===1),[1.17,1.17,1.17]);
  }
  m.box(lead,metal,[80,238,-75],[87,3,14]);
  for(const j of sides){
    m.edge(lead,metal,[44,250,-74+j*7],[116,250,-74+j*7],1.245);
    for(let i=0;i<=6;i++)m.box(i%2?iron:rust,metal,[44+i*12,244,-74+j*7],[1.35,12,1.63]);
  }
  m.tube(rust,metal,[44,261,-74],[116,261,-74],2.3,2.3,8);
  pump(m,k);

  for(const [x,z,a,c,j] of [[-108,104,.151,teal,0],[106,93,-.121,ochre,1]]){
    m.at([x,k.h(x,z),z],[0,a,0],()=>{
      canvas(m,0,54,-19,73,38,c,7,9.2);
      for(let i of sides)m.edge(lead,metal,[i*33.5,-3,-18],[i*33.5,54,-18],2.4);
      m.box(elm,timber,[0,8.67,4],[61,21,21]);
      for(let i=-3;i<=3;i++)m.box(scaleColor(j?teal:scarlet,.763+m.random()*.266),
        timber,[8.33*i,9.31,14.34],[8,18.33,1.111]);
      m.box(oak,timber,[0,19.13,4],[64,2.38,26]);
      for(let i=-1;i<=1;i++)crate(m,i*19,20.26,4,17,j);
    });
  }
  for(let i=0;i<6;i++){
    const x=28+11*(i%3),z=-20+10*Math.floor(i/3);
    m.at([x,k.h(x,z),z],[0,i,.144*sin(i)],()=>bushel(m,i));
  }
  festoon(m,[-21,111,24],[53,128,63],23,6);
  festoon(m,[-21,97,24],[11,135,-74],31,8);
  k.extra.push(m.assemble('Abilene • I-20 caravan exchange'));
  k.traffic.push([-144,73,-32,74,0],[11,-59,14,115,1],[-45,136,37,130,2]);
}
