// Back plates use local service frames, facing out along each drive shaft.
// These are in addition to the parts visible in the original elevation.
import {PI,sin,cos,metal,chrome,satin,rubber,enamel,paint,W,add,unit,point,pipe,link,inter,cable,white,ash,gray,
  metallic,mud,dark,black,red,claret} from './forge.mjs';
function frame(k,p,yaw,draw,scale=1){
  const f=scale/unit;
  k.at(W(p),[0,yaw,0],draw,[f,f,f]);
}
function disc(k,x,y,z,r,d,c){
  k.tube(c,satin,[x,y,z],[x,y,z+d],r,r,28);
}
function pivot(k,p,yaw,r,accent=red){
  frame(k,p,yaw,()=>{
    disc(k,0,0,-15,40,17,dark);
    disc(k,0,0,-1,35,8,gray);
    k.ring(black,rubber,[0,0,8],29,3,1);
    disc(k,0,0,7,24,6,metallic);
    k.ring(ash,satin,[0,0,14],17,1.52,1);
    disc(k,0,0,13,12,3,accent);
    disc(k,0,0,16,7,2,black);
    for(let i=0;i<6;i++)k.stud(dark,metal,[26*cos(i*PI/3),26*sin(i*PI/3),11],2.76,2.34);
  },r/40);
}
function louvres(k,p,n,w,h){
  const [x,y,z]=p;
  k.plate(dark,metal,p,w+7,h*n,5,4);
  for(let i=0;i<n;i++)k.plate(i?gray:ash,satin,[x,y+(i-(n-1)*.5)*h,z+4.3],w,h*.55,7,1.29,[-.47,0,0]);
}
export function headBack(k){
  frame(k,[638,194,-17],2.59,()=>{
    k.form(ash,enamel,[[-68,33,36,29],[-53,63,53,32],[-33,75,57,38],[2,77,65,34],
      [26,71,68,27],[51,54,64,15],[74,30,39,12],[80,13,28,12]],.86,null,34);
    k.plate(metallic,metal,[1,0,98],58,87,13,11);
    k.plate(dark,rubber,[1,-5,104],51,61,11,10);
    louvres(k,[1,-5,109],5,35,8);
    k.plate(claret,paint,[1,36,108],34,5,5,2);
    for(const s of [-1,1]){
      k.seam(metallic,metal,[[31*s,-47,83],[45*s,-25,90],[48*s,4,84],[44*s,28,84],[24*s,63,59]],1.82);
      for(const j of [-1,1])k.stud(dark,metal,[s*22,j*35,106],2.91);
      k.cable([[s*32,-35,81],[s*31,-59,82],[s*27,-79,59],[s*21,-83,36]],5.2,black,metallic,4.35);
    }
  });
  pivot(k,[569,187,-85],-2.267,34,gray);
  pipe(k,mud,[554,177,-66],[536,176,-69],8.2,4.35);
  point(k,[550,158,-85],[559,145,-89],5.31,gray);
  for(const [a,b] of [[[558,125,-8],[609,143,-22]],[[597,95,-9],[607,126,-36]],[[635,94,-5],[633,114,-25]]]){
    pipe(k,dark,a,b,5.19);
  }
}
export function jacket(k){
  frame(k,[697,400,-94],2.512,()=>{
    k.oval(ash,enamel,[0,-5,6],[86,99,46],[0,0,-.16]);
    k.plate(dark,rubber,[4,3,48],102,143,17,14);
    k.plate(metallic,satin,[3,5,57],94,134,16,12);
    k.plate(white,enamel,[3,-8,65],88,85,16,12);
    louvres(k,[3,6,74],4,45,9);
    k.plate(black,rubber,[2,-28,75],57,12,4,4);
    for(const s of [-1,1]){
      k.plate(red,paint,[2+s*14,-27,78],19,6,5,2);
      for(const j of [-1,1])k.stud(black,metal,[2+s*33,-7+j*31,73],2.77);
      k.cable([[s*35+3,-47,52],[s*48,-66,51],[s*42,-102,24],[s*18,-119,-8]],7.3,black,gray,6.26);
      k.seam(gray,metal,[[s*51,59,30],[s*66,26,36],[s*72,-4,33],[s*57,-53,29]],2.07);
    }
    for(let j=0;j<3;j++)k.plate(j===1?red:dark,metal,[-12+j*15,48,68],6,23,7,2,[0,0,-.28]);
  });
  cable(k,[[597,323,-75],[618,350,-118],[642,366,-143],[666,368,-131]],8.12,black,gray,5.66);
  for(const s of [-1,1]){
    const a=[625+s*74,373,-61+s*50],b=add(a,15,68,5);
    pipe(k,dark,a,b,9.26,7.18);pipe(k,gray,inter(a,b,.2),inter(a,b,.62),11.93,11.23);
  }
}
export function actuators(k){
  frame(k,[620,559,-44],2.62,()=>{
    for(let i=0;i<7;i++){
      const x=48+Math.abs(i-3)*3.67;
      k.form(i%2?dark:metallic,metal,[[-46+i*14,x,31,6],[-41+i*14,x+6,39,7],[-35+i*14,x+6,38,8],[-32+i*14,x,31,6]],.78);
    }
    for(const s of [-1,1]){
      const p=[s*51,-53,18],q=[s*79,68,47];
      k.tube(metallic,metal,p,q,8.6,8.6,15);
      k.tube(ash,chrome,p,[s*65,17,35],6.5,6.5);
      k.oval(gray,satin,p,[13,11,14]);
    }
  });
}
export function pelvisBack(k){
  frame(k,[624,705,-25],2.488,()=>{
    for(const s of [-1,1]){
      k.at([s*53,0,36],[.11,s*.26,s*.16],()=>{
        k.form(white,enamel,[[-89,14,21,1],[-82,48,33,7],[-55,63,50,15],[-12,73,61,27],
          [24,74,57,28],[63,65,52,22],[83,38,39,13],[87,22,29,13]],.82);
        k.seam(metallic,metal,[[s*56,25,64],[s*36,19,79],[s*12,8,88],[-s*6,-21,86],[-s*10,-70,58]],2.01);
        for(const j of [1,-1])k.stud(dark,metal,[s*34,28*j,75],3.1);
      });
    }
    k.plate(black,metal,[0,46,95],62,74,32,11);
    k.plate(ash,enamel,[0,52,108],52,59,24,9);
    louvres(k,[0,50,121],3,27,9);
    k.seam(dark,rubber,[[-115,65,86],[-58,70,112],[0,71,113],[58,70,112],[115,65,86]],5.61);
  });
  pivot(k,[548,723,-163],-2.496,30,gray);
}
export function elbowBack(k,near){
  const p=near?[921,532,66]:[421,535,-64];
  pivot(k,p,near?2.76:-2.65,35,gray);
  if(!near){
    pipe(k,ash,[470,418,-143],[480,492,-75],12.62,15.31);
    link(k,white,[[530,351,-154],[500,408,-155],[464,458,-111],[429,504,-60]],[28,43,42,38],1.58);
    link(k,white,[[430,542,-53],[368,536,-66],[291,521,-25],[241,508,-5]],[33,39,23,19],.76);
    cable(k,[[232,506,14],[301,502,-17],[385,508,-64],[430,534,-55]],4.14,black,gray,5.1);
  }else{
    pipe(k,metallic,[920,531,74],[827,593,182],33,27);
    pipe(k,gray,[896,543,75],[856,575,133],28,25);
  }
}
export function kneeBack(k,near){
  if(near){
    pivot(k,[550,1034,188],-2.78,48);
    link(k,ash,[[564,1088,208],[569,1152,165],[560,1223,169],[544,1322,149],[536,1406,112]],
      [57,69,58,46,37],.77);
    pipe(k,gray,[545,1263,113],[542,1405,81],10.12);
    pipe(k,dark,[545,1309,102],[543,1405,82],14.79);
  }else{
    pivot(k,[321,896,93],-2.62,41,gray);
    cable(k,[[329,857,81],[404,887,13],[496,920,-51],[636,1010,-106]],8.29,dark,gray,5.11);
    pipe(k,metallic,[401,919,16],[578,973,-86],12.68,12.61);
    pipe(k,ash,[421,924,-1],[496,949,-35],14.23,15.12);
  }
}
