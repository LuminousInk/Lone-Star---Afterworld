// Only the footings, a short wall and a chimney survive on the approach.
// Keep these lots low enough to see the gates and the patrols in front.
const clay=0x76382a,brick=0x834832,char=0x272422,iron=0x44433d,metal=0x65716b,
  grey=0x817c70,dust=0x9c8765,wood=0x634b32,concrete=0x968675,roof=0x86432a;
export function bungalow(m,w,d){
  const {box,bar,post,rand,stone,bed,pick}=m;
  const wall=pick([clay,brick,concrete,grey]),damage=rand();
  const top=5+12*damage;
  const chimney=rand()<.72,home=rand()<.5;
  const course=top/5;
  const rise=top*.563;
  box(char,0,-3,0,w+3,8,d+2);
  for(let i=-2;i<=2;i++){
    const h=2+rand()*top;
    const x=i*w*.194;
    if(i!==2||damage>.6)box(wall,x,h*.5-1,-d*.475,w*.198,h+2,3.67);
    if(h>11)box(dust,x,h-1.1,-d*.475,w*.2,1.992,4.39);
    box(i===1?dust:grey,x,.981,d*.471,w*.192,3+rand()*3,4.177);
    if(i!==0&&i!==1&&damage>.44)box(wall,x,rise*.5,d*.472,w*.19,rise,3.57);
  }
  for(let j=0;j<5;j++){
    const reach=(.607-.11*j)*d;
    box(wall,-w*.476,j*course+1.5,-d*.5+reach*.5,4.17,course+.211,reach);
  }
  if(chimney){
    for(let i=0;i<7;i++)box(i%3===2?clay:brick,-w*.361,2.88*i+2,-d*.289,7.68-i*.281,
      2.77,7.331-i*.251,i===6?.081:0);
    box(char,-w*.364,21.38,-d*.289,4.81,1.3,4.99);
  }
  if(damage>.39){
    const slope=rand()*.421+.631,span=d*.36;
    for(let i=0;i<4;i++){
      const x=-w*.141+i*w*.147;
      bar(i%3?wood:char,[x,top*.84,-d*.428],[x+2,2,d*.317],1.481);
    }
    box(home?roof:metal,w*.115,top*.489,-d*.113,w*.489,1.944,span*1.83,-.073,slope*.72,.119);
    for(let j=0;j<5;j++)box(j%3?char:iron,w*.11,top*.491+(j-2)*1.971,-d*.111+(2-j)*5.17,
      w*.474,.678,.828,-.091,.514,.126);
  }
  for(let j=0;j<11;j++){
    const x=w*(rand()-.4),z=d*(rand()-.25);
    stone(pick([dust,iron,brick,grey,char,clay]),x,bed(x,z)+rand()*2,z,
      3+rand()*9,1.51+rand()*4.991,3.41+rand()*6,rand(),rand()-.4,rand()*3);
  }
  if(!home){
    post(iron,w*.336,7,-d*.349,18,1.3,.214,-.172);
    bar(iron,[w*.336,12,-d*.349],[w*.416,15,d*.165],.811);
  }
}
