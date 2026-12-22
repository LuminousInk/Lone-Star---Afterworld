// Boots, trousers and segmented greaves rest in the joint frame built in rig.
import {PI,sin,cos,abs,exp,both,metal,bronze,chrome,satin,cloth,leather,hide,suede,rubber,paint,iron,steel,edge,
  brass,black,jet,tar,coffee,bone,oxblood,leatherRed} from './forge.mjs';

export function boots(k,look,s){
  const gothic=look==='halo',scout=look==='scout';
  const upper=scout?coffee:gothic?0x293443:tar,trim=scout?steel:gothic?brass:iron;
  const w=gothic?1.34:1.12;
  k.at([s*11.71,0,0],[0,.035*s,0],()=>{
    // Milled heel and separate flexible toe bed. Avoid flat box shoes.
    k.form(black,rubber,[[.28,4.75,4.87,-1.81],[1.24,4.99,5.74,-1.91],[3.61,5.08,6.1,-1.46],[5.14,4.87,6.09,-1.36]],.53,null,22);
    k.form(black,rubber,[[.42,4.91,6.19,12.94],[1.19,5.8,7.94,12.59],[2.14,5.97,8.52,12.08],[3.31,5.86,8.28,11.84]],.61,
      (p,a)=>{p[1]+=1.22*Math.max(0,cos(a))**3},26);
    k.form(upper,gothic?paint:hide,[
      [2,5.86,13.68,6.52],[3.34,6.14,14.11,6.52],[4.96,6.04,13.94,6.34],[6.43,5.89,13.05,5.54],[7.74,5.63,11.98,4.95],
      [9.13,5.59,8.41,1.07],[11.9,5.28,6.18,.05],[14.9,5.52,6.28,-.13],[15.46,5.39,6.17,-.15]
    ],.74,(p,a,i)=>{
      const t=cos(a);p[1]+=i<4?1.44*abs(t)**1.97:0;
      if(i>5)p[2]+=sin(i*3+a)*.4;
    },36);
    for(const j of both){
      for(let i=0;i<5;i++)k.plate(black,rubber,[j*4.42,1.02+(i===4?.36:0),7.12+i*2.78],2.34,1.41,1.53,.14,[0,j*.23,0]);
      k.plate(black,rubber,[j*3.6,.43,-1.4],2.58,.84,7.98,.28);
      k.stud(iron,metal,[j*5.54,10.74,1.22],2.78,.71,[0,PI/2,0]);
      k.ring(trim,chrome,[j*6.16,10.74,1.22],2.62,.3,1,[0,PI/2,0]);
      k.stud(trim,metal,[j*6.41,10.74,1.22],.64,.46,[0,PI/2,0]);
    }
    k.form(trim,satin,[[3.27,5.74,5.39,15.11],[4.13,5.94,6.03,15.39],[6.23,5.87,5.87,15.35],[8.46,4.72,4.21,15.12]],
      .74,(p,a,i)=>{p[1]+=.81*abs(cos(a))**2;if(i>1)p[1]+=(gothic?1.26:.11)*sin(a*4)},32);
    if(scout)k.spike([0,6.01,19.2],[0,6.03,23.61],1.98,edge);
    for(let m=0;m<3;m++){
      k.seam(trim,leather,[[-4.85,6.36+m,12.67-m*2.38],[-.28,8.16+m,12.28-m*2.53],[4.81,6.82+m,12.55-m*2.38]],.364,9);
    }
  },[w,1,1]);
}
function gaiter(k,look,s){
  const scout=look==='scout',punk=look==='mohawk',tone=scout?0x564e39:punk?0x302729:0x522324;
  k.at([11.47*s,0,0],[0,0,0],()=>{
    k.form(tone,scout?suede:hide,[
      [9.5,5.16,6.09,.1],[12.23,6.15,6.81,0],[14,5.93,6.74,-.05],[16.48,5.77,6.06,-.06],[17.64,6.16,6.42,.09],
      [19.71,5.45,6.29,0],[22.13,6.24,6.89,-.29],[26.17,6.83,7.84,-.57],[29.47,7.24,8.54,-.61],
      [32.6,7.61,8.74,-.25],[37.43,7.42,8.18,.56],[41.23,6.67,7.31,1.35],[45.61,6.59,7.02,2.43],[48.85,6.21,6.62,2.52]
    ],.96,(p,a,i)=>{p[0]+=.29*sin(6*a+i*.81);p[2]+=.19*sin(4*a+i*2.98);p[1]+=.48*sin(a*2.3+i)},32);
    for(const [y,rx,rz,h,lean] of [[15.3,6.54,7.19,3.4,-.41],[20.85,6.63,7.67,4.28,.89],[30.7,8,9.31,4.21,-1.62],[42.69,7.26,8.18,3.48,1.68]]){
      const o=k.belt(scout?coffee:jet,hide,y,rx,rz,h,s*lean,.34,y>39?1.9:-.1,scout?leatherRed:iron);
      if(y<35){
        const a=s*(y<20?1.14:.74);
        k.buckle(o(a,0,.51),4.18,h+.23,[-.025,a,-.11*s],punk?brass:steel);
        for(let i=0;i<3;i++)k.stud(steel,chrome,o(a-s*(.48+i*.267),.08,.29),.23,.17,[0,a,0]);
      }
    }
    // Drilled metal toe-side shield. Flanges curl around the shin.
    const plate=(u,t)=>{
      const a=(u-.5)*2.08;
      return [(5.9+1.27*t)*sin(a),17+20.8*t+1.92*cos(a*2)*t,1.08+(6.25+2.48*t)*cos(a)];
    };
    k.sheet(scout?0x787157:iron,metal,20,6,plate);
    for(const u of [0,1]){
      k.seam(tone,hide,[plate(u,0),plate(u,.46),plate(u,1)],.27);
      k.stud(edge,metal,plate(u,.9),.43);
    }
    k.seam(brass,satin,[plate(0,1),plate(.5,1),plate(1,1)],.23);
    k.at([-.52*s,48.1,5.26],[-.24,0,0],()=>{
      k.oval(black,rubber,[0,0,0],[7.19,8.14,5.5]);
      k.form(scout?0x6b674d:punk?0x503231:0x553339,paint,[
        [-7.11,4.98,2.11,2.83],[-5.18,6.15,3.71,2.71],[.5,6.93,4.33,2.28],[5.48,6.29,3.93,1.44],[7.97,4.58,2.61,1.13]
      ],.69,(p,a,i)=>{if(i===4)p[1]-=1.79*abs(sin(a));p[2]+=1.27*exp(-(p[0]**2)/3.1)*cos(a)},24);
      for(const j of both){
        k.stud(steel,chrome,[j*5.86,-1.34,5.66],.42);
        k.seam(scout?coffee:brass,leather,[[j*5.74,-4.7,4.74],[j*3.73,-5.8,6.39],[0,-7.16,6.09]],.21);
      }
    });
  });
}
export function legs(r,look){
  const scout=look==='scout',punk=look==='mohawk',c=scout?0x72644d:punk?0x29242a:0x422022;
  r.sculpt('Pelvis',k=>{
    k.form(punk?coffee:c,leather,[[82,13.67,9.58,-.96],[85,16.17,11.61,-.73],[91,17.7,12.39,-1],[95,17.5,12.29,-.91],[97,16.94,11.92,-.58]],.94,null,42);
  },'Tailored waist');
  for(const s of both){
    const side=s<0?'R':'L';
    r.sculpt('Foot.'+side,k=>boots(k,look,s));
    r.sculpt('Shin.'+side,k=>gaiter(k,look,s));
    r.sculpt('Thigh.'+side,k=>{
      const center=[s*9.29,0,0];
      k.at(center,[0,0,0],()=>{
        const rows=[[45.12,6.1,6.25,2.53],[49.14,6.25,7.21,2.29],[52.76,6.27,7.68,2.19],
          [54.92,6.67,7.91,2.31],[56.14,6.42,7.81,2.22],[59.75,7.39,8.67,2.3],[65.17,8.15,9.78,1.62],
          [72.68,9.23,10.83,.49],[79.08,9.79,11.43,-.31],[83.75,9.95,11.85,-.38],[88.86,9.67,11.49,-.42],[94,7.13,8.68,-1.49]];
        k.form(c,scout?suede:leather,rows,1,(p,a,i)=>{
          p[0]+=s*(1.37-(i/rows.length)*1.91);
          const wrinkle=Math.max(0,1-abs(p[1]-55)/12);
          p[2]+=(.16+.47*wrinkle)*cos(3*a-i*2.39);p[1]+=(.32+wrinkle)*cos(a-.4*i);
        },38,false);
        for(const [y,rx,rz,lean] of [[62,8.66,9.96,-3.48],[75,10.01,11.87,1.84],[82.51,10.23,12.24,-1.39]]){
          const band=k.belt(y===62?scout?coffee:oxblood:tar,leather,y,rx,rz,y<70?4.1:3.63,lean*s,.35,y<70?1.94:-.11,y===62?bone:iron);
          if(y===62&&scout){
            for(let i=-4;i<=4;i++){
              const a=.36*i;
              k.at(band(a,0,.21),[0,a,-.15*s],()=>{
                k.plate(bone,cloth,[0,0,0],2.03,2.03,.14,.036,[0,0,PI/4]);
                k.plate(black,cloth,[0,0,.09],1.06,1.06,.13,.01,[0,0,PI/4]);
              });
            }
          }else k.buckle(band(s*.61,.09,.46),4.57,4.63,[.12,s*.61,lean*.06*s],edge);
        }
        if(s>0||punk)k.at([s*8.35,77,6.05],[0,s*.81,-.12*s],()=>{
          k.plate(coffee,hide,[0,0,0],7.43,13.82,3.57,1.27);
          k.plate(tar,hide,[0,3.52,1.36],7.98,6.11,2.17,1.02);
          k.stud(brass,bronze,[0,2.65,2.59],.61);
          k.plate(edge,metal,[0,-3.14,2.12],1.54,4.16,.82,.37);
        });
      });
    });
  }
}
