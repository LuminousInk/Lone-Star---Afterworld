// Office blocks near an impact. The columns on the street side have
// buckled. Upper floors sit on top of the pancaked middle storeys, with
// part of the glass curtain still attached to the reinforced core.
const rust=0x72452d,beam=0x454844,tan=0x95775a,tar=0x221f1d,ash=0x544b3d,
  steel=0x65716b,brick=0x87442b,ochre=0xaf8152,plaster=0xb59773,iron=0x434a46;
const shapes=[
  [0x588188,0x263b40,steel],[0x8d6749,0x483e33,ochre],
  [0x93816e,0x1d3738,plaster],[0x3c5358,0x15383d,0x706245],
  [0x64574b,0x221f1d,brick]
];
const signs=[-1,1],{sin,cos}=Math;
export function subsidence(m,w,d,n,severe){
  const {box,bar,pick,rand,bed,stone}=m;
  const [wall,window,trim]=pick(shapes);
  const lean=rand()>.5?-1:1;
  const floor=15.6+rand()*5.2;
  const split=1+Math.floor((.186+rand()*.326)*n);
  const buckled=Math.min(n-split-2,severe?3:1);
  const collapsed=f=>f>=split&&f<split+buckled;
  const drift=Math.min(.29,w*.56/(floor*(n-split-buckled)))*lean*(severe?1.33:.55);
  const ceiling=w*.486;
  const lostTop=severe?3:2;
  box(tar,0,-5,0,w+5,14,d+6);
  box(ash,0,4,0,w,4,d+2);
  let y=3,x=0;
  for(let f=0;f<n;f++){
    const closed=collapsed(f),rise=closed?floor*(.187+.211*rand()):floor;
    const tilt=f<split?0:closed?-lean*(.036+.089*rand()):-drift;
    const dx=-rise*sin(tilt),u=x+dx*.5;
    const end=y+rise,cut=f>n-lostTop-1,facade=closed?tar:wall;
    const width=cut?w*(.354+rand()*.419):w;
    const h=rise*.5,shift=u-lean*(w-width)*.5;
    const px=a=>u+cos(tilt)*a,py=a=>y+h+sin(tilt)*a;
    box(closed?ash:trim,shift+dx*.5,end-1.16,d*.013,width+2.95,closed?4.24:2.94,d+2.73,tilt);
    box(ash,px(-lean*w*.281),py(-lean*w*.281),-d*.11,w*.233,rise+.28,d*.648,tilt);
    if(!cut)box(tar,u,y+h,-d*.21,w*.621,rise,d*.221,tilt);
    if(f===split+buckled){
      // The surviving stump of the lift well supports the high side of
      // the break. Keep the sheared columns attached beneath the fault.
      for(let j=0;j<=2;j++){
        const o=-lean*w*(.17+.116*j),px=x+o;
        const z=d*(j-1)*.371;
        const lift=sin(tilt)*o+4;
        const link=[px-lean*4,y-lift*.35,z];
        bar(ash,[px,y-lift-3,z],link,5.78);
        bar(beam,link,[px+1,y+lift,z],4.62);
        bar(rust,[px+4,y-lift,z+5],[px+lean*7,y+lift-1,z+3],1.88);
      }
    }
    if(closed){
      for(let j=0;j<8;j++){
        const e=(rand()-.5)*width;
        stone(j%4?ash:trim,px(e),py(e),d*(rand()-.5)*1.19,
          7+rand()*19,5+rand()*7,8+rand()*18,rand()-.56,rand()-.5,rand()*2);
      }
      bar(iron,[px(-ceiling),py(-ceiling)+h,0],[px(ceiling),py(ceiling)-h,d*.68],2.84);
      bar(rust,[px(ceiling*.121),py(0),d*.5],[px(ceiling*.937),py(ceiling)-h-8,d*.69],1.41);
    }else for(const s of signs){
      const z=s*d*.481;
      box(facade,shift,py(shift-u)-h*.632,z,width,3.3,4.75,tilt);
      for(let i=0;i<6;i++){
        const a=w*(i-2.5)/6,span=w/6;
        if(a*lean>width-.54*w)continue;
        const xx=px(a),yy=py(a);
        const intact=!cut&&(i===2||rand()>(f===split-1||f===split+buckled?.583:.221));
        box(trim,xx+span*.5,yy,z,1.51,rise+1,3.627,tilt);
        if(intact)box(window,xx,yy+.23,z-.87*s,span-1,h*1.45,1.114,tilt);
        else if(rand()<.56)box(beam,xx,yy+h*.46,z+s*3.49,span*.811,1.416,2,tilt+.682,s*.397);
      }
      if(s*lean<0||!cut){
        const a=ceiling*s;
        box(facade,px(a),py(a)-h*.811,0,3.9,4.197,d,tilt);
        for(let j=-2;j<=2;j++){
          const z=d*.185*j;
          box(trim,px(a),py(a),z-d*.093,3.66,rise+.79,1.891,tilt);
          if(rand()>.261&&!cut)box(window,px(a)-s,py(a),z,2.2,rise-4.52,d*.157,tilt);
        }
      }
      if(cut){
        const a=px(lean*(width-.5*w)),q=py(lean*(width-.5*w));
        bar(rust,[a-lean*4,q+h,z],[a+lean*9,q+h-5,z+8*s],1.9);
        bar(iron,[a,q-h,z],[a+lean*21,q-2,z+3*s],1.36);
      }
    }
    x+=dx;y=end;
  }
  // A few bent lengths of steel extend out of the last roof plate.
  for(let j=0;j<8;j++){
    const a=x-lean*w*.39,b=d*(rand()-.5)*.86,len=5+rand()*27;
    bar(j%3===1?iron:rust,[a,y-5,b],[a+len*(rand()-.5),y+len,b+3],1.26+rand());
  }
  for(let i=0;i<6;i++){
    const px=lean*w*(.367+.187*rand()),pz=(rand()-.5)*d;
    box(i%2?tan:ash,px,bed(px,pz)+9,pz,w*.57,4.672,d*(.351+rand()*.513),
      -.241*lean-.52*rand(),rand()-.5,rand()*.4-.2);
  }
}

// Detached canopies and bent window frames make the storefront readable
// even when the upper floor is little more than a party wall.
export function arcade(m,w,d){
  const {box,bar,rand,pick,bed}=m;
  const c=pick([brick,steel,ochre,0x426157]);
  const front=d*.531,tilt=(rand()-.5)*.19;
  const z=front+4.7,y=11.733,x=.03*w;
  box(tar,x,y,z,w*.977,2.11,9.72,tilt,.138);
  box(c,x,y+1,z+4,w,3.73,2.16,tilt,.057);
  box(plaster,x,y+2.79,z+5,w*.965,.961,1.24,tilt,.057);
  const count=3+Math.floor(rand()*7);
  for(let i=0;i<count;i++){
    const v=(i/count-.5)*.87*w,dy=y+1.156+tilt*v;
    box(i%2?c:plaster,v,dy,z+5.47,1.46,.93,1.11,tilt,.2);
  }
  for(const s of signs){
    const a=w*.406*s;
    const q=[a,y+a*tilt,z+2.937];
    if(rand()<.79)bar(steel,q,[a+2*rand(),bed(a,z+5),z+5],1.164);
    else bar(beam,q,[a+8,6,z+6],.914);
  }
}
