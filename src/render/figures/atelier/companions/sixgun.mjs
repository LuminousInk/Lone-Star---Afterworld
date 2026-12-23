import {PI,sin,cos,both,black,iron,steel,metal,chrome,satin,brass,bronze,ebony,hide,edge} from '../forge.mjs';
// Independent barrel, ejector rod, cylinder, hammer, grip scales and guard.
// Origin is inside the curled glove. Muzzle points along the local -Y axis.
export function sixgun(k,p,polished=false,short=false){
  const c=polished?steel:0x464348,trim=polished?brass:0xab895b;
  const end=short?-26.3:-33.61;
  k.at(p,[0,0,0],()=>{
    k.at([-.01,0,-.41],[.21,0,0],()=>{
      k.plate(c,metal,[0,0,0],2.88,4.62,12.48,1.12);
      for(const s of both){
        k.plate(0x743918,hide,[1.35*s,0,-.87],1.24,4.21,10.51,.6);
        for(const i of [-4.73,2.02])k.stud(trim,chrome,[1.97*s,0,i],.44,.19,[0,s*PI/2,0]);
        if(k.fine)for(let i=0;i<9;i++)k.seam(0x401e11,ebony,[[s*1.99,-1.65,-4.06+i*.61],[s*2,.03,-3.6+i*.65],[s*1.96,1.66,-3.41+i*.61]],.057,6);
      }
      k.plate(trim,bronze,[0,0,-6.09],3.64,5.12,.68,.23);
    });
    k.plate(c,metal,[0,-3.11,5.91],3.17,7.08,3.28,.78);
    k.plate(c,metal,[0,-6.64,7.5],2.61,11.44,4.64,.62);
    k.plate(c,satin,[0,-1.33,8.65],4.12,2.18,5.84,.43);
    k.edge(iron,metal,[0,-1.73,9.16],[0,2.92,10.86],1.14,1.7,.37);
    k.plate(c,metal,[0,3.21,11.23],1.24,1.49,3.14,.31,[.35,0,0]);
    k.edge(c,satin,[0,-.46,11.82],[0,-13.74,11.82],2.68,1.41,.46);
    k.plate(c,metal,[0,-11.42,9.53],3.69,2.53,5.58,.41);
    k.tube(c,satin,[0,-2.03,9.02],[0,-10.52,9.02],3.01,2.98,24);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      k.at([2.41*sin(a),-5.84,9.02+2.41*cos(a)],[0,a,0],()=>{
        k.plate(0x242328,ebony,[0,-.83,.48],1.53,5.96,.33,.16);
        k.tube(brass,bronze,[0,3.71,0],[0,4.01,0],.56,.47);
      });
    }
    for(const y of [-2.28,-9.91])k.tube(trim,bronze,[0,y-.171,9.02],[0,y+.17,9.02],3.05,3.07,24);
    k.seam(trim,bronze,[[0,-2.41,4.98],[0,-4.24,2.14],[0,-7.46,1.46],[0,-9.89,3.47],[0,-10.57,6.67]],.43);
    k.seam(steel,chrome,[[0,-6.31,5.89],[0,-5.71,3.89],[0,-4.57,3.11]],.31);
    k.tube(c,chrome,[0,-12,10.78],[0,end,10.78],1.42,1.12,16);
    k.tube(black,ebony,[0,end,10.78],[0,end-.052,10.78],.81,.81,16);
    k.plate(c,satin,[0,(end-12)*.5,12.04],.81,-end-11,.47,.13);
    k.plate(trim,bronze,[0,end+1.04,12.71],.41,1.94,1.21,.22,[.31,0,0]);
    k.tube(iron,metal,[0,-12,8.62],[0,end+6,8.62],.78,.66,10);
    k.tube(steel,chrome,[0,end+7,8.62],[0,end+3.57,8.62],.47,.41);
    for(const y of [-12,-16,end+1])k.tube(trim,bronze,[0,y,10.78],[0,y-.44,10.78],1.45,1.45);
    for(const s of both)for(const y of [-1.56,-11.04])k.stud(edge,chrome,[1.98*s,y,8.12],.45,.28,[0,s*PI/2,0]);
  });
}
