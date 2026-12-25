import {PI,TAU,sin,cos,mix,random,blackIron,steel,brass,ivory,metal,paint,worn,copper,bright,rubber,brass as gold,sides} from './soundstage.mjs';
export function screw(m,x,y,z,r=.004,angle=x*31+y*8,c=steel){
  m.disc(blackIron,rubber,[x,y,z],r*1.14,r*.3);
  m.disc(c,metal,[x,y,z+r*.13],r,r*.47);
  m.disc(c,bright,[x,y,z+r*.34],r*.87,r*.19,[0,0,angle],7);
  m.box(0x0f0e0c,metal,[x,y,z+r*.446],[r*1.64,r*.238,r*.031],[0,0,angle]);
}
export function fasten(m,p,w,h,r,c){
  for(const i of sides)for(const j of sides)screw(m,p[0]+i*w,p[1]+j*h,p[2],r,undefined,c);
}
export function frame(m,p,w,h,d,b,c=brass,finish=copper){
  for(const i of sides){
    m.case(c,finish,[p[0],p[1]+i*h*.5,p[2]],[w+b,b,d],b*.46);
    m.case(c,finish,[p[0]+i*w*.5,p[1],p[2]],[b,h,d],b*.46);
  }
}
export function selector(m,r=.038){
  const h=r*.62;
  m.disc(blackIron,metal,[0,0,0],r*1.09,h*.35);
  m.disc(steel,metal,[0,0,h*.19],r,h*.19);
  m.disc(0x242123,rubber,[0,0,h*.58],r*.892,h*.85,undefined,64);
  m.ring(0x535057,paint,[0,0,h],r*.826,r*.047);
  for(let i=0;i<56;i++){
    const a=i*TAU/56;
    m.box(i%3===2?0x363233:0x292726,metal,[.879*r*cos(a),.879*r*sin(a),h*.56],[r*.105,r*.057,h*.719],[0,0,a]);
  }
  m.disc(0x88806f,bright,[0,0,h*.987],r*.732,h*.18);
  m.disc(0x3b3938,metal,[0,0,h*1.088],r*.622,h*.074);
  m.disc(0x1c1918,paint,[0,0,h*1.13],r*.536,h*.074);
  for(let i=1;i<=6;i++)m.ring(i%2?0x524a43:0x28272b,metal,[0,0,h*1.14],r*i*.086,r*.019);
  m.box(ivory,worn,[0,r*.698,h*1.10],[r*.06,r*.38,.00092]);
  screw(m,0,0,h*1.2,r*.13);
}
export function lattice(m,w,h,r,tint=0x4c473f){
  const n=w/r|0,q=h/r|0;
  const randomize=random(2496);
  for(let i=0;i<n;i++)m.tube(tint,metal,[i*r-w/2,-h/2,0],[i*r-w/2,h/2,0],r*.165,r*.165,6);
  for(let j=0;j<q;j++)m.tube(randomize()>.3?tint:0x7a705e,metal,[-w/2,j*r-h/2,r*.19],[w/2,j*r-h/2,r*.19],r*.15,r*.15,6);
}
