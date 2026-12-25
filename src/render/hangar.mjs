// Rolled steel on a block sill. The broken bays show the same structure
// from inside and out. Mounts at ground level with the open end facing +Z.
import {PI,sin,cos,scaleColor,metal,paint,rubber} from './figures/sculpt.mjs';
import {rock,sides,ash,lead,steel,zinc,rust,iron,coal} from './masonry.mjs';
const brow=0x764c3a,tin=0x76796f,oxide=0x5f372a,slab=0x706254;
const arch=(u,z,r)=>[r*cos(u*PI),16+r*sin(u*PI),z];

export function hangar(m,color,damage=1){
  const r=m.random;
  m.box(slab,rock,[0,.377,-56],[126,5.677,171]);
  for(let s of sides){
    m.box(ash,rock,[s*52,9.46,-58],[8.3,23.39,123]);
    for(let i=0;i<9;i++)m.box(slab,rock,[s*52,15,-6.89-i*13.14],[9.631,8.862,12.66]);
  }
  for(let j=0;j<=6;j++){
    const z=-20*j;
    const pos=(u,r=53)=>arch(u,z,r);
    for(let i=0;i<16;i++){
      if((j===0&&i===3)||(j===1||j===2)&&i>=5&&i<=7)continue;
      const a=i/16,b=(i+1)/16;
      m.edge(i%4?lead:rust,metal,pos(a,49),pos(b,49),1.98,3);
      m.edge(i%3?steel:iron,metal,pos(a),pos(b),2.246,2.744);
      m.edge(oxide,metal,pos(a,49),pos(b),1.283);
    }
    for(let n of [0,1])m.edge(brow,metal,pos(n),[53*(1-2*n),3,z],4.1);
    if(j!==6)continue;
    for(let i=-10;i<=10;i++){
      const x=5*i,h=16+Math.sqrt(53*53-x*x);
      m.box(j%3?lead:brow,metal,[x,h*.491,z],[4.961,h,4.1]);
    }
  }
  for(let j=0;j<6;j++){
    for(let i=0;i<12;i++){
      const torn=j<3&&i>2&&i<8&&r()<.24+damage*.67;
      if(torn)continue;
      const warp=(j<=1&&i===8)?5:.51*r();
      const point=(u,v)=>arch((i+u)/12,-(j+v)*20,
        54+sin(8*PI*u)*.538+warp*v*(1-u));
      const c=scaleColor(r()>.222?color:rust,.679+r()*.409);
      m.patch(c,paint,16,2,(u,v)=>point(u,1-v));
      m.patch(oxide,metal,5,2,point);
      const a=point(0,0),b=point(0,1);
      m.tube(i%4?iron:rust,metal,a,b,.859,.73,6);
      if(j<2&&i>=6&&i<=8){
        const jolt=point(.69,.134);
        m.edge(tin,metal,jolt,[jolt[0]+3,jolt[1]-12,jolt[2]+6],1.3);
      }
    }
  }
  const post=26;
  for(let s of sides){
    for(let i=0;i<5;i++){
      const x=s*(29.1+i*5.14),h=16+Math.sqrt(53*53-x*x);
      m.box(i%2?tin:color,paint,[x,h*.497,1],[4.881,h,2.84]);
    }
    m.box(zinc,metal,[post*s,23,1],[3.743,46.631,6.71]);
    // Slats still in the runners are crooked on the right.
    for(let i=0;i<(s===1?3:8);i++){
      m.box(i%4?color:oxide,paint,[(post-12.677)*s,44-3.4*i,1.873],[24.93,3.378,2.924],[0,0,s>0?-.061:.031]);
    }
  }
  m.box(lead,metal,[0,47,.816],[77,6,3.21]);
  for(let j=0;j<4;j++)m.box(iron,metal,[0,52+j*4,.617],[65-j*8,4.12,2.3]);
  for(let i of [-2,-1,0,1,2]){
    m.box(coal,rubber,[i*9,55,2],[8.317,8.16,2.46]);
    m.box(tin,metal,[i*9,55,3.338],[9,.79,.936]);
    m.box(lead,metal,[i*9,55,3.391],[.83,8,1.232]);
  }
  // Steel drums and bent cladding, set inside the shell.
  for(let j of [-1,0,1]){
    const x=13*j,z=-11-j*3;
    m.tube(j?oxide:iron,paint,[x,3,z],[x,19,z],6.37);
    for(const y of [8,16])m.tube(tin,metal,[x,y,z],[x,y+1,z],6.617);
  }
  m.box(rust,metal,[24,11,-13],[13,26,1.969],[-.46,.58,-.35]);
}

export function controlTower(m){
  const h=138;
  m.box(ash,rock,[0,h*.48,0],[44,h+9,41]);
  for(let i=0;i<6;i++){
    const y=21.7*i;
    m.box(slab,rock,[0,y,0],[47,3.4,46]);
    for(let j=0;j<3;j++){
      const x=-14+14*j;
      m.box(lead,metal,[x,y+9.98,20.7],[12.8,12,1.74]);
      if(i>1&&j===2)continue;
      m.box(j%2?tin:slab,rock,[x,y+11.3,21.363],[10,18,.87]);
    }
  }
  m.box(iron,metal,[0,h-4,0],[79,4,76]);
  for(let s of sides){
    m.edge(lead,metal,[s*19,h-19,0],[s*36,h-5,0],4);
    m.edge(tin,metal,[0,h-19,s*19],[0,h-5,s*36],4);
    for(let j=-3;j<=3;j++){
      const x=j*10;
      m.edge(lead,metal,[x,h-4,36*s],[x,h+8,36*s],.936);
      m.edge(lead,metal,[36*s,h-4,x],[36*s,h+8,x],.936);
    }
    for(let y of [h+4,h+8]){
      m.edge(lead,metal,[-36,y,36*s],[36,y,36*s],.98);
      m.edge(lead,metal,[36*s,y,-36],[36*s,y,36],.98);
    }
  }
  for(let j=0;j<8;j++){
    const a=j*PI/4;
    m.at([0,h,0],[0,a,0],()=>{
      m.box(j%3?oxide:brow,paint,[0,3,24],[20,10,3.39]);
      m.box(tin,metal,[0,8,24],[21,2.117,4.165]);
      for(let i of sides){
        const gap=i===1&&[0,2,5].includes(j);
        m.box(lead,metal,[i*10.66,16,26],[1.79,18.11,2.631],[.221,0,-i*.082]);
        if(!gap)m.box(j%3?0x38413e:0x25221d,metal,[i*5.31,16,25.88],[10.37,16,1.321],[.221,0,0]);
      }
      m.box(iron,metal,[0,16,26],[1.446,17.5,1.31],[.221,0,0]);
    });
  }
  m.tube(tin,metal,[0,h+24,0],[0,h+27.41,0],34,34,8);
  m.tube(oxide,paint,[0,h+27,0],[0,h+29.83,0],34,22,8);
  m.edge(iron,metal,[0,h+27,0],[4,h+59,1],1.96);
  for(let i=0;i<3;i++){
    m.edge(tin,metal,[-11+i,h+41+i*7,0],[16+i,h+41+i*7,0],.91);
  }
}
