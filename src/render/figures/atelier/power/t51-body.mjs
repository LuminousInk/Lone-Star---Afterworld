import {PI,TAU,both,sin,cos,abs,paint,metal,leather,bronze,rubber} from '../forge.mjs';
import {dark,tyre,ferrite,lead,zinc,rim,up,side,disk,nut,fins,star} from './castings.mjs';
import {green,light,shade,china,white,navy,red,amber,soot,brass,hide,lacquer,bare,seal,
  sgn,patina,flake,scratch,stripe,rimline,glassPort,shellEdge} from './enamel.mjs';

// The shell is open on the outboard end. Its front corner drops over
// the axle of the arm, then curls back up toward the outer edge.
export function t51Cap(k,s){
  const surface=(u,v,d=0)=>{
    const a=PI*u,f=cos(a),lift=sin(a),width=26.45+27.44*v;
    const root=132.26+3.57*v+15.14*v*v*v;
    const peak=165.01-3.22*v-8.34*v*v+1.31*v**5;
    const x=width+(4.76*v-3.76)*lift+1.86*sin(PI*v)-1.83*f*f;
    const y=root+(peak-root+d)*sgn(lift,.926)+.56*sin(PI*v);
    const z=(20.06-5.12*v**3+d)*sgn(f,.91)-.26;
    return [x*s,y,z];
  };
  const sample=(u,v,d)=>surface(v,u,d);
  k.at([s*34.41,142,0],[0,0,-s*.19],()=>{
    k.oval(soot,rubber,[-1.06*s,.88,0],[17.69,15.98,17.61]);
    k.oval(0xa3987f,bare,[s*1.59,1.24,.41],[15.64,13.97,17.83]);
    k.oval(shade,lacquer,[s*1.59,-2,.41],[16.13,12.11,16.41]);
    k.tube(ferrite,metal,[s*4.1,-.79,0],[s*16.41,-.79,0],11.2,9.44,24);
    k.tube(0x9b907c,bare,[s*13.62,-.79,0],[s*17.21,-.79,0],8.81,8.49,24);
    // The exposed pivot stays inside the skirt of the shoulder.
    k.at([s*12.97,-.79,0],side(s),()=>{
      k.ring(tyre,rubber,[0,0,.27],10.04,.63);
      k.ring(zinc,bare,[0,0,1.27],9.14,.41);
      if(k.fine)for(let i=0;i<7;i++){
        const a=TAU*i/7;
        nut(k,[7.44*sin(a),7.44*cos(a),4.33],.58);
      }
    });
    shellEdge(k,[s*17.24,-.79,0],side(s),5);
  });
  k.sheet(lead,bare,34,14,(u,v)=>surface(u,v,-1.36));
  k.sheet(light,lacquer,k.fine?59:19,k.fine?33:10,surface,patina);
  for(const u of [0,1]){
    k.sheet(zinc,bare,28,1,(t,r)=>surface(u,t,r*1.36-1.36));
    rimline(k,t=>surface(u,t,.1),26,shade,.58);
    const flange=(t,r)=>{
      const q=surface(u,t,-1.03-r*.54);
      q[1]-=(2.83+1.71*sin(t*PI))*r+.16;return q;
    };
    k.sheet(ferrite,metal,32,5,flange,patina);
    rimline(k,t=>flange(t,.82),27,lead,.51);
    rimline(k,t=>flange(t,.22),27,zinc,.38);
    for(const a of [.26,.49,.75,.91])nut(k,flange(a,.56),.64,[0,u*PI,0]);
    // Rolled inner lip with a separate weathered sealing strip.
    const lip=(v,t)=>{
      const q=surface(v,t,-2.44);q[1]-=4.02-1.81*sin(PI*v);return q;
    };
    if(u===0){
      k.sheet(0x514939,bare,34,12,lip);
      rimline(k,v=>lip(v,.98),29,rim,.51);
    }
  }
  for(const v of [0,1]){
    k.sheet(shade,bare,32,1,(u,t)=>surface(u,v,t*1.36-1.36));
    rimline(k,u=>surface(u,v,.02),32,v?zinc:shade,.54);
    rimline(k,u=>surface(u,v,-1.24),32,soot,.44);
  }
  for(const [a,b,c] of [[.009,.045,navy],[.045,.065,china],[.065,.088,red]]){
    // Keep the stripes a consistent physical width as the shell flattens
    // toward its turned-up point. Mirror them onto the rear.
    for(const side of both){
      const band=(u,r,d)=>{
        let v=r*(1+.44*u+.41*u*u);
        return sample(u,side===1?v:1-v,d);
      };
      stripe(k,band,a,b,c);
    }
  }
  flake(k,surface,[[.221,.05,.041,.027],[.148,.323,.062,.022],[.465,.924,.019,.059],
    [.369,.036,.043,.016],[.096,.3,.008,.042,.207],[.078,.839,.016,.043,.207],[.86,.23,.048,.026]]);
  for(const u of [.263,.513,.747]){
    const q=surface(u,.036,.21);
    nut(k,q,.62,[-PI*u,-s*.23,0],shade);
  }
  scratch(k,surface,51);
  k.at([s*29.37,135.94,17.43],[.04,s*.212,-s*.1],()=>{
    k.tube(tyre,metal,[0,-7.48,-2.13],[0,3.68,-2.26],4.52,6.37);
    k.plate(soot,metal,[0,1.39,-1.1],11.91,14.17,3.98,1.43);
    glassPort(k,[0,0,2.57],1.16);
    k.tube(soot,metal,[s*1.64,-6.19,1.59],[s*7.22,-4.94,.46],1.13,1.41);
    k.ring(0x534632,bare,[0,0,3.62],6.02,.63);
    if(k.fine)for(let j=0;j<6;j++){
      const a=TAU*j/6;
      nut(k,[6.09*sin(a),6.09*cos(a),3.96],.41);
    }
    k.tube(zinc,metal,[-s*3.7,-7.14,-1.03],[-s*3.78,-1.49,-1.06],1.41);
  });
}
function emblem(k){
  // The small stamped badge sits below the centre of the breastplate.
  const tin=0xb69455;
  k.at([-1.84,118.42,23.34],[.061,0,0],()=>{
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      k.at([0,0,0],[0,0,a],()=>{
        k.sheet(i%2?0xb85a3e:tin,bare,1,1,(u,t)=>[(u-.5)*(1-t)*4.77,4.47+t*3.37,.12]);
        k.edge(china,bare,[-2.12,4.88,.21],[0,7.73,.21],.226,.14);
      });
    }
    disk(k,brass,bare,.05,5.91,.42,8);
    disk(k,0x38557a,seal,.42,5.21,.26,8);
    k.ring(china,metal,[0,0,.72],5.36,.29,1,[0,0,0],8);
    for(const j of both){
      k.edge(white,bare,[j*4.18,-4.47,.95],[-j*4.18,3.01,.95],.44,.31);
      k.edge(tin,metal,[j*3.14,1.42,.95],[j*3.1,3.11,.95],.81,.29);
    }
    k.plate(0xad6431,lacquer,[0,-1.88,1.06],9.81,3.53,.39,.16);
    k.plate(tin,bare,[0,-2.26,1.33],10.77,.81,.37);
    k.plate(tin,bare,[0,-.49,1.32],10.41,.44,.27);
    star(k,[0,2.84,1.06],1.42,white);
    k.at([0,-2.91,0],[0,0,0],()=>disk(k,brass,bare,1.04,1.52,.46));
    star(k,[0,-4.26,1.38],2.68,0xe6ad38);
  },[.86,.91,.86]);
}
function pan(k){
  // Loft from the lower brass flange to the cutout of the leather yoke.
  const surface=(u,v,d=0)=>{
    const a=2.93*(u-.5),s=sin(a),f=cos(a),q=abs(s);
    const w=17.92+6.58*sin(v*2.38)+.41*sin(v*PI);
    const h=108.16+v*31.69+4.13*q*q+5.39*q*q*v;
    const forward=17.16+2.33*sin(v*PI)-2.09*v*v;
    return [(w+d)*sgn(s,.87),h,3.91+(forward+d)*sgn(f,.92)];
  };
  k.sheet(light,lacquer,k.fine?52:18,k.fine?43:12,surface,patina);
  k.sheet(shade,metal,20,13,(u,v)=>surface(u,v,-1.4));
  scratch(k,surface,37);
  flake(k,surface,[[.258,.42,.033,.084],[.439,.918,.029,.029],[.739,.762,.039,.046],
    [.645,.082,.023,.033],[.507,.577,.014,.022],[.289,.832,.025,.079],[.687,.669,.009,.068]]);
  for(const a of [0,1]){
    rimline(k,v=>surface(a,v),24,shade,.63);
    rimline(k,u=>surface(u,a),28,shade,.48);
    k.sheet(zinc,metal,17,1,(u,t)=>surface(u,a,-t*1.2));
  }
  const ridge=(u,v,d=0)=>{
    const a=(u-.5)*PI;
    return [(21.67-4.74*v+d)*sin(a),139.13+8.61*v+8.17*abs(sin(a))**1.92,
      2.86+(16.78-5.91*v+d)*cos(a)];
  };
  k.sheet(0x614433,leather,38,9,ridge,patina);
  rimline(k,t=>ridge(t,.158,.119),38,0x33281d,.28);
  if(k.fine)k.stitch(Array.from({length:29},(_,j)=>ridge(.096+.808*j/28,.247,.225)),0x977044,.095,.76);
  for(const y of [0,1])rimline(k,t=>ridge(t,y,.07),34,y?lead:brass,.39);
  for(const s of both){
    const strap=[[s*12.56,135.11,20.04],[s*13.41,139.81,18.09],[s*15.24,145.21,14.29],[s*15.76,150.35,6.34],
      [s*16.81,152.96,-2.46],[s*16.11,149,-9.74],[s*14.54,142.16,-15.71]];
    k.strip(hide,leather,strap,3.62,[0,.36,1],zinc);
    k.at([s*13.86,138.39,19.04],[-.44,.58*s,.017*s],()=>{
      k.plate(ferrite,metal,[0,0,0],3.66,7.91,1.91,.56);
      k.buckle([0,.81,1.22],4.38,3.63,[0,0,0],zinc);
      k.plate(hide,leather,[0,.78,1.48],2.81,1.87,.57,.21);
      k.tube(brass,bronze,[0,-.68,2.11],[0,.92,1.98],.38);
      nut(k,[0,-2.59,1.21],.64);
    });
  }
  if(k.fine)emblem(k);
  k.at([10.37,116.74,20.84],[.026,.53,0],()=>{
    for(const j of both){
      k.plate(white,paint,[1.82*j,0,0],.26,3.88,.19);
      k.plate(white,paint,[0,1.82*j,0],3.87,.26,.19);
    }
    star(k,[0,0,.13],1.48);
  });
}
function battery(k){
  k.at([0,129.48,-17.22],[0,PI,0],()=>{
    k.plate(dark,metal,[0,.56,0],34.51,42.76,11.32,2.41);
    k.plate(green,lacquer,[0,.56,6.28],30.72,39.13,6.85,1.46);
    k.plate(zinc,bare,[0,11.41,9.47],24.14,13.73,3.41,1.08);
    fins(k,[0,11.86,11.26],[0,0,0],20.02,9.77,7);
    k.at([0,-4.86,9.06],[0,0,0],()=>{
      disk(k,shade,metal,-.92,10.03,3.11,12);
      disk(k,dark,metal,1.91,8.99,2.11,12);
      k.ring(zinc,bare,[0,0,3.91],7.71,.81);
      disk(k,soot,metal,3.86,6.63,1.61,10);
      disk(k,brass,bronze,5.37,4.27,1.23,10);
      k.ring(amber,[.28,.12,.24,.49],[0,0,6.66],3.42,.49);
      nut(k,[0,0,6.49],1.53);
      for(let i=0;i<8;i++)nut(k,[8.26*sin(i*.25*PI),8.26*cos(i*.25*PI),4.42],.77);
    });
    for(const s of both){
      k.at([s*16.63,0,3.72],[0,0,s*.044],()=>{
        k.tube(shade,lacquer,[0,-17.87,0],[0,18.63,0],4.76,5.18);
        for(const y of [-16,-11.32,12.11,18]){
          k.tube(lead,metal,[0,y-1,0],[0,y+.85,0],5.49);
          k.ring(zinc,bare,[0,y+.81,0],5.31,.32,1,up);
        }
        k.tube(dark,metal,[0,19,0],[0,22.31,0],4.53);
        k.ring(brass,bare,[0,22.44,0],3.42,.62,1,up);
      });
      k.cable([[s*8,-13.41,9.96],[s*13,-18.56,8.17],[s*20.72,-11.03,3.41],[s*22.63,-5.81,-6.24]],1.49,tyre,ferrite,.9);
    }
  });
}
export function t51Torso(k){
  k.form(tyre,rubber,[[96,15.88,12.72],[108,17.38,13.2],[126,22.87,14.31],[143,21.12,13.33],[150,13.54,12.22]],.71);
  for(let i=0;i<4;i++){
    const y=98.64+3.76*i;
    k.belt(i===3?china:hide,i===3?bare:leather,y,16.61+.79*i,14.31+.92*i,3.81,.13,.67,1.34,i===3?zinc:0x44312a);
  }
  k.oval(hide,leather,[0,140.21,.33],[19.31,10.42,14.13]);
  k.tube(tyre,rubber,[0,138,0],[0,162,0],11.81,10.03);
  k.tube(soot,bare,[0,144.57,0],[0,150.47,0],15.3,14.96);
  for(const y of [145.44,149.91,152.67])k.ring(lead,metal,[0,y,0],13.13,.79,1,up);
  for(const s of both){
    k.oval(china,bare,[s*22.47,134.89,-.71],[8.79,14.91,12.84]);
    k.oval(dark,rubber,[s*23.83,134.67,-.77],[9.61,10.64,10.21]);
    k.cable([[s*19.04,134.63,5.41],[s*22.82,124.12,1.79],[s*20.89,113.17,-4.76],[s*17,105,-6.41]],1.81,tyre,lead,.88);
    k.edge(zinc,metal,[s*14.31,107.63,10.38],[s*27.22,125.08,9],3.6,3.61,.81);
    k.tube(lead,metal,[s*19.8,110.41,8.07],[s*25.64,121,7.46],2.63);
    k.tube(0x735d48,metal,[s*21.03,109.16,7.17],[s*25.63,119.7,6.34],1.31,1.61);
    k.plate(soot,metal,[s*21.51,116.47,3.64],11.17,7.91,13.63,1.41,[0,0,.32*s]);
    shellEdge(k,[s*26.63,117.93,4.77],side(s),3.87);
  }
  pan(k);battery(k);
  k.plate(china,bare,[0,108.36,18.89],27.67,4.72,4.86,1.43);
  for(const s of both)shellEdge(k,[s*10.81,108.17,21.34],[0,s*.22,0],1.89);
}
