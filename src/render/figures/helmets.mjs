import {PI,sin,cos,metal,copper,paint,glass,leather,rubber,lamp,lens,cloth} from './sculpt.mjs';
import {iron,steel,edge,brass,copperTone,coal,boot,wax,ivory,oxide,amber} from './kit.mjs';

function flutedPlate(k,style){
  const top=style.paintwork;
  k.form(iron,rubber,[[-13,9,9,-.6],[-11,11,12,.4],[4,11.2,12.4,.2],[9,9,9],[11,5,6]]);
  k.form(top,paint,[[1.4,11.42,12.7,.26],[1.77,11.83,13.3,.27],[3.2,11.75,13.22,.2],
    [6,11.12,12.67,-.15],[8.3,9.76,11.83,-.28],[10.4,7.87,9.94,-.4],[12,5.04,6.53,-.44],[12.7,1.1,1.46,-.45]],.91);
  k.form(brass,copper,[[1.3,11.65,13.22,.35],[1.58,11.89,13.42,.35],[2.21,11.9,13.42,.35],[2.38,11.66,13.17,.35]],.9);
  k.form(0x353738,metal,[[-2.5,11.1,12.74,.5],[-1.88,11.5,13.17,.42],[1.25,11.67,13.27,.39]],.77);
  // A recessed compound visor, surrounded by a raised rim.
  for(const [y,color,f,r] of [[.15,coal,glass,1.11],[.13,style.powered?amber:0x43271f,style.powered?lamp:glass,.53]]){
    k.curve(color,f,[[-9,y,10.9],[-6,y,12.92],[-3,y,13.6],[0,y,13.88],[3,y,13.6],[6,y,12.92],[9,y,10.9]].map(([x,h,z])=>[x,h,z+(r<1?.98:0)]),r,26,10);
  }
  k.form(0x665c4e,metal,[[-13.1,6.1,7.7,3.8],[-12.6,7.82,9.55,2.9],[-9.8,10.18,11.6,1.95],[-3.4,11.77,12.94,.88],
    [-1.73,11.65,13.15,.61],[-1.41,11.24,12.95,.6]],.68);
  k.form(edge,metal,[[-1.86,11.67,13.21,.65],[-1.48,11.75,13.17,.65],[-1.27,11.49,13.12,.64]],.69);
  for(let i=-3;i<=3;i++){
    const x=i*1.78,bt=-12.8+Math.abs(i)*.43,t=-4.1-Math.abs(i)*1.11,z=14.02-Math.abs(i)**2*.079;
    k.curve(coal,rubber,[[x*.84,bt,12.63-.072*i*i],[x,-9.3,13.68-.08*i*i],[x,t,z]],.45);
    if(k.fine)k.curve(edge,metal,[[x*.84+.51,bt,12.65-.072*i*i],[x+.5,-9.3,13.69-.08*i*i],[x+.5,t,z]],.085);
    k.bolt([x*.8,bt-.14,12.58-.08*i*i],.3);
  }
  for(const j of [-1,1]){
    k.strip(0x78462c,metal,[[j*6,2.34,12.58],[j*5.66,7.1,10.91],[j*4.5,10.62,8.41],[j*3.05,12.27,4.3],[j*2.93,12.53,-1.6],[j*4.46,10.35,-7.33],[j*5.3,7.5,-10.52]],1.6,[0,.56,1],brass);
    for(const [x,y,z] of [[5.94,3.45,12.65],[5.65,6.6,11.45],[4.6,10.35,8.95],[8.29,-3.19,11.98],[5.8,-4.69,13.5]])
      k.bolt([j*x,y,z],.47,brass);
    k.at([j*10,-5,1],[0,j*1.11,j*.08],()=>{
      k.box(top,paint,[0,0,0],[12,12.7,3],[0,0,0],1.33);
      k.box(brass,copper,[0,-5.57,0],[12.46,1.13,3.08],[0,0,0],.34);
    });
    for(const [r,x,c] of [[4.78,10,iron],[4.2,12,brass],[3.1,13,boot],[2.12,13.8,steel]]){
      k.tube(c,metal,[j*x,.22,.54],[j*(x+1.15),.22,.54],r,r,24);
    }
    k.tube(brass,copper,[j*14,.22,.54],[j*15.7,.22,.54],1.42,1.42,6);
  }
}
function citadel(k,style){
  const warp=(p,a,i)=>{p[1]-=Math.pow(Math.max(0,cos(a)),8)*(i<3?2:1.32)};
  k.form(steel,metal,[[-12.6,9.4,10.85,1.5],[-12,10.2,11.2,1],[-4,11.63,12.67,.39],[1,11.63,12.8,.3],[11.84,11.61,12.11],[12.69,11.36,11.76],[13.21,10.48,10.94]],.65,warp);
  k.form(brass,copper,[[10.5,11.85,12.4],[12.48,11.81,12.32],[13,11.28,11.86]],.65,warp);
  k.form(brass,copper,[[-12.8,9.54,11.07,1.54],[-11.83,10.53,11.56,1.0]],.65,warp);
  for(const j of [-1,1]){
    k.strip(oxide,paint,[[1.63*j,-14.3,12.6],[1.77*j,-9.4,12.87],[1.97*j,-1.5,13.21],[1.97*j,6,12.84],[1.95*j,9.64,12.47]],3.65);
    k.at([j*4.86,0,12.87],[0,j*.156,j*.264],()=>{
      k.box(brass,copper,[0,0,0],[11.45,4.3,1.1],[0,0,0],.51);
      k.box(coal,glass,[0,0,.45],[11,3.22,1.2],[0,0,0],.42);
      k.box(style.powered?amber:iron,lens,[0,.15,1.09],[8.86,.39,.2]);
    });
    for(let i=0;i<5;i++){
      const a=.049+.248*i,x=11.86*sin(a)**.65,z=12.4*cos(a)**.65;
      k.bolt([j*x,11.2-cos(a)**8*1.32,z],.4,edge,[0,j*a,0]);
    }
    k.curve(brass,copper,[[j*2.6,-3.27,13.19],[j*2.54,-8.71,12.88],[j*2.36,-14.02,12.7]],.28,16);
    k.at([j*9,-7.05,9.67],[0,j*.69,-j*.12],()=>{
      k.box(iron,metal,[0,0,0],[5.8,7.4,1.51],[0,0,0],.46);
      for(let i=-2;i<=2;i++)k.box(coal,rubber,[0,i*1.11,.9],[3.88,.5,.65]);
      for(let i of [-1,1])k.bolt([0,i*3.08,.84],.36);
    });
    for(const [r,x,c] of [[5.3,10,iron],[4.4,12,brass],[3.5,14,coal],[2.8,15,steel]])k.tube(c,metal,[j*x,-5.8,0],[j*(x+1.4),-5.8,0],r);
  }
}
export function combatHelmet(k,style){
  if(style.id===4)citadel(k,style);else flutedPlate(k,style);
}
export function hat(k,style){
  const dark=style.id===3,h=dark?0x38291f:0x9d693a;
  const brim=(p,a)=>{p[1]+=2.96*Math.pow(sin(a),4)-.87*Math.abs(cos(a));p[0]*=1-.03*cos(a)};
  k.form(h,leather,[[4.83,18.53,19.2],[5.1,19.5,20.2],[5.44,19.64,20.39],[5.78,18.3,19.42],[6.1,10.5,11.67]],1,brim,52);
  k.form(h,leather,[[5,10.37,11.56],[7,10.59,11.4],[12.16,9.6,10.54],[14.38,9.17,10.32],[15.1,8.45,9.8],[15.4,7.98,9.6],[15.43,5.31,8.6]],.85,
    (p,a,i)=>{if(i>3)p[1]-=(i-3)*Math.pow(cos(a),4)*1.37},38);
  k.form(boot,leather,[[6,10.81,11.86],[8.69,10.54,11.55]],.88);
  if(dark){
    k.tube(brass,copper,[0,8.5,11.8],[0,8.5,12.6],1.89);
    for(let j=0;j<5;j++){
      const a=j*PI*.4;
      k.edge(brass,copper,[0,8.5,12.4],[3*sin(a),8.5+3*cos(a),12.42],1.3,.51,.31);
      k.bolt([3*sin(a),8.5+3*cos(a),12.58],.46);
    }
  }
}
export function goggles(k,style){
  const up=style.id===1,night=style.night;
  const y=up?5.24:0,X=night&&style.mutant?4.25:3.63,Z=up?9.25:style.mutant?11.13:10.32;
  const color=night?0xef3717:up?0x953819:amber;
  k.form(boot,leather,[[y-1.14,10.46,10.42],[y+1.14,10.46,10.42]]);
  for(const j of [-1,1])k.at([X*j,y,Z],[-.17,j*.18,0],()=>{
    k.tube(coal,rubber,[0,0,-2.6],[0,0,1.25],3.87,3.48,24);
    k.tube(brass,copper,[0,0,1.08],[0,0,2.5],3.53,3.12,24);
    k.hoop(iron,metal,[0,0,2.52],2.64,.47);
    k.oval(color,up?glass:lens,[0,0,2.5],[2.3,2.34,.83]);
    k.curve(ivory,lens,[[-1.54,.57,3.03],[-.8,1.31,3.12],[.44,1.62,3.04]],.084,7,5);
    for(let i=0;i<8;i++)k.bolt([3.24*sin(i*PI/4),3.24*cos(i*PI/4),2.3],.196);
  });
  k.tube(brass,copper,[-1,y,Z+1.05],[1,y,Z+1.05],.46);
}
export function respirator(k){
  k.form(iron,rubber,[[-14,3.13,4,7.6],[-11.7,6.44,6.5,6.7],[-7.5,8.4,7.4,7.6],[-3.45,7.16,6.25,7],[-1.1,2.3,2.74,9]],.8);
  k.tube(steel,metal,[0,-6.9,12],[0,-6.9,15.3],4.25);
  k.tube(brass,copper,[0,-6.9,15.3],[0,-6.9,15.86],3.81);
  for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)if(x*x+y*y<=10)
    k.tube(coal,rubber,[x,-6.9+y,15.83],[x,-6.9+y,15.96],.33,.33,7);
  for(const j of [-1,1])k.at([j*7,-9,9],[.33,.84*j,0],()=>{
    for(let i=0;i<5;i++)k.tube(i%2?iron:steel,metal,[0,0,i],[0,0,i+1],3.35+(i%2)*.3);
    k.tube(coal,rubber,[0,0,5],[0,0,5.5],2.97);k.hoop(brass,metal,[0,0,5.56],2.25,.29);
  });
}
