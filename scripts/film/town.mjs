// City silhouettes are built floor by floor. A broken bay leaves a slab
// with a bitten corner, exposed columns, drain pipes and lengths of rebar.
import {T,PI,TAU,cos,sin,dim,random,sides,smooth,clamp,prop,transform,surface,
  steel,blackIron,worn,cloth,bright,metal,glow,lampAt,plume} from './soundstage.mjs';
const bone=0x9a896c,iron=0x4b4138,cast=0x3d4141,slate=0x363134,brick=0x75382e;
const pane=[.314,.27,.63,0];
export function tower(seed,levels,aspect=3,power=.033,ruin=.7){
  const r=random(seed);
  const floor=3.86,cols=Math.round(aspect*2.5),height=floor*levels,W=3*cols,D=W*(.6+r()*.44),tr=W*.49;
  const wall=[0x5a5049,0x65544a,0x9b8d79,0x917360,0x4a4441,0x766053][Math.floor(r()*6)];
  const glass=[0x222126,0x2a2d2b,0x1e2426,0x3e342a,0x423d3b][Math.floor(r()*5)];
  const gash=r(),notch=r();
  return prop(m=>{
    const apron=(z,w,y,depth,shade=wall)=>m.box(shade,worn,[0,y,z],[w,.486,depth]);
    const end=(u,v)=>height*(1-ruin*clamp(.1+r()*.125+.41*(u-gash)+.153*sin(14.66*u+v*2.41+seed)));
    const core=height*(1-ruin*.108);
    m.box(slate,worn,[0,core*.47,0],[W*.36,core*1.06,D*.45]);
    for(let i=0;i<levels;i++){
      const y=i*floor;
      const cut=clamp(.23+r()*.3+smooth((i/levels-.63)*3)*.27);
      const h=W*(1-ruin*cut*smooth((i/levels-.73+notch*.12)*3.2));
      m.box(iron,worn,[(h-W)*.28,y,0],[h,.51,D]);
      if(i%6===0 && i/levels<.68)apron(0,W+.88,y-.36,D+1,wall);
    }
    for(let j=0;j<4;j++)m.at([0,0,0],[0,j*PI/2,0],()=>{
      const w=j%2?D:W,z=(j%2?W:D)*.495;
      for(let i=0;i<=cols;i++){
        const x=-w*.49+w*.98*i/cols,top=end(i/cols,j);
        const masonry=(i%3===0||r()<.125)?.697:.41;
        m.box(wall,worn,[x,top*.5,z],[masonry,top,.68]);
        if(i===cols)break;
        const colW=(w-.66)/cols,center=x+colW*.5;
        const gap=.136+.28*ruin*r();
        for(let q=0;q<levels;q++){
          const y=q*floor;
          if(y+floor>top||r()<gap*ruin*1.37)continue;
          const lit=r()<power;
          m.box(lit?(r()>.5?0xffad42:0xffd88a):dim(glass,.55+r()*.87),lit?glow(3):pane,
            [center,y+floor*.5,z-.37],[colW-.16,floor-.19,.286],[0,0,r()<.035?.34:0]);
          if(q%3===0)m.box(wall,worn,[center,y+.72,z],[colW,.79,.47]);
        }
        if(ruin>.31)m.tube(iron,metal,[x,top-.171,z],[x+.692*r(),top+2.51*r(),z-.24],.086);
      }
    });
    if(r()<.64){
      const x=-W*.05,y=core-.3,h=4.2+16*r();
      m.tube(blackIron,worn,[x,y-6,0],[x,y+h,0],.26,.11);
      for(let j=1;j<5;j++){
        const t=j*h*.191;
        m.box(steel,metal,[x,y+t,0],[2.94,.21,.18]);
      }
      m.round(0xe93d22,glow(3),[x,h+y,0],.28);
      for(let j of sides)m.tube(iron,worn,[j*tr*.45,core-.31,1.43],[x,y+h*.731,0],.042);
    }
  },false);
}
export function skyline(s,{z=-164,level=-18,tall=1,seed=317,amount=2,shine=.017,damage=.71}={}){
  const r=random(seed);
  const buildings=Array.from({length:9},(_,i)=>
    tower(seed+i*713,4+i*2,.78+i*.287,shine,.23+damage*r()));
  for(let j=0;j<amount;j++)for(let i=-9;i<=9;i++){
    const x=(i+.19*cos(i*2.17))*21.95*tall+j*8.16;
    const number=Math.floor((.11+.87*r())*9);
    const scale=(.61+.47*r())*tall*(.79+.39*j);
    s.add(buildings[number],[x,level,z-j*38*r()*tall-j*14*tall-7.37*r()],
      [.023*(r()-.5),-.18+r()*.73,r()<.27?.087*(r()-.5):0],scale);
  }
}
export function reunion(s,p,size=1){
  // Three towers, a glass spine and the open lattice above the restaurant.
  s.at(m=>{
    const tarnish=0x87765b,dark=0x353232;
    for(let i=0;i<3;i++){
      const a=i*TAU/3,x=cos(a)*4.16,z=sin(a)*4.16;
      m.tube(tarnish,worn,[x,-8,z],[x,134,z],2.33,2.33,19);
      m.tube(dark,worn,[x*1.07,-8,z*1.07],[x*1.07,136,z*1.07],1.83,1.83);
    }
    for(let j=0;j<9;j++)m.tube(dark,worn,[0,10+j*14,0],[0,11+j*14,0],6.2,6.2);
    m.tube(cast,worn,[0,114,0],[0,132,0],6.4,14.93,30);
    m.tube(dark,worn,[0,130,0],[0,145,0],14.73,13.9,30);
    for(let j=0;j<4;j++)m.tube(tarnish,metal,[0,131+4.18*j,0],[0,132+4.18*j,0],14.36,15.18,30);
    const n=12;
    function knot(i,j){
      const a=TAU*(i+.5*(j%2))/22,phi=PI*(j/n-.5);
      return [cos(a)*cos(phi)*22.3,138.53+sin(phi)*22.3,sin(a)*cos(phi)*22.3];
    }
    for(let j=1;j<n;j++)for(let i=0;i<22;i++){
      if((i<5&&j===8)||(i===6&&j===6))continue;
      const q=knot(i,j);
      for(const b of [knot(i+1,j),knot(i,j-1),knot(i+(j%2?1:-1),j-1)])
        m.tube(0xaaa391,metal,q,b,.215,.215,5);
      if((j*41+i*31)%19===0)m.round(0xffb351,glow(2.76),q,.497,undefined,8);
    }
    m.tube(steel,worn,[0,139,0],[0,165,0],.56,.18);
    m.round(0xfd3a17,glow(5),[0,165,0],.591);
  },transform(p,[0,.38,0],size));
}
export function smokeStacks(s,seed=177,rows=6,{z=-80,y=0,width=78,height=26,c=[.073,.066,.06],gust=.68}={}){
  const r=random(seed);
  for(let k=0;k<rows;k++){
    const x=(r()-.5)*width,start=z+14*r(),h=height*(.47+r()*.82);
    const wave=51*r();
    const color=c.map(a=>a*(1+r()*.65));
    for(let i=0;i<6;i++){
      const ratio=(i+.18)/5;
      const q=h*(.073+.24*ratio);
      s.smoke(({t})=>plume([x+ratio*h*.49+t*gust*ratio+.061*h*sin(t*.51+i+wave),
        y+ratio*h+1.31*sin(t*.34+wave),start],[q*1.66,q*1.71,q*1.16],color,
        .88*(1.08-.61*ratio),seed+wave+i*16));
    }
  }
}
export function parapet(m,length=48,step=2.3){
  const n=Math.ceil(length/step),d=length/n;
  m.like(surface.rock,()=>{
    m.box(bone,cloth,[0,-.286,0],[length,.63,21.13]);
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*d;
      m.box(i%5?0x645144:0x846752,worn,[x,.443,-9.66],[d-.021,.838,.496]);
      m.box(0x7f7158,worn,[x,.915,-9.66],[d-.007,.14,.527]);
      m.box(0x70533a,worn,[x,.561,-9.36],[d*.868,.123,.079]);
    }
  });
}
