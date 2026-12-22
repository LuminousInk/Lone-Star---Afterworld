import {PI,sin,cos,both,abs,v,pointAt,axis,metal,bronze,satin,paint,leather,cloth,rubber,enamel,brass,gold,iron,
  steel,red,oxblood,black,jet} from './forge.mjs';
import {commander,aureole,trefoil} from './aureole.mjs';
import {cobalt,slate,carbon,cylinderPack,hub,fins,skull} from './armory.mjs';
import {cuirass} from './gothic.mjs';
import {hipRig} from './tailoring.mjs';
import {cape,scroll,pauldrons} from './mantle.mjs';
import {boots} from './gaiters.mjs';
import {glove} from './gauntlets.mjs';
const blue=0x252d3e,brushed=0x323b4e,antique=0xb47442;
function arm(k,s,a,b,bracer){
  const h=v(a).distanceTo(v(b));
  const u=bracer?1:1.16;
  k.at(b,axis(b,a),()=>{
    k.tube(black,rubber,[0,-3,0],[0,h+1,0],5.39,6.01,24);
    k.form(blue,satin,[[1.36,6.48,6.74],[3.19,6.82,7.44],[h*.41,7.53,7.97],[h*.82,7.97,8.91],[h-2.04,7.08,7.24]],.77,
      (p,a,i)=>{p[2]+=.86*cos(a)**3;if(i===4)p[1]+=1.61*cos(a)},32);
    for(let i=0;i<3;i++){
      const r=6.21-.13*i;
      k.tube(iron,metal,[0,-1.22-i,0],[0,-.58-i,0],r,r,21);
    }
    for(const t of [.12,.79]){
      const radius=t<.3?7.31:8.71;
      const section=k.belt(t<.3?antique:oxblood,t<.3?bronze:enamel,h*t,radius,radius+1.41,3.91,-s*1.23,.41,.21,gold);
      for(let j=-3;j<4;j++)k.stud(gold,bronze,section(.41*j,0,.26),.37);
    }
    for(const j of both)cylinderPack(k,[4.88*j,3.26,-4.61],[5.38*j,h-3.41,-5.13],1.34,brushed);
    if(bracer){
      k.at([s*6.11,11.49,4.36],[.086,s*.92,.03],()=>{
        k.plate(iron,metal,[0,0,0],9.21,17.24,3.41,.97);
        k.plate(brass,bronze,[0,0,1.49],8.46,16.51,1.23,.55);
        k.plate(black,metal,[0,0,2.16],7.17,14.93,.87,.37);
        for(const j of both){
          k.plate(steel,satin,[j*2.77,.01,2.64],.87,12.56,.51,.27);
          k.stud(oxblood,enamel,[j*2.69,-5.43,3.03],.36);
        }
        if(s<0){
          for(let i=-3;i<=3;i++)k.plate(i>1?iron:gold,bronze,[.11,1.63*i,2.61],3.44,.64,.49,.13);
        }else{
          k.ring(antique,bronze,[0,2.19,3.11],2.68,.51);
          trefoil(k,0,2.16,3.21,2.09);
          k.plate(red,paint,[0,-3.96,2.86],4.11,2.13,.72,.26);
        }
      });
    }else{
      k.oval(oxblood,paint,[0,0,0],[7.48,7.73,7.44]);
      hub(k,[s*6.8,.41,-.12],4.98,[0,s*PI/2,0],carbon,brass);
    }
  },[u,1,u]);
}
function greave(k,s){
  k.at([11.43*s,0,0],[0,0,0],()=>{
    k.tube(carbon,rubber,[0,9,0],[0,51,2.11],5.68,6.76,18);
    k.form(blue,satin,[[9.36,6.69,7.63,0],[13.11,7.48,8.16,.23],[16.56,7.64,8.57,.31],[19.71,7.29,8.53,.09],
      [25.16,8.01,9.19,.64],[32.31,9.34,10.51,.74],[37.36,9.43,10.43,1.14],[42.66,8.16,9.23,1.47],[46.33,7.11,7.41,1.93]],
      .86,(p,a,i)=>{p[2]+=1.74*Math.max(0,cos(a))**8*sin(PI*i/8);p[1]+=1.36*abs(sin(a))},31);
    for(const [y,x,z,lean] of [[12.28,7.91,8.98,.54],[17.21,7.96,9.37,-1.17],[31.91,9.79,11.41,2.21],[42.14,8.88,10.17,-1.83]]){
      const band=k.belt(y<16||y>40?antique:jet,metal,y,x,z,3.22,lean*s,.33,y>29?1.26:.39,brass);
      k.buckle(band(.87*s,.41,.19),3.66,3.14,[.14,s*.84,s*.11],gold);
    }
    for(const j of both){
      cylinderPack(k,[j*4.62,15.61,-6.16],[j*5.18,43.61,-6.54],1.53,slate);
      k.seam(antique,bronze,[[j*1.34,15.72,8.99],[j*4.62,24.75,9.79],[j*6.29,32.41,9.42],[j*4.41,41.63,11.01]],.42);
      fins(k,[.41*j,16.6,10.44],[6.12*j,38.37,10.73],[.16*j,34.71,13.57],.83,brushed);
    }
    k.oval(black,rubber,[0,48.21,2.57],[8.74,8.69,8.14]);
    k.at([0,49.09,8.43],[-.24,.11*s,0],()=>{
      const side=(p,a,i)=>{p[1]-=abs(sin(a))**2*(i===4?5.71:2.34);p[2]+=1.41*cos(a)**7};
      k.form(brushed,satin,[[-9.31,4.61,2.71],[-6.11,8.31,5.87],[-2.61,8.94,6.56],[6.96,9.21,6.74],[11.43,6.56,4.39]],.69,side,27);
      k.seam(antique,bronze,[[-8.46,-5.62,2.41],[-6.43,-7.26,5.11],[0,-9.71,4.18],[6.43,-7.26,5.11],[8.46,-5.62,2.41]],.49);
      k.seam(brass,bronze,[[-8.1,4.3,1.88],[-5.41,6.9,5.12],[0,10.88,6.44],[5.41,6.9,5.12],[8.1,4.3,1.88]],.56);
      k.oval(oxblood,enamel,[0,.16,7.34],[5.77,6.21,1.87]);
      k.ring(antique,bronze,[0,.13,8.28],4.93,.51,1.16);
      if(s>0)trefoil(k,0,.22,9.27,3.96);
      else skull(k,[.09,.32,8.86],[0,0,.13],.96,brass);
    });
  });
}
function tasset(k,s){
  k.at([s*9.91,0,0],[0,0,0],()=>{
    k.tube(black,rubber,[0,46.61,2.42],[0,92.74,0],7.33,9.53,21);
    k.form(blue,satin,[[55.34,7.94,8.84,2.23],[58.84,8.21,9.74,1.86],[70.61,9.96,11.33,.37],[80.03,10.19,11.91,-.33],[89.48,9.71,11.42,-.46]],.82,
      (p,a,i)=>{if(!i)p[1]+=1.34*cos(a)},28);
    for(const [y,w,d] of [[58.98,8.97,10.87],[69.41,10.36,11.86],[82.63,10.36,12.49]])k.belt(jet,leather,y,w,d,3.87,s*1.86,.35,y<60?2.01:.23,brass);
    for(let i=0;i<3;i++){
      k.at([s*(9.21+i*.39),84.11-6.31*i,2.71],[.077,s*1.11,.092*s],()=>{
        k.plate(i%2?cobalt:slate,satin,[0,0,0],14.72-i*1.09,9.41,4.37,1.46);
        k.plate(i===2?brass:antique,bronze,[0,-3.36,2.04],13.73-1.09*i,1.17,1.11,.38);
        for(const j of both)k.stud(brass,bronze,[j*(5.13-i*.53),2.12,2.23],.42);
      });
    }
  });
}
function sash(k){
  const line=(u,t)=>[(u-.5)*(14.63+7.31*t)+6.79*sin(t*4.12),
    93.17-39.46*t+2.84*abs(u-.5)*2*t+2.53*sin(t*3.13),
    14.76+2.14*sin(u*11.64)*t+16.21*t*t+3.94*t];
  k.sheet(oxblood,cloth,22,24,line);
  for(const u of [.04,.96])k.seam(antique,bronze,Array.from({length:19},(_,i)=>line(u,i/18)),.33,22);
  for(let i=0;i<6;i++)k.stud(brass,bronze,line(.18+i*.13,.072),.51);
  for(const t of [.716,.761,.799])k.seam(gold,bronze,Array.from({length:17},(_,i)=>pointAt(line(i/16,t),0,0,.26)),.27,26);
}
export function halo(r){
  r.sculpt('Head',commander,'Ivory bob and eye patch');
  r.sculpt('Spine',k=>{aureole(k);cuirass(k)},'Sun halo');
  r.sculpt('Pelvis',k=>{
    k.oval(cobalt,satin,[0,91.76,-1.44],[18.9,12.29,13.11]);
    hipRig(k,'halo');
    k.chain([[-20.32,93.91,4.71],[-14.11,85.17,13.67],[-7.11,85.51,15.48],[1.69,93.89,15.33]],.83,gold,1.57);
    skull(k,[0,95.67,16.43],[.046,0,0],.97,brass);
  },'Ornamental belt');
  r.panel('Crimson mantle','Spine',[0,145,-13],k=>cape(k),.83);
  r.panel('Belt sash','Pelvis',[0,96,13.41],sash,-1.24);
  for(const s of both){
    const x=s<0?'R':'L',a=[s*23.36,140.57,-.41],b=[s*32.41,113.69,s<0?1.61:-4.03],d=[s*34.61,89.71,s<0?14.42:9.36];
    r.arm(s,a,b,d,k=>{arm(k,s,a,b,false);pauldrons(k,s,a)},k=>arm(k,s,b,d,true),k=>glove(k,d,s,{c:jet,armor:brass,bionic:true}));
    r.sculpt('Thigh.'+x,k=>tasset(k,s));
    r.sculpt('Shin.'+x,k=>greave(k,s));
    r.sculpt('Foot.'+x,k=>boots(k,'halo',s));
    if(s<0)r.panel('Wax seal','Arm.R',[-23.26,149.7,14.43],scroll,.53);
  }
}
