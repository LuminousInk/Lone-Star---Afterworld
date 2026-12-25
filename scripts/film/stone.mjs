import {T,prop,transform,PI,TAU,cos,sin,sides,random,surface,dim,steel,brass,blackIron,
  metal,copper,paint,cloth,worn,rubber,leather,glow,lampAt} from './soundstage.mjs';

export const chalk=0xc6ac86,clay=0x91765d,sand=0xd1af85,limestone=0xa48e74,ash=0x403d37;
export function slab(m,profile,c=chalk,depth=.17,bevel=.032){
  const path=new T.Shape(profile.map(([x,y])=>new T.Vector2(x,y)));
  const g=new T.ExtrudeGeometry(path,{steps:1,depth,bevelEnabled:!!bevel,
    bevelSegments:1,bevelSize:bevel,bevelThickness:bevel});
  m.like(surface.rock,()=>m.put(g,c,cloth));
}
export function arch(m,x,y,z,r,thick=.19,c=chalk,n=19,d=.12){
  m.like(surface.rock,()=>{
    for(let j=0;j<n;j++){
      const phi=PI*(j+.5)/n,W=(r+thick*.5)*PI/n;
      m.box(dim(c,.83+.17*cos(37.13*j)),cloth,[x+r*cos(phi),y+r*sin(phi),z],
        [W-.018,thick+(j===n>>1?.13:0),d],[0,0,phi-PI*.5]);
    }
  });
}
export function stoneWall(m,w,h,step=.322,seed=81,shade=chalk){
  const rand=random(seed),rows=Math.floor(h/step);
  const k=h/rows;
  m.box(dim(shade,.34),cloth,[0,.499*h,-.31],[w-.008,h,.58]);
  m.like(surface.rock,()=>{
    for(let j=0;j<rows;j++){
      let x=-w*.5;
      while(x<w*.5-.00001){
        const width=Math.min(w*.5-x,(1.108+rand()*2.329)*step);
        const depth=.061+rand()*.098;
        if(width>.017)m.box(dim(shade,.671+.469*rand()),cloth,[x+width*.5,(j+.5)*k,-.027],
          [width-.011,k*(.94+rand()*.043),depth],[.022*rand(),.014*rand(),.024*rand()-.012]);
        x+=width;
      }
    }
  });
}
export function column(m,x,y,z,r,h,c=chalk){
  m.at([x,y,z],[0,0,0],()=>{
    m.like(surface.rock,()=>{
      for(const [a,b,R,Q] of [[.016,.047,1.4,1.4],[.047,.108,1.23,1.23],
        [.108,.148,1.46,1.16],[.149,.861,.996,.841],[.859,.89,1.01,1.13],
        [.89,.95,1.03,1.486],[.959,.976,1.47,1.47]])
        m.tube(c,cloth,[0,h*a,0],[0,h*b,0],r*R,r*Q,16);
      for(let j of [0,.98])m.box(c,cloth,[0,h*(j+.017),0],[3.33*r,.037*h,3.33*r]);
      for(let i=0;i<11;i++){
        const q=TAU*i/11;
        m.tube(c,cloth,[sin(q)*.977*r,.143*h,cos(q)*.977*r],[sin(q)*.826*r,h*.858,cos(q)*.826*r],.107*r,.084*r,6);
      }
    });
  });
}
export function barred(m,x,y,z,w,h){
  m.at([x,y,z],[0,0,0],()=>{
    m.box(0x201c18,rubber,[0,h*.5,0],[w,h,.123]);
    for(let j=0;j<6;j++){
      m.box(j===1||j===4?0xd77827:0xb46325,glow(.98),[(j-2.5)*w*.149,h*.472,.068],
        [w*.139,h*.87,.036]);
    }
    for(let j=-3;j<=3;j++)m.box(blackIron,metal,[j*w*.15,h*.5,.124],[.043,h,.068]);
    for(let j=1;j<4;j++)m.box(blackIron,metal,[0,h*.237*j,.124],[w,.057,.057]);
    for(let side of sides){
      m.box(0x8b6c4a,cloth,[side*(w*.53),.51*h,.132],[.14,h*1.056,.197]);
      m.box(chalk,cloth,[0,(side+1)*.5*h,.163],[w+.25,.116,.252]);
    }
  });
}
export function watchLamps(s,at,yaw=0,temperature=[3.6,1.647,.39],reach=6){
  const model=transform(at,[0,yaw,0]);
  s.at(m=>{
    m.box(ash,worn,[0,-.303,-.162],[.104,.704,.101]);
    m.case(0x4f493c,worn,[0,0,0],[.527,.338,.31],.031);
    m.case(0x261d16,rubber,[0,0,.136],[.487,.311,.101],.031);
    m.box(0xffd09b,glow(6),[0,0,.193],[.426,.242,.009]);
    for(let j=-2;j<=2;j++)m.box(ash,metal,[.082*j,0,.216],[.013,.264,.013]);
    for(let j of sides)m.box(ash,metal,[0,.067*j,.216],[.419,.013,.013]);
  },model);
  s.lamp(lampAt(new T.Vector3(0,0,.43).applyMatrix4(model).toArray(),temperature,reach,.37,1,.9));
}
export function antenna(m,height=12){
  m.tube(blackIron,metal,[0,-3,0],[0,height,0],.061,.021,9);
  for(let j of sides){
    m.tube(steel,metal,[j*.206,0,0],[j*.124,height*.82,0],.042,.024,7);
    for(let i=0;i<19;i++)m.tube(blackIron,metal,[j*.169,height*.043*i,0],[0,height*.043*(i+1),0],.021,.021,6);
  }
  for(let j=0;j<4;j++){
    m.box(blackIron,worn,[0,height-.643*j,0],[.693+j*.54,.052,.042]);
  }
  m.round(0xff230c,glow(5),[0,height+.127,0],.124);
}
