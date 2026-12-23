import {PI,both,axis,v,sin,cos,metal,chrome,bronze,brass,edge,bronzite,steel,leather,hide,suede,rubber,
  black,ebony} from '../forge.mjs';
import {hub} from '../armory.mjs';
// Elbow and wrist sockets keep outer layers on their own rig section.
export function armPiece(k,a,b,fn){
  const distance=v(a).distanceTo(v(b));
  k.at(b,axis(b,a),()=>fn(distance));
}
export function sleeve(k,s,a,b,p,fore=false,cuff=false){
  armPiece(k,a,b,d=>{
    const fold=(q,ang,i)=>{
      q[0]+=.23*sin(4*ang+1.82*i);q[2]+=.33*cos(3*ang+i);
      q[1]+=1.11*sin(ang*2+i*2.3)*sin(i*.46);
    };
    const w=fore?4.19:5.56,h=fore?4.91:5.82;
    const c=fore&&cuff?p.lining:p.coat;
    k.form(c,fore&&cuff?hide:suede,[[-.97,w-.59,h-1.28],[.66,w,h-.51],[d*.19,w+.11,h-.31],
      [d*.26,w+.51,h-.19],[d*.31,w+.22,h-.32],[d*.54,w+.97,h+.31],[d*.64,w+.89,h+.56],
      [d*.78,w+1.23,h+.81],[d*.85,w+.84,h+.43],[d*.94,w+1.05,h+.31],[d+.96,w-.48,h-1.09]],1,fold,27);
    k.oval(p.coat,suede,[0,d-.19,0],fore?[5.64,5.47,5.77]:[6.79,6.38,6.63]);
    const seam=[[s*(w-.25),.31,1.3],[s*(w+.2),d*.3,1.24],[s*(w+.73),d*.5,2.27],[s*(w+.87),d*.8,2.63],[s*(w+.81),d,2.2]];
    k.seam(p.lining,hide,seam,.26);
    if(fore){
      if(cuff){
        k.oval(p.lining,leather,[0,d,0],[5.86,5.95,5.89]);
        const elbow=k.belt(p.lining,hide,d-4.36,6.21,6.24,4.32,-s*.37,.29,0,p.trim);
        k.stud(brass,bronze,elbow(s*1.04,.24,.33),.46,.4,[0,s*1.04,0]);
        k.stud(p.lining,hide,[s*4.89,d,0],4.33,1.79,[0,PI/2*s,0]);
        k.ring(p.trim,bronze,[s*5.93,d,0],2.94,.17,.97,[0,PI/2*s,0]);
      }
      for(const y of [2.27,cuff?12.21:d-4.93]){
        const r=y>4?5.52:4.67;
        const band=k.belt(p.lining,leather,y,r,r+.48,3.68,s*.47,.31,0,p.trim,.92);
        k.buckle(band(s*.97,0,.17),3.56,3.89,[0,s*.97,.12],p.trim);
      }
    }else{
      const band=k.belt(p.lining,leather,d-8.71,6.94,6.93,4.32,-s,.33,0,p.trim);
      k.buckle(band(s*.83,0,.28),4.9,4.65,[0,s*.86,.1],p.trim);
      for(let i=0;i<4;i++)k.stud(edge,chrome,band(s*(1.33+.17*i),.06,.13),.27,.125,[0,1.5*s,0]);
    }
  });
}
export function brassLimb(k,s,a,b,fore){
  const gilt=0xac7c3d;
  armPiece(k,a,b,d=>{
    k.tube(black,ebony,[0,.03,0],[0,d,0],3.68,4.41);
    if(fore){
      k.form(gilt,bronze,[[.22,3.41,3.52],[2.21,3.77,4.04],[4.43,3.57,3.89],[13.1,4.13,4.51],[d-7,4.8,4.89],[d-5.9,4.86,4.98],[d-5.26,4.73,4.71]],.79);
      for(let i=0;i<9;i++){
        const a=i*PI*2/9;
        k.edge(i%3===0?brass:0x72552d,bronze,[sin(a)*3.58,3.02,cos(a)*3.89],[sin(a)*4.81,d-6.51,cos(a)*4.92],.52,.62);
      }
      for(const y of [1.38,3.26,d-7.04,d-5.7]){
        const w=y<5?4.14:5.46;
        k.belt(y===1.38?steel:0x302b21,metal,y,w,w+.12,1.26,0,.24,0,brass);
      }
    }else{
      k.form(0x4e4833,metal,[[4.36,4.68,4.81],[6.06,5.39,5.28],[16.58,6.07,5.71],[d-5.6,6.26,6.27],[d-4.7,6.11,6.18]],.76);
      for(const j of both)k.edge(brass,bronze,[j*3.08,6.21,4.7],[j*3.62,d-4.72,5.26],.62,.69);
      k.oval(0x322f2a,ebony,[0,d,0],[6.72,6.71,6.67]);
      k.form(gilt,bronze,[[d-2.91,7.1,7.71],[d-.74,7.64,7.84],[d+2.19,7.54,7.64],[d+4.44,6.32,6.32],[d+6.53,3.84,4.01],[d+7.04,1.33,1.71]],.94,(p,a,i)=>p[1]+=(i>2?.22:1.58)*sin(a*3),32);
      hub(k,[s*6.56,d-.91,3.12],2.73,[0,s*1.12,0],0x342d24,edge);
      for(const y of [5.68,d-6.92])k.belt(bronzite,bronze,y,y>7?6.49:5.71,y>7?6.51:5.59,1.46,0,.17,0,brass);
    }
    k.oval(black,rubber,[0,fore?d:0,0],fore?[4.94,4.98,4.86]:[5.05,4.92,4.97]);
    hub(k,[s*3.93,fore?d:0,0],3.67,[0,PI/2*s,0],steel,gilt);
  });
}
