// Salvaged civilian equipment for the extended starts. The gold pressure
// visor and cathode glass have a painted horizon under the material finish.
import {sin,cos,abs,metal,copper,paint,glass,leather,rubber,lens,lamp,scaleColor} from './sculpt.mjs';
import {iron,steel,edge,brass,coal,boot,ivory,oxide,amber} from './kit.mjs';
import {dome,hinge} from './headgear.mjs';
function pressure(k,s){
  const rockets=s.faction==='houston',color=rockets?ivory:steel,accent=rockets?oxide:s.scarf;
  k.oval(color,paint,[0,.16,-1.42],[13.28,14.71,13.82]);
  k.form(iron,rubber,[[-14.2,10.41,11.93],[-9.16,11.62,13.62],[-8,11.73,13.24]]);
  for(const [y,r,c] of [[-12.64,11.98,brass],[-11.3,12.42,iron],[-10.66,12.64,ivory]]){
    k.hoop(c,metal,[0,y,.25],r,.98,[Math.PI/2,0,0],1.17);
  }
  for(const [c,f,p,r] of [[color,paint,[0,.32,3.31],[13.57,13.17,11.67]],
    [coal,rubber,[0,.08,4.89],[12.97,11.73,11.2]],
    [brass,copper,[0,.16,5.84],[12.72,11.15,10.72]]])k.oval(c,f,p,r);
  k.oval(0x542609,glass,[0,.05,6.84],[12.37,10.55,10.47],[0,0,0],(base,p)=>{
    const t=p.y+.04*cos(p.x*11)-.031*cos(p.x*7);
    const c=t<-.13?0x2e1b16:t<.015?0x120f18:t<.23?0xed8828:t<.48?0x80451c:0x1c1c25;
    return scaleColor(c,.71+.44*abs(p.x));
  });
  // Thin reflected strokes in the glass, following its actual curvature.
  for(const [y,start,len,r] of [[.46,-.86,.54,.21],[.55,-.74,.24,.09],[.17,.64,.52,.13]]){
    const path=Array.from({length:9},(_,i)=>{
      const a=start+len*i/8,b=y+.048*cos(a*4.81);
      return [12.43*sin(a)*cos(b),10.57*sin(b),6.87+10.58*cos(a)*cos(b)];
    });
    k.curve(0xffda89,lens,path,r);
  }
  for(const j of [-1,1]){
    k.box(color,paint,[j*11.76,-1.21,-2.16],[6.57,10.18,9.15],[.16,0,0],1.54);
    k.box(accent,paint,[j*11.82,-2.41,-2.43],[6.74,2.02,9.35],[.16,0,0],.28);
    k.at([j*11.76,-6.55,5.78],[.28,j*1.05,.17*j],()=>{
      k.tube(iron,metal,[0,0,-2.61],[0,0,.83],2.51);
      k.hoop(brass,metal,[0,0,.86],2.15,.34);
      k.tube(coal,rubber,[0,0,.81],[0,0,1.2],1.63);
    });
    for(let n=0;n<4;n++)k.bolt([j*15.08,.71+.71*n,-3.54],.21,steel,[0,Math.PI/2,0]);
  }
  hinge(k,14.68,1.41,.16,3.38,accent);
  k.curve(accent,paint,[[0,12.6,7.4],[0,14.94,.09],[0,13.67,-6.94],[0,5.63,-13.76]],.79);
  k.tube(coal,rubber,[-11.94,2,-4.68],[-13.41,13.6,-6.22],.34,.23);
  k.oval(brass,copper,[-13.41,13.6,-6.22],[.54,.54,.57]);
}
function welder(k,s){
  const shell=s.mutant?0x914226:s.paintwork;
  if(!s.mutant){
    dome(k,shell);shield(k,s,shell);
    return;
  }
  // The forge crew has lifted the hot faceplate. Pivot it around the
  // brass pins so the heavy jaw, scar and eyes can move underneath.
  k.at([0,3.64,-1.26],[-.088,0,0],()=>dome(k,shell),[1.107,1,1.094]);
  k.at([0,4.17,.28],[-1.458,0,0],()=>{
    k.at([0,-2.75,-.7],[0,0,0],()=>shield(k,s,shell));
  },[1.064,1.061,1.074]);
}
function shield(k,s,shell){
  k.form(iron,metal,[[-14.63,8.63,9.61,4.33],[-12.76,9.82,11.65,3.18],[-4.18,11.81,13.39,1.17],
    [6.67,12.14,13.14,1.02],[9.31,10.76,12.59,.63]],.52);
  k.form(shell,paint,[[-14.06,8.7,10,4.33],[-12.55,10.1,12.11,3.18],[-4.18,12.21,13.79,1.17],
    [6.67,12.55,13.51,1.02],[8.94,11.3,12.83,.82]],.52);
  k.at([0,.65,14.67],[-.019,0,0],()=>{
    for(const [color,f,w,h,d,z] of [[coal,rubber,20.71,9.85,2.41,0],[brass,copper,19.82,8.77,1.63,.94],
      [iron,metal,18.44,7.47,1.41,1.37],[0x101513,glass,16.8,5.69,1.44,1.72]]){
      k.box(color,f,[0,0,z],[w,h,d],[0,0,0],.48);
    }
    k.box(s.mutant?0xe36225:0x51b8b5,lens,[0,0,2.45],[14.72,1.81,.21]);
    k.box(ivory,lens,[-3.22,.63,2.58],[7,.23,.13]);
    for(const j of [-1,1])for(const l of [-1,1])k.bolt([j*9.37,l*3.89,1.74],.28);
  });
  for(const j of [-1,1]){
    k.at([j*4.5,-8.51,14.89],[.04,j*.08,j*.32],()=>{
      for(let i=-1;i<=1;i++)k.box(coal,rubber,[0,i*1.67,0],[5.26,.73,.8],[0,0,0],.32);
    });
    for(let i=0;i<4;i++)k.bolt([j*8.45,6.91-6.04*i,14.15-.28*i],.47);
    k.box(iron,metal,[j*12.34,1.77,2.24],[1.8,6.12,12.92],[.04,0,0],.62);
  }
  hinge(k,13.17,2.75,.7,3.32,brass);
}
function aerials(k){
  for(const j of [-1,1]){
    const a=[j*5.8,11.78,-4.36],b=[j*12.2,19.43+j*1.17,-5.81];
    k.oval(coal,rubber,a,[1.77,2.12,1.92]);k.tube(edge,metal,a,b,.49,.27);
    k.oval(brass,copper,b,[.66,.66,.66]);
  }
}
function receiver(k,s){
  // A headset cups the ears. Its aerial is a separate telescoping stem.
  k.curve(boot,leather,[[-11,0,0],[-10.37,9.42,-.23],[-5.64,13.25,-.75],[0,14.21,-.76],
    [6.62,12.88,-.7],[10.53,9.18,-.4],[11,0,0]],1.19);
  for(const j of [-1,1]){
    k.tube(iron,rubber,[j*8.5,-.4,0],[j*11.78,-.4,0],4.66);
    k.box(s.paintwork,paint,[j*12.12,-.42,0],[3.77,8.59,7.33],[.03,0,0],1.03);
    k.box(boot,rubber,[j*13.76,-.4,0],[.67,5.9,5.09],[.03,0,0],.31);
    for(let n=-1;n<=1;n++)k.box(brass,copper,[j*14.17,n*1.35-.46,0],[.4,.46,3.24]);
  }
  k.tube(steel,metal,[12.76,3.21,-2.03],[15.84,18.62,-3.63],.46,.28);
  k.oval(s.powered?amber:oxide,s.powered?lamp:paint,[15.84,18.62,-3.63],[.67,.83,.67]);
  k.curve(brass,metal,[[11.87,-3.86,2.62],[10.54,-4.12,8.28],[7.93,-6.12,11.34],[4.27,-6.52,12.11]],.41);
  k.oval(coal,rubber,[3.52,-6.49,12.19],[1.84,1.22,1.14]);
  k.form(s.scarf,leather,[[4.08,10.38,11.54],[6.14,10.37,11.77]],1,(p,a)=>{p[1]+=.72*sin(a)});
  for(let i=-1;i<=1;i++)k.box(edge,metal,[i*1.62,5.13,11.81],[.93,2.26,.46],[0,0,.29]);
}
function broadcast(k,s){
  const wood=0x77422c;
  k.box(wood,leather,[0,0,-1.11],[28.4,24.51,23.62],[0,0,0],3.12);
  k.box(brass,metal,[0,.28,8.19],[28.76,24.72,6.85],[0,0,0],1.87);
  k.box(iron,metal,[0,.33,9.66],[27.03,23.24,5.98],[0,0,0],1.63);
  k.box(boot,leather,[0,.67,11.66],[26.1,21.65,3.47],[0,0,0],1.48);
  k.box(coal,rubber,[-1.97,.72,12.36],[20.72,19.22,3.26],[0,0,0],1.51);
  const screen=(u,v)=>[9.6*u-2,8.52*v+.76,15.89-1.43*u*u-1.09*v*v];
  k.patch(0x163735,glass,26,20,(u,v)=>screen(u*2-1,v*2-1));
  for(let i=-7;i<=7;i++){
    const path=Array.from({length:20},(_,n)=>screen(1.91*n/19-.96,i/8));
    k.curve(0x1f5351,lens,path,.095,20);
  }
  for(const j of [-1,1]){
    k.curve(0xa5f8c3,lamp,[screen(.4*j,-.07),screen(.4*j,.13),screen(.4*j,.34)],.82);
    k.tube(iron,rubber,[10.66,j*2.34+3.91,12.33],[10.66,j*2.34+3.91,13.86],1.84);
    k.tube(brass,copper,[10.66,j*2.34+3.91,13.78],[10.66,j*2.34+3.91,14.31],1.39);
    k.box(edge,metal,[10.66,j*2.34+3.91,14.51],[.42,2.36,.43],[0,0,.66*j]);
    for(let i=0;i<7;i++)k.box(boot,rubber,[j*14.19,-4.93+1.67*i,-1.89],[.33,.77,12.16]);
  }
  for(let i=0;i<6;i++)k.box(iron,metal,[10.41,-7.85+1.23*i,13.57],[3,.58,.59]);
  aerials(k);
}
export function instrument(k,s){
  if(s.cover==='pressure')pressure(k,s);
  if(s.cover==='welding')welder(k,s);
  if(s.cover==='broadcast')broadcast(k,s);
  if(s.cover==='receiver')receiver(k,s);
}
