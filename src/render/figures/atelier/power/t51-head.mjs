import {both,sin,cos,abs,PI,TAU,metal,paint,chrome,bronze,rubber,lerp} from '../forge.mjs';
import {dark,tyre,lead,zinc,smoked,glasslight,side,disk,nut} from './castings.mjs';
import {green,shade,china,white,navy,red,brass,lacquer,bare,sgn,patina,flake,scratch,stripe,rimline,breather,shellEdge} from './enamel.mjs';

function crown(k){
  k.oval(tyre,rubber,[0,1,-1],[11.6,15,12.32]);
  k.form(green,lacquer,[[-8,11.18,11.86,-1.14],[-6.63,12.13,12.72,-1.03],[1.11,13.12,13.24,-.41],[6.01,13.27,13.61,-.56],
    [10.51,11.47,12.23,-.91],[14.31,9.42,9.91,-.91],[17.02,5.07,5.36,-.99],[18.21,1.66,1.65,-1]],.88);
  // Each runner is mapped onto the same elliptic crown as the paint.
  const dome=(u,v,d=0)=>{
    const a=u*PI,b=(v-.5)*PI;
    return [sin(b)*(13.72+d),5.86+cos(b)*sin(a)*(13.93+d),-1.02+cos(b)*cos(a)*(14.22+d)];
  };
  k.sheet(green,lacquer,52,44,dome,patina);
  for(const [a,b,c] of [[.392,.61,white],[.412,.449,red],[.469,.551,navy]])stripe(k,dome,a,b,c);
  scratch(k,dome,37);
  flake(k,dome,[[.114,.687,.038,.034],[.26,.213,.063,.015],[.17,.705,.017,.014],[.152,.331,.022,.011]]);
  for(const j of both){
    const runner=u=>dome(.09+.84*u,.5+j*.16,.06);
    rimline(k,runner,24,shade,.39);
    for(const a of [.024,.97])nut(k,runner(a),.67,[0,j*.55,0]);
    k.at([12.14*j,.78,-1.43],side(j),()=>{
      disk(k,dark,metal,-1.43,6.87,1.23);
      disk(k,china,bare,-.26,6.02,1.17);
      disk(k,green,lacquer,.83,5.47,1.01);
      k.ring(zinc,bare,[0,0,1.71],4.68,.54);
      k.ring(tyre,rubber,[0,0,2.23],3.57,.47);
      disk(k,shade,metal,1.83,3.88,.62,12);
      for(const s of both)nut(k,[0,s*3.74,2.49],.53);
      nut(k,[0,0,2.41],1.33);
      if(k.fine)for(let i=0;i<6;i++){
        const a=TAU*i/6;
        nut(k,[4.21*sin(a),4.21*cos(a),2.11],.397);
      }
    });
  }
  // Recessed brow grille and raised, offset work lamp.
  k.at([.27,11.38,11.74],[-.21,0,0],()=>{
    k.plate(dark,metal,[0,0,-.21],8.37,10.19,4.12,1.07);
    k.plate(green,lacquer,[0,-.06,1.67],8.77,9.24,.87,.43);
    for(const s of both){
      k.plate(lead,metal,[s*4.69,-.91,.16],1.82,6.63,4.97,.45);
      for(let i=0;i<5;i++)k.plate(dark,metal,[s*4.72,i*1.08-2.94,2.61],1.98,.48,.52);
    }
    breather(k,[0,-.36,2.82],3.24,false);
  });
  k.at([-7.08,13.04,9.76],[-.2,-.116,0],()=>{
    k.tube(lead,bare,[0,-4.12,-3.64],[0,-1.06,-3.64],2.47);
    disk(k,tyre,metal,-5.59,3.53,5);
    disk(k,china,bare,-2.19,3.36,5.61);
    disk(k,green,metal,2.76,3.52,1.16);
    disk(k,dark,rubber,3.89,2.97,.56);
    k.stud(0x414132,smoked,[0,0,4.42],2.28,.72);
    k.ring(zinc,chrome,[0,0,4.61],2.64,.36);
    k.stud(0xe1ce99,glasslight,[-.84,1.14,5.18],.4,.08);
    k.cable([[-2.43,0,1.16],[-5.26,-.36,.07],[-6.23,-3.82,-.91],[-5.93,-6.76,-4.06]],.54,dark,lead,.59);
  });
}
function slit(k){
  // Narrow continuous smoked visor. The rolled top lip overhangs a smaller
  // lower lip. Both wrap under the temple latches at the far side.
  const glass=(u,v,d=0)=>{
    const j=u*2-1,a=1.23*j,c=cos(a),w=abs(j);
    return [(13.59+d)*sin(a),1.51+2.53*w**1.19+(v-.5)*(2.42+1.24*w),(15.11+d)*c+.83];
  };
  k.sheet(0x161912,smoked,48,8,glass);
  k.sheet(0x393629,smoked,40,1,(u,v)=>glass(u,.27+.051*v,.061));
  for(const [y,r,c,d] of [[0,.63,china,.25],[1,.93,china,.51],[.14,.29,dark,.31],[.906,.37,tyre,.41]])
    rimline(k,u=>glass(u,y,d),36,c,r);
  k.sheet(china,bare,52,8,(u,v)=>{
    const a=glass(u,1,.47),b=glass(u,1,.17);
    b[1]=8.21+sin(PI*u)*.31;b[2]-=1.37;
    return lerp(a,b,v);
  },patina);
  const crease=u=>{
    const q=glass(u,1,.56);q[1]+=.99;q[2]-=.17;return q;
  };
  rimline(k,crease,42,0x695f47,.159);
  for(const s of both){
    nut(k,[s*10.31,6.64,10.63],.48,[0,.71*s,0]);
    const j=s<0?0:1;
    k.edge(0x665d4f,bare,[12.04*s,3.28,5.32],[12.31*s,11.36,1.33],1.34,2.83,.36);
    k.edge(green,lacquer,[12.72*s,6.73,2.52],[12.29*s,12.35,-1.84],2.94,1.87,.47);
    nut(k,[13.42*s,6.87,2.42],.86,side(s));
    k.plate(china,bare,[s*12.84,4.06,6.31],2.42,9.03,4.93,1.06,[0,.55*s,-.09*s]);
    k.plate(zinc,metal,[s*13.49,3.26,6.96],2.33,6.54,2.61,.52,[0,.55*s,-.09*s]);
    rimline(k,t=>glass(j,t,.32),8,zinc,.81);
    for(const y of [1.14,5.47])nut(k,[s*14.68,y,6.96],.73,side(s));
  }
}
function mask(k){
  const front=(u,v,d=0)=>{
    const a=(u-.5)*2.87,f=cos(a),width=10.13+2.65*sin(v*PI)-.74*v;
    return [(width+d)*sgn(sin(a),.81),-14.53+v*15.27+3.04*(1-f)-1.24*f**3+1.87*(1-f)*v,
      3.03+f*(16.31-3.81*v+d)+.64*f**11];
  };
  k.sheet(china,lacquer,53,29,front,patina);
  scratch(k,front,38);
  flake(k,front,[[.62,.656,.017,.084],[.397,.314,.023,.039],[.466,.48,.011,.068],[.29,.831,.018,.061]]);
  k.sheet(zinc,bare,42,6,(u,v)=>lerp(front(u,0),[0,-14.79,0],v));
  rimline(k,u=>front(u,.024,.11),31,zinc,.63);
  for(const s of both){
    rimline(k,u=>front(.5+s*.054,u,.08),12,zinc,.23);
    k.plate(green,lacquer,[s*9.26,-6.41,7.96],6.99,11.76,9.71,1.36,[-.32,.26*s,s*.19]);
    k.at([s*7.35,-3.26,13.62],[-.19,s*.651,0],()=>{
      disk(k,0x463d2f,metal,-.96,2.83,1.74);
      disk(k,zinc,bare,.76,2.22,.94);
      nut(k,[0,0,1.62],1.44,[0,0,0],lead);
      k.tube(brass,bronze,[.64*s,-.47,1.27],[2.63*s,-3.11,2.11],.84);
      k.oval(0x867964,bare,[s*.78,-.74,2.12],[1.28,1.31,.99]);
      k.tube(lead,bare,[.77*s,-.86,2.03],[2.38*s,-2.63,2.21],1.06,.92);
      k.seam(shade,lacquer,[[s*2.42,-2.71,1.96],[s*3.91,-4.73,1.76],[s*6.31,-4.11,-1.34],[s*6.72,1.71,-4.76]],.78);
    });
    // The front socket is set into the cone. A wide, ribbed suction hose
    // bows out under each cheek and locks in behind its ear cup.
    const path=[[s*5.94,-11.51,17.43],[s*10.42,-11.21,17.01],[s*15.66,-9.72,13.19],
      [s*17.34,-7.91,6.21],[s*16.63,-7.64,-1.59],[s*12.76,-6.11,-6.43],[s*9.34,-4.29,-8.03]];
    k.cable(path,2.13,0x544736,0x80715a,1.06);
    k.tube(0x736451,bare,[s*4.03,-11.47,17.46],[s*8.02,-11.35,17.3],3.12,3.25);
    for(const x of [5.16,7.66])k.tube(brass,bronze,[s*x,-11.49,17.4],[s*(x+.54),-11.41,17.36],3.33,3.33);
    k.tube(green,lacquer,[s*10.42,-6.57,-4.79],[s*14.52,-6.47,-5.68],3.43,3.19,12);
    shellEdge(k,[s*5.56,-6.82,16.48],[0,.32*s,0],.68);
    k.seam(0x8b7f69,bare,[[s*8.39,-.53,12.84],[s*9.06,-1.54,13.61],[s*9.33,-4.86,14.53],
      [s*8.61,-7.89,15.81],[s*8.27,-10.04,15.97]],.28);
    k.seam(lead,metal,[[s*1.06,-.22,15.66],[s*1.36,-5.46,17.73],[s*1.43,-8.71,18.91]],.28);
  }
  k.at([0,-12.21,19.28],[.083,0,0],()=>{
    disk(k,china,bare,-2.18,4.52,2.93);
    breather(k,[0,0,.38],4.23);
  });
  k.plate(lead,bare,[0,-4.63,17.21],1.17,8.11,1.61,.21,[-.27,0,0]);
}
export function t51Helmet(k){
  k.at([0,165.84,3.16],[.037,0,0],()=>{crown(k);mask(k);slit(k)},[1.074,1.056,1.021]);
}
