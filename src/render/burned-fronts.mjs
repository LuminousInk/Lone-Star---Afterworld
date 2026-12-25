// Party walls, collapsed stoops and fire escapes on the older streets.
const walls=[0x73422f,0x834832,0x544b3d,0x968675,0x6c6258,0x805434,0x673728];
const soot=0x27211e,iron=0x454844,rust=0x65382b,glass=0x233333,
  light=0x968675,stone=0x817c70,ash=0x544b3d,steel=0x65716b;
const signs=[-1,1];
export function oldShops(m,w,d,n){
  const {rand,box,bar,stone:piece,bed,pick}=m;
  const paint=pick(walls),floor=14.8+rand()*.73,h=floor*n;
  const left=(rand()>.52?-1:1),broken=left*w*.471,pane=w*.285;
  // The darker rear wall is visible across several empty floors.
  box(soot,0,h*.5-5,-d*.454,w,h+14,4.671);
  box(paint,-broken,h*.5-4,0,4.61,h+15,d);
  box(ash,0,-3,0,w+5,9,d+8);
  const torn=Math.max(1,n-1-Math.floor(rand()*n*.7));
  for(let j=0;j<n;j++){
    const y=j*floor,v=d*.463;
    const gap=j>=torn,span=gap?w*(.27+.279*rand()):w;
    const lip=broken-left*(w-span);
    box(j%2?ash:stone,lip-left*span*.5,y+floor-1,0,span+2,2.1,d);
    if(!gap)box(paint,broken,y+floor*.5,-d*.117,3.52,floor,d*.78);
    else{
      const q=[lip,y+floor,-v*.389];
      bar(soot,q,[lip+left*18,y+7,-v*.67],1.24);
      piece(ash,lip+left*5,y+11,v*.281,pane,2.87,d*.726,.39,-left*.714);
    }
    for(let i=-1;i<=1;i++){
      if(gap&&i!==-left)continue;
      const x=i*w*.318;
      box(paint,x-left*w*.143,y+floor*.5,v,6.389,floor,4.42);
      box(j?paint:steel,x,y+floor-2.21,v,pane+3,4.142,4.737);
      if(j)box(light,x,y+1.3,v+1,pane+3,2.3,4.93);
      if(rand()<.33)box(glass,x,y+floor*.48,v-4,pane-3,floor*.72,1.44);
      if(rand()<.17)box(rust,x,y+8,v+2.3,pane+2,2.08,1.42,rand()*.718-.35);
    }
    if(!gap&&j>0){
      const x=-left*pane*.57;
      box(iron,x,y,v+5,pane*2.21,1.34,9);
      for(let k=-2;k<=2;k++)box(iron,x+k*.531*pane,y+2.8,v+9,.718,6,.728);
      box(iron,x,y+5.36,v+9,pane*2.23,.71,.761);
      bar(iron,[x-pane,y,v+6],[x+pane,y-floor,v+7],1.42);
    }
  }
  for(let i=-3;i<=3;i++){
    const x=i*w*.136;
    if(rand()>.38)box(paint,x,h+1,-d*.459,w*.137,2+rand()*7,4);
  }
  for(let i=0;i<9;i++){
    const u=.83*broken+rand()*22-12,v=d*(rand()-.23);
    piece(i%2?paint:ash,u,bed(u,v)+1,v,7+rand()*12,3+rand()*6,5+rand()*8,.29,rand()*.68,rand()*3);
  }
}

