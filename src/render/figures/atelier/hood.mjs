// Iris's hood is sewn from two panels. The curved crown seam and rolled
// opening are shared contours, so the lining follows the cloth at every LOD.
import {sin,cos,exp,both,pointAt,cloth,suede,leather,bronze,brass,bronzite,black} from './forge.mjs';
import {features} from './visage.mjs';

const madder=0xb0241a,scarlet=0xc2351d,lining=0x661117,ox=0x53121a,thread=0xe38758;
const rib=(q)=>sin(q)+.39*sin(2*q+.7)+.14*sin(3*q-.48);
const ease=(x)=>x*x*(3-2*x);
const path=(at,n)=>Array.from({length:n+1},(_,i)=>at(i/n));

// Rows start at the arch above the veil and end at the back of the
// shoulder. The first follows the middle seam from peak to nape.
const panels=[
  [[0,11.12,15.31],[0,13.58,11.27],[0,15.32,5.83],[0,15.54,-1.58],[0,12.5,-8.56],[0,7.25,-12.32],[0,-3.62,-13.81],[0,-18,-14.49]],
  [[4.17,9.84,14.72],[4.54,12.61,10.41],[4.57,14.17,5.19],[4.96,14.26,-1.86],[5.47,11.61,-8.22],[5.86,6.21,-11.82],[5.71,-4.14,-13.33],[4.7,-17.42,-14.14]],
  [[7.68,7.33,13.13],[8.41,10.17,9.93],[8.62,11.54,4.68],[8.97,11.59,-2.06],[9.14,9.71,-7.56],[9.23,5.09,-10.07],[8.93,-4.91,-11.71],[8.41,-17.14,-13.57]],
  [[9.19,3.44,11.61],[10.44,5.82,9.29],[11.17,7.9,3.86],[11.65,7.13,-2.97],[11.56,4.9,-6.73],[11.79,1.57,-8.22],[11.17,-6.68,-10.64],[11.08,-17.66,-12.21]],
  [[8.18,-3.75,11.43],[10.04,-1.13,9.16],[11.61,1.15,4.74],[12.48,1.47,-.52],[12.89,-.22,-4.73],[13.04,-4.21,-7.24],[13.38,-10.17,-9.19],[13.62,-17.42,-11.07]],
  [[7.36,-9.81,11.39],[9.98,-6.93,9.13],[11.29,-5.78,5.04],[12.32,-4.68,.71],[13.19,-6.2,-3.32],[14.24,-9.23,-6.26],[14.84,-13.23,-8.63],[15.37,-17.21,-9.89]],
  [[8.72,-15.91,11.28],[10.45,-14.7,8.78],[12.5,-12.58,5.61],[13.72,-12.26,1.47],[14.85,-11.53,-2.23],[15.64,-13.63,-5.83],[16.83,-15.66,-7.69],[17.43,-17.48,-8.75]],
  [[11.63,-21.51,11.89],[13.27,-19.93,9.56],[14.93,-18.18,6.72],[16.11,-17.62,2.41],[17.08,-16.34,-.36],[17.88,-16.11,-4.11],[18.96,-16.89,-6.31],[19.47,-18.46,-7.91]],
  [[13.26,-28.71,12.1],[14.45,-25.94,10.74],[17.19,-23.2,8.03],[18.89,-20.83,3.83],[19.77,-19.91,-.09],[20.91,-19.89,-3.61],[22.48,-19.23,-7.14],[23.41,-21.01,-10.39]]
];
// Cardinal interpolation keeps the cut smooth between the tailor's marks.
function spline(t,n,at){
  const f=t*(n-1),i=Math.min(n-2,Math.floor(f)),w=f-i;
  const a=at(Math.max(0,i-1)),b=at(i),c=at(i+1),d=at(Math.min(n-1,i+2));
  return b.map((v,j)=>v+(c[j]-v)*ease(w)+.5*w*(1-w)*((1-w)*(c[j]-a[j])-w*(d[j]-v)));
}
function panel(s,u,t){
  const p=spline(t,panels.length,i=>spline(u,panels[i].length,j=>panels[i][j]));
  const spread=Math.min(t*2.7,1),hang=ease(t);
  const ridge=rib(22.6*u+1.32*sin(4.4*t)+s*.46)+.56*rib(35.7*u+2.8*t-s*.64);
  const tuck=.54*exp(-(((u-.044)/.035)**2))-.48*exp(-(((u-.098)/.039)**2));
  const fold=(ridge*(.23+.58*hang)+tuck+.17*sin(10*t+6*u))*spread;
  p[0]=s*(p[0]+fold)+.45*sin(4.1*u-.34)*(1-t)+.89*t*t;
  p[1]+=fold*(.39+.55*cos(4.7*t))+.38*sin(u*14+t*4)+s*spread*(.66*sin(t*6+u*3)+1.27*t*t+1.45*t**7);
  p[2]+=.36*fold+.39*sin(t*9.56+u*13.76)*spread;
  return p;
}
function hood(k){
  const line=path(u=>panel(1,u,0),53);
  k.seam(0x941b14,cloth,line,.193,58);
  k.stitch(line,0xbb5735,.053,.72);
  for(const s of both){
    const cut=v=>s===1?1-v:v;
    k.sheet(madder,cloth,k.fine?58:24,k.fine?52:23,(u,v)=>panel(s,u,cut(v)),(c,u,v)=>{
      const t=cut(v),w=sin(9*t+17*u)+.4*sin(15*u-26*t);
      const dye=.84+.077*w+.036*sin(84*u-13*t)+.12*(1-t)-.21*t*t;
      return c.clone().multiplyScalar(dye);
    });
    // Turn back the front edge, exposing a narrow band of dark lining.
    const edge=t=>panel(s,0,t);
    const facing=(t,q)=>{
      const p=edge(t);
      return pointAt(p,-s*Math.min(1,t*3)*(.2*q+1.02*q*q),-.67*q*(1-t),-3.24*q);
    };
    k.sheet(lining,suede,k.fine?52:24,5,(u,v)=>facing(cut(u),v));
    k.seam(ox,cloth,path(t=>facing(t,.13),48),.34,56);
    k.seam(0xdc4523,cloth,path(edge,48),.24,58);
    k.stitch(path(t=>pointAt(panel(s,.041,t),s*.09,.038,.069),53),thread,.063,.87);
    k.seam(0x881610,cloth,path(t=>panel(s,.123,t),48),.093,52);
    k.seam(0x751311,cloth,path(u=>panel(s,u,1),42),.29,44);
    // A bronzed press stud and a short bar tack close the fold at each temple.
    const p=panel(s,.041,.425);
    k.at(pointAt(p,.13*s,0,.019),[.04,s*.67,.13*s],()=>{
      k.stud(ox,leather,[0,0,0],1.18,.4);
      k.ring(bronzite,bronze,[0,0,.25],.92,.15);
      k.stud(brass,bronze,[0,0,.27],.71,.28);
      k.stud(black,leather,[0,0,.51],.18);
    });
  }
}
function eyeVeil(k){
  // A continuous woven drop hangs in front of the nose. Puckers at the
  // gathering loosen near the scalloped, bound lower edge above the lips.
  const drop=(u,t)=>{
    const x=(u-.5)*20.16,a=x/10.08,b=a*a;
    const bottom=-4.32-1.18*a-1.14*b+.44*sin(.84*x+.78)+.13*sin(2.85*x);
    const y=(11.97-6.31*b)*(1-t)+bottom*t;
    const d=1.91*x+.68*sin(6.53*a+1.28*t)+.99*t*a;
    const crease=.41*rib(d)+.078*sin(3.81*x+.69*t);
    const z=12.59+.86*t+.81*exp(-((x/3)**2))-3.68*b+crease*(1.04-.18*t)
      +.22*sin(a*4+t)-(2.66+1.9*b)*(1-t)**4;
    // Turn the selvedges back into the lining under the two studs.
    const tuck=ease(Math.max(0,(Math.abs(a)-.59)/.41));
    const swing=(-.65*t*t+.36*sin(4*a)+.47*a*t)*(1-tuck);
    return [x+swing-a*(1.58+.98*t)*tuck,y,z-tuck*(1.21+1.38*t)];
  };
  k.sheet(scarlet,cloth,k.fine?96:46,k.fine?21:9,(u,v)=>drop(1-u,v),(c,u,t)=>{
    const x=(.5-u)*20.16;
    const dye=.69+.27*t+.076*sin(x+2*t)+.039*sin(7*x+3*t)+.053*sin(t*42+x);
    return c.clone().multiplyScalar(dye);
  });
  const line=t=>path(u=>drop(u,t),97);
  k.seam(0x82120f,cloth,line(1),.16,105);
  k.seam(0xec602b,cloth,line(.968),.091,98);
  k.stitch(line(.923),0xe0974b,.052,.78);
}
export function oracleHead(k){
  k.at([0,165.45,2.22],[-.059,-.174,-.09],()=>{
    features(k,'oracle',0xedc6a1);eyeVeil(k);hood(k);
  },[1.04,1.04,1.04]);
}
