import {PI,cos,sin,both,axis,lerp,v,pointAt,suede,leather,ebony,hide,metal,chrome,bronze,paint,satin,rubber,black,
  iron,edge,steel,wine,red,oxblood,tar,jet,chocolate,coffee,leatherRed,gold,brass,bronzite} from './forge.mjs';

// The long axis of each tapered garment follows the actual elbow or wrist.
export function sleeve(k,look,s,a,b,fore){
  const scout=look==='scout',punk=look==='mohawk',tone=scout?0x39261f:0x272529;
  const length=v(b).distanceTo(v(a));
  k.at(b,axis(b,a),()=>{
    const r=fore?4.36:5.35,h=length;
    k.form(tone,hide,[
      [-2,.62*r,.71*r],[.55,r*.91,.91*r],[2.64,r,.97*r],[4.04,.96*r,.98*r],[6.32,1.08*r,1.15*r],[.37*h,r,r*1.06],
      [.51*h,1.09*r,1.19*r],[.67*h,1.13*r,1.26*r],[.78*h,1.16*r,1.22*r],[.84*h,1.08*r,1.18*r],[.92*h,1.04*r,1.11*r],
      [h,1.01*r,1.09*r],[h+.72*r,.79*r,.83*r],[h+r,.26*r,.32*r]
    ],.93,(p,t,i)=>{
      const fold=.27*sin(3*t+i*3.12);p[0]+=fold*sin(t);p[2]+=fold*cos(t);p[1]+=.64*cos(2*t+i*1.4);
    },28);
    if(fore){
      for(const [y,d,w,lean] of [[3.56,4.76,3.72,.69],[10.31,5.26,6.23,.92],[16.82,5.73,5.1,-1.04],[22,5.62,2.51,.38]]){
        const band=k.belt(y<6||y>20?coffee:scout?leatherRed:iron,y<6||scout?hide:metal,y,d,d*1.09,w,lean*s,.31,0,scout?chocolate:steel);
        if(y<6||y>12&&y<20)k.buckle(band(s*.71,0,.26),3.21,3.31,[.07,s*.71,-s*.16],steel);
        if(k.fine)for(let j=-2;j<=2;j++)k.stud(y===22?brass:steel,chrome,band(-s*.47+j*.28,.18,.21),.19,.17,[0,-s*.47+j*.28,0]);
      }
      k.at([s*5.34,13.41,-.31],[0,s*1.44,-s*.095],()=>{
        k.plate(scout?0x514033:iron,metal,[0,0,0],7,17.1,1.26,.63);
        k.plate(scout?bronzite:wine,satin,[0,2.73,.66],5.86,8.14,.75,.31);
        for(const i of both){
          k.plate(steel,chrome,[i*2.72,0,.61],.52,15.32,.49,.21);
          k.stud(edge,bronze,[i*2.16,-6.67,.89],.29);
        }
        if(punk)for(let i=0;i<3;i++)k.spike([0,2.23-i*4,1],[0,4.59-i*4,4.26],1.17);
      });
    }else{
      k.oval(leatherRed,leather,[s*4.16,1.89,-2.62],[2.19,5.26,3.64]);
      k.belt(punk?red:coffee,leather,h*.53,6.35,7.24,3.25,-.69*s,.31,0,scout?leatherRed:steel);
      k.buckle([s*4.24,h*.53+.31,5.84],3.36,3.61,[.09,s*.65,-s*.08],steel);
      k.at([s*3.81,h-5.55,1.21],[0,1.104*s,-.039*s],()=>{
        k.plate(black,suede,[0,0,1.26],7.71,9.45,1.66,.59);
        k.ring(scout?brass:edge,satin,[0,.18,2.72],2.97,.27,1.21);
        k.stud(scout?gold:oxblood,bronze,[0,.17,2.72],2.67,.39);
        k.plate(tar,hide,[0,.19,3.15],4.1,.73,.4,.13,[0,0,-.58]);
        k.plate(tar,hide,[0,.19,3.15],4.1,.73,.4,.13,[0,0,.58]);
      });
      for(let i=0;i<5;i++){
        const y=h-2.57+i*.94;
        k.seam(scout?chocolate:jet,leather,[[s*2.1,y,-4.7],[s*5.81,y+.21,-2.4],[s*5.46,y,3.18],[s*.86,y-.61,6.23]],.26);
      }
    }
  });
}
export function glove(k,p,s,{grip=false,c=coffee,armor=iron,bionic=false,pose=0}={}){
  k.at(p,[0,s*.23,s*.113],()=>{
    k.oval(black,leather,[0,.13,0],[3.54,3.28,3.57]);
    k.form(c,bionic?paint:hide,[[-8.41,2.16,3.86,.68],[-7.14,2.38,4.05,.52],[-4.29,2.36,4.12,.34],[-.48,2.61,3.28,0],[1.4,2.41,3.01]],.74,null,20);
    k.plate(armor,bionic?metal:hide,[s*1.99,-4.78,.04],1.68,6.72,6.76,.67,[.09,.19*s,0]);
    k.ring(brass,bronze,[s*2.77,-4.44,.24],1.63,.19,1.21,[0,PI/2,0]);
    k.stud(iron,metal,[s*2.86,-4.44,.24],1.21,.39,[0,PI/2,0]);
    const finger=(a,b,d,e,w)=>{
      const ps=[a,b,d,e];
      for(let i=0;i<3;i++){
        k.oval(bionic?black:c,bionic?rubber:hide,ps[i],[w*.96,w,w]);
        k.tube(bionic?armor:c,bionic?metal:hide,ps[i],ps[i+1],w*(1-.07*i),w*(i===2?bionic?.1:.63:.84),10);
        if(i<2){
          k.tube(bionic?gold:tar,bionic?chrome:ebony,lerp(ps[i],ps[i+1],.25),lerp(ps[i],ps[i+1],.44),w*1.02,w*1.02,10);
          k.stud(armor,satin,pointAt(ps[i],s*w*.69,.22,.02),w*.72,w*.59,[0,s*PI/2,0]);
        }
      }
      if(!bionic)k.stud(c,hide,e,w*.67,w*.77);
    };
    for(let i=0;i<4;i++){
      const z=3.42-1.89*i,l=[6.5,7.11,6.83,5.45][i],a=[s*.48,-7.79+i*.29,z];
      const b=[s*(grip?.72:.07),a[1]-l*.43,z+.01],d=grip?[-s*1.22,a[1]-l*.56,z-.23]:[-s*(1.2+pose),a[1]-l*.79,z+.07];
      finger(a,b,d,grip?[-s*3.49,a[1]-l*.27,z-.24]:[-s*(2.7+pose),a[1]-.96*l,z+.16],i===3?.78:.948);
    }
    finger([-.97*s,-3.37,3.08],[-s*2.54,-5.27,4.28],[-s*3.86,-6.56,4.33],
      grip?[-s*3.66,-8.97,3.04]:[-s*4.64,-9.33,3.96],1.21);
  });
}
export function shotgun(k,p){
  k.at(p,[.16,.13,-.513],()=>{
    k.form(0x60311e,hide,[[-8,2.01,2.33],[-3,1.64,2.31],[6,1.53,2.11],[9.4,1.57,2.13],[14.1,1.91,3.67,-2.12],[21.11,2.19,5.76,-3.43],[35,2.31,6.94,-3.47],[36,2.07,6.97,-3.48]],.74,null,24);
    k.plate(black,rubber,[0,36,-3.43],4.83,1.9,14.51,.61);
    k.plate(tar,metal,[0,-15.42,1.16],5.35,23.31,6.59,1.11);
    k.tube(iron,metal,[0,-17,3.77],[0,-86,3.77],1.61,1.28,24);
    k.tube(iron,metal,[0,-12.5,.79],[0,-71,.79],1.43,1.14,22);
    for(const j of both){
      k.plate(bronzite,bronze,[j*2.65,-14.63,.48],.48,16.38,3.72,.159);
      for(let i=0;i<5;i++)k.stud(steel,chrome,[j*2.89,-18.28+2.52*i,1.43],.34,.19,[0,PI/2,0]);
      k.edge(steel,satin,[j*1.54,-25,2.13],[j*1.33,-62,1.72],.46,.86);
    }
    k.tube(chocolate,hide,[0,-31.66,.55],[0,-47.86,.55],2.75,2.21,16);
    for(let i=0;i<11;i++)k.tube(i%4?0x733820:iron,leather,[0,-32.51-1.35*i,.53],[0,-33.29-1.35*i,.53],2.86-i*.05,2.86-i*.05,16);
    for(const y of [-24,-50,-68,-84]){
      k.tube(steel,metal,[0,y,3.77],[0,y-1,3.77],1.76,1.77,20);
      if(y>-80)k.plate(iron,satin,[0,y,1.91],3.32,1.13,5.68,.19);
    }
    k.tube(black,rubber,[0,-86,3.77],[0,-86.07,3.77],1.1,1.1,22);
    k.ring(iron,metal,[0,-2.16,-3.39],2,.52,2.06,[0,PI/2,0]);
    k.seam(brass,metal,[[0,-5.86,-2.39],[0,-3.51,-3.1],[0,-2.16,-2.38]],.39);
    k.seam(coffee,hide,[[0,32,-9.81],[0,13,-13.68],[0,-18,-14.68],[0,-60,-1.01]],.54,30);
    k.plate(brass,metal,[0,-82.71,5.31],.65,1.68,.99,.12);
  });
}