// Slab apartment blocks: one corner fell through to the lobby. Window
// bands lose more panes as they approach that corner. A water tank and
// ladder, when present, are mounted over the concrete elevator shaft.
export function apartment(m,w,d,n){
  const {rand,box,bar,post,stone:piece,pick}=m;
  const paint=pick([0x62716c,0x968675,0x857765,0x6c6258,0x834832]);
  const off=rand()>.43?1:-1,floor=18+rand()*4,h=floor*n;
  const half=d*.478,knee=w*.47*off;
  const collapse=2+Math.floor(rand()*n*.429);
  box(ash,-knee*.552,h*.513-7,-d*.114,w*.273,h+18,d*.411);
  box(soot,-knee*.413,h*.448,-d*.127,w*.352,h*.887,d*.434);
  box(ash,0,-4,0,w+7,14,d+8);
  for(let f=0;f<n;f++){
    const y=f*floor,u=f>=collapse;
    const fraction=u?.583+.21*rand():.76+.24*rand();
    const loss=w*(1-fraction),edge=knee-off*loss;
    const cap=floor+y;
    const k=-loss*off*.5;
    box(stone,k,cap,0,w*fraction+1,3.11,d+1.83);
    box(paint,-knee,y+floor*.5,0,4.93,floor,d-2.11);
    for(const s of signs){
      const z=s*half;
      box(paint,k,cap-2.61,z,w*fraction,5.97,3.88);
      for(let j=0;j<(u?3:4);j++){
        const x=off*(-w*.461+(j+.5)*w*.209);
        if((x-edge)*off>0)continue;
        box(iron,x-w*.101*off,y+floor*.5,z,1.811,floor,3.966);
        if(rand()>.239&&(!u||j===0||rand()<.39)){
          box(j%2?glass:0x263b40,x,y+floor*.433,z-s*1.54,w*.195,floor*.722,1.34);
        }
      }
      box(soot,-knee*.942,y+floor*.43,z*.55,1.38,floor*.722,d*.297);
    }
    const rot=off*(.18+rand()*.61),fan=Math.min(loss,floor*1.178);
    if(fan>2){
      // A failure can leave one or two strips of slab, torn off flush,
      // or just a spray of exposed bars. Vary the break between floors.
      const cut=rand(),drop=fan*(.219+.437*rand()),rake=-rot*(.674+.618*rand());
      if(cut<.637){
        const dz=(rand()-.5)*d*.561;
        const width=fan*(.42+.597*rand());
        box(f%3?stone:ash,edge+off*width*.277,cap-drop*.53,dz,width+3,2.16,d*(.21+.24*rand()),rake,.361*rand()-.186);
        piece(light,edge-off*1.637,cap+.71,dz,5+rand()*4,3.17,9+rand()*7,.383,rake,.179);
      }
      if(cut>.749&&f>1)piece(ash,edge-off*5,cap+3,rand()*d*.389,19,4.936,d*.53,rand()*.5,rake,.471);
      for(let j=-3;j<=3;j++){
        if(rand()<.23)continue;
        const z=d*.139*j,t=rand();
        const joint=[edge+off*fan*(t*.571+.157),cap-rand()*6,z+rand()*3];
        bar(j%2?oxidized:iron,[edge-off*6,cap,z],joint,.919);
        if(t>.466)bar(iron,joint,[joint[0]+off*4,joint[1]-rand()*7,z+3],.659);
      }
    }
    if(f%3===0&&f<n-1){
      box(steel,-knee*.56,y+2,half+4,w*.458,2.531,12.31);
      box(iron,-knee*.56,y+5,half+10,w*.458,4.66,1.3,-.023);
    }
    if(u&&f===collapse)piece(ash,edge,cap+2,d*.23,27,4,30,-.649,.47,.31);
  }
  if(rand()<.6){
    const x=-knee*.629;
    for(const s of signs)for(const j of signs)box(iron,x+8*s,h+8,8*j,1.74,18,1.74);
    post(rust,x,h+25,0,19,10.38);
    for(const y of [17,23,33])post(iron,x,h+y,0,1.71,11.06);
    post(ash,x,h+35,0,1.18,8.24);
    for(const s of signs)box(iron,x+2.4*s,h+18,11,1,36,1);
    for(let j=0;j<=9;j++)box(iron,x,h+3+j*3.5,11,5,.88,.88);
  }
}
const oxidized=0x75442a;
