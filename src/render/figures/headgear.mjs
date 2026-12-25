// Scaled to the same head volume as the cloth hoods and hats. All housings,
// straps and visors bake with the head and follow its live aim in both LODs.
import {PI,sin,cos,metal,copper,paint,glass,leather,rubber,lamp,cloth} from './sculpt.mjs';
import {iron,steel,edge,brass,coal,boot,wax,ivory,oxide} from './kit.mjs';

const circle=(i,n)=>i*2*PI/n;
const arch=(p,a,i)=>{
  p[1]+=Math.max(0,cos(a))**2*[5.2,4.9,2.6,1,0,0,0,0][i];
};
function hinge(k,x,y,z,r,color){
  for(const j of [-1,1]){
    for(const [a,b,ratio,c] of [[-.9,.71,1,coal],[.65,1.36,.79,color],[1.36,1.77,.42,steel]])
      k.tube(c,c===coal?rubber:metal,[j*(x+a),y,z],[j*(x+b),y,z],r*ratio);
    if(k.fine)k.box(coal,rubber,[j*(x+1.78),y,z],[.19,.24,r*.6],[.95,0,0]);
  }
}
function chinStraps(k){
  for(const j of [-1,1]){
    k.strip(boot,leather,[[j*9.44,4.28,5.6],[j*8.42,-3.6,5.7],[j*6.67,-8.17,5.68],
      [j*4.4,-10.45,6.74],[0,-11.63,7.11]],2.25,[j,.54,0],wax);
    k.box(steel,metal,[j*8.9,-2.69,5.61],[.74,1.38,2.98],[0,0,-j*.18],.25);
  }
}
function dome(k,color){
  k.form(coal,rubber,[[-2.95,10.65,11.93,-.32],[-1.54,11.43,12.58,-.32],[5.3,10.86,12.02]],.91,arch);
  const rows=[[-2.12,11.37,12.44,-.41],[-.79,11.79,12.86,-.38],[4.4,11.53,12.46,-.18],
    [8.81,10.67,11.89,-.41],[11.63,8.64,9.97,-.4],[13.32,6.4,7.63,-.4],[14.18,3.87,4.66,-.4],[14.42,.93,1.27,-.4]];
  k.form(color,paint,rows,.92,arch);
  return rows;
}
// Project the racing stripe onto the actual shell, including the arched
// lower edge. A flat ribbon can disappear beneath the double curvature.
function raceStripe(k,rows,dye){
  const last=rows.length-1;
  function project(x,v){
    const front=v<=last, i=front?v:2*last+1-v;
    const [y,w,d,z]=rows[i],a=Math.asin(Math.sign(x)*Math.pow(Math.min(.86,Math.abs(x/w)),1/.92));
    const p=[x,y+.14*i/last,z+(front?1:-1)*(d*Math.pow(cos(a),.92)+.091)];
    arch(p,front?a:PI-a,i);
    return p;
  }
  const len=last*2+1;
  k.patch(dye,paint,8,len,(u,v)=>project((u-.5)*3.38,Math.round(v*len)));
  for(const j of [-1,1]){
    const line=Array.from({length:len+1},(_,i)=>project(2.32*j,i));
    k.curve(dye,paint,line,.16,44);
  }
}
function derby(k,s){
  const bars=s.cover==='cage',color=bars?0x382735:0xa9325e;
  const rows=dome(k,color);
  if(!s.mutant)chinStraps(k);
  hinge(k,10.58,.42,2.64,2.29,brass);
  raceStripe(k,rows,bars?s.color:ivory);
  for(const j of [-1,1]){
    for(const [x,y,z] of [[6.02,9.3,9.48],[7.6,11.63,4.82],[9.24,10.69,1.14]]){
      k.oval(coal,rubber,[j*x,y,z],[.82,.53,1.41],[.11,j*.62,-j*.65]);
    }
    k.at([j*10.91,5.85,4.34],[0,j*1.13,-j*.31],()=>{
      k.oval(bars?0xb83863:coal,paint,[0,0,0],[3.82,3.73,.28]);
      for(let i=0;i<5;i++){
        const a=circle(i,5);
        k.edge(ivory,paint,[0,0,.3],[2.83*sin(a),2.83*cos(a),.32],1.04,.32);
      }
    });
  }
  if(bars){
    for(const y of [-4.3,-9.34]){
      k.curve(edge,metal,[[-11.71,y+2,3],[-9.72,y,11.88],[0,y,15.31],[9.72,y,11.88],[11.71,y+2,3]],.53);
    }
    for(const j of [-1,1]){
      k.tube(steel,metal,[j*4.29,-4.19,14.79],[j*4.29,-9.42,14.79],.42);
      k.curve(steel,metal,[[j*11.91,.37,2.57],[j*11.91,-2.35,3.62],[j*11.12,-7.76,5.29]],.51);
    }
  }
}
function field(k,s){
  const rigid=s.cover==='hardhat',color=rigid?0xe39126:s.linen;
  if(rigid){
    // Raised crown with three ribs, flange, lamp bracket and toggles.
    k.form(color,paint,[[3,10.55,11.7],[3.43,11.21,12.28],[7.48,10.69,11.98],[10.34,9.91,11.37],
      [12.61,8.35,9.52],[13.75,5.28,6.98],[14.33,1.1,3.54]],.89);
    k.form(color,paint,[[3,12.86,14.87,1.77],[3.49,13.25,15.2,1.64],[4.18,11.74,13.27,.82],[4.41,10.84,12.24]],.92,
      (p,a)=>{p[1]-=.86*cos(a)**2});
    for(const j of [-1,0,1]){
      k.curve(color,paint,[[j*6,6.12,10.48],[j*5.18,11.42,9.5],[j*4.23,13.58+.69*(j===0),1.28],
        [j*5.76,12.3,-7.91],[j*6.33,5.57,-10.14]],j?.8:1.35);
    }
    k.form(boot,rubber,[[4.87,11.26,12.57],[6.29,11.29,12.59]],.91);
    k.tube(iron,metal,[0,6.78,11.92],[0,6.78,14.69],3.13,2.72,16);
    k.hoop(brass,copper,[0,6.78,14.59],2.45,.42);
    k.oval(s.powered?ivory:0x816f4b,s.powered?lamp:glass,[0,6.78,14.78],[2.21,2.21,.71]);
    hinge(k,10.83,5.51,.9,1.26,brass);
  }else{
    // Canvas patrol cap with a folded, stitched visor and eyelets.
    k.form(color,cloth,[[4.17,10.31,11.43],[5.29,10.41,11.7],[8.14,10.46,11.39],[11.88,10.19,11.01],
      [13.54,9.21,10.07],[14.24,6.42,7.21],[14.58,2.25,2.96]],.93,(p,a,i)=>{if(i>2)p[1]-=.9*cos(a)});
    k.form(s.scarf,cloth,[[4.21,10.47,11.86],[5.91,10.58,11.87]]);
    const bill=(u,v)=>{
      const a=(u-.5)*PI*.88;
      return [10.53*sin(a)*(1+.14*v),5.45-3.22*sin(a)**2-1.86*v,(10.2+9.23*v)*cos(a)+1.61];
    };
    k.patch(color,cloth,28,6,bill);
    k.curve(s.scarf,leather,Array.from({length:13},(_,i)=>bill(i/12,1)),.37,28);
    if(k.fine)k.curve(boot,leather,Array.from({length:13},(_,i)=>bill(i/12,.875)),.12,28);
    k.box(boot,leather,[0,8.46,11.39],[6.94,4.63,.61],[0,0,0],.23);
    for(const j of [-1,1]){
      k.edge(s.color,cloth,[0,9.67,11.8],[j*2.19,8.25,11.8],.71,.42);
      k.edge(s.color,cloth,[0,8.15,11.8],[j*2.19,6.73,11.8],.71,.42);
      if(k.fine)for(const z of [-3.99,-.68]){
        k.hoop(brass,copper,[j*(10.44-.043*z*z),9,z],.64,.21,[0,j*PI/2,0]);
      }
    }
  }
}
function beret(k,s){
  const color=s.faction==='soviet'?0x8c3428:s.scarf;
  const slope=(p,a)=>{p[1]+=sin(a)*1.78-.74*cos(a)};
  k.form(boot,leather,[[4.49,10.47,11.64],[6.42,10.64,11.94]],1,slope);
  k.form(color,cloth,[[5.72,10.91,12.28],[6.18,12.05,13,-.21,-1.74],[7.55,12.6,13.36,-.37,-2.68],
    [10.49,12.78,12.80,-.36,-2.14],[13.29,10.58,10.89,-.42,-1.79],[14.57,6.68,7.41,0,-1.65],[15.05,2.13,3.14,0,-1.53]],
    1,(p,a,i)=>{slope(p,a);p[1]+=.31*sin(a*3+i*.4)-Math.max(0,-sin(a))**4*[0,2.18,3,2.64,1.27,0,0][i]});
  k.at([2.42,8.17,12.1],[0,.28,.15],()=>{
    k.oval(boot,leather,[0,0,0],[2.63,2.93,.62]);
    k.hoop(brass,copper,[0,0,.41],2.14,.22,[0,0,0],1.13);
    for(const j of [-1,1])k.box(steel,metal,[j*.52,0,.82],[.71,2.86,.52],[0,0,j*.23],.12);
    k.bolt([0,.96,1.15],.59);
  });
}
function guard(k,s){
  dome(k,s.linen);
  hinge(k,10.92,-.33,.62,2.64,steel);
  if(!s.mutant)chinStraps(k);
  k.form(s.scarf,cloth,[[4.43,11.84,12.58,-.25],[6.54,11.51,12.55,-.21]],.9);
  for(const j of [-1,1]){
    k.at([j*9.4,6.2,7.79],[0,.88*j,-j*.18],()=>{
      for(const x of [-1.51,0,1.51]){
        k.tube(brass,copper,[x,-1.86,0],[x,1.36,-.04],.58);
        k.tube(oxide,metal,[x,1.36,-.04],[x,2.62,-.18],.49,.13);
      }
    });
    if(k.fine)for(let i=0;i<4;i++)k.bolt([j*(3.29+i*1.37),3.94-.52*i,12.1-.78*i],.3);
  }
}
function wrap(k,s){
  const color=s.scarf;
  k.form(color,cloth,[[2.79,9.91,11.56],[6.42,10.46,12.3],[9.31,9.59,11.4],[12.47,7.11,9.56],[13.78,3.67,4.73]],
    1,(p,a,i)=>{p[1]+=1.75*sin(a)+.33*sin(5*a+i*.38)});
  for(let i=0;i<4;i++){
    const points=[];
    for(let j=0;j<=20;j++){
      const a=circle(j,20);
      points.push([(10.32-.16*i)*sin(a),3.36+i*2.05+sin(a+.57*i)*1.57,(11.72-.12*i)*cos(a)]);
    }
    k.curve(i===1?s.linen:color,cloth,points,.63,44);
  }
  k.oval(color,cloth,[8.4,2.71,-7.62],[3.53,2.75,3.62]);
  for(const j of [-1,1])k.strip(color,cloth,[[8.4,3,-7.3],[10,.3,-9.2],[8+j*1.9,-7.7,-9.1],[10+j*2.1,-14.88,-8.9]],3.13,[0,0,-1],s.linen);
}
export function openCover(k,s){
  if(s.cover==='derby'||s.cover==='cage')derby(k,s);
  if(s.cover==='guard')guard(k,s);
  if(s.cover==='cap'||s.cover==='hardhat')field(k,s);
  if(s.cover==='beret')beret(k,s);
  if(s.cover==='wrap')wrap(k,s);
}
export {dome,hinge};
