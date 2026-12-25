import * as T from '../../vendor/three.module.min.js';
import {TAU,PI,sin,cos,copper,metal,rubber,glass,lamp,paint,scaleColor} from './figures/sculpt.mjs';
import {StoneDraw,zero,sides} from './masonry.mjs';
import {turn} from './vault-wheel.mjs';

const ink=0x121817,seam=0x343128,iron=0x444740,brass=0xe1a741,plate=0x766d54,
  copperPipe=0xcd6137,nickel=0xb5ac98,dark=0x292b28,red=0xae2811,maroon=0x782b22,
  green=0x85fd38,emerald=0x26873c,phosphor=0xc9ff7b,umber=0x6e3d2b;
const worn=[.58,.41,.939,0],high=[.329,.728,.46,0],wet=[.196,.236,.081,.23],signal=[.252,.18,.04,2.61];
function sleeve(m,y,c,r,h){
  m.tube(c,metal,[0,y-h*.5,0],[0,y+h*.5,0],r,r,48);
}
function valve(m,x,y,z,r){
  m.face(ink,rubber,x,y,z-2.61,r*1.03,3.88);
  m.face(iron,metal,x,y,z,r*.277,9.61);
  m.hoop(red,worn,[x,y,z+3.62],r,r*.111);
  for(let j=0;j<5;j++){
    const a=TAU*j/5;
    m.tube(red,worn,[x,y,z+3.62],[x+r*sin(a),y+r*cos(a),z+3.62],r*.076,r*.095,7);
  }
  m.fasten(x,y,z+5.3,r*.22);
}
function vessel(m,s){
  // A ribbed outer jacket, recessed emergency gauges and a grated gallery.
  m.form(iron,worn,[[4,57,57],[17,61,61],[31,60,60],[41,55.4,55.4],[182,55.4,55.4],
    [198,56.91,56.91],[214,60,60],[225,60,60]],1,null,54);
  for(let [y,c,r,h] of [[12,seam,62,15],[21,plate,62,6],[34,ink,60,4],[48,umber,58,10],[55,brass,59,3],
    [86,dark,58,9],[91,nickel,58,3],[95,dark,57,3],[177,brass,57,6],[183,dark,60,8],
    [188,plate,61,4],[191,nickel,61,2],[207,ink,62,7],[217,plate,63,14],[224,brass,64,4],
    [227,ink,59,4],[232,nickel,60,4]])sleeve(m,y,c,r,h);
  m.at(zero,[-PI/2,0,0],()=>turn(m,brass,worn,[[50,230],[63,230],[65,234],[63,237],[53,237],[50,234],[50,230]]));
  for(let j=0;j<18;j++)m.at(zero,[0,TAU*j/18,0],()=>{
    m.box(seam,metal,[0,134.91,54.67],[17,78.44,2.91]);
    m.box(j%5===1?plate:0x646752,worn,[0,134,56.546],[15.71,74.104,2.977],zero,.829);
    m.box(iron,metal,[-9.454,136.092,55],[2.023,80,7.879]);
    if(j%6===0||j%6===1||j%6===5){
      m.box(dark,rubber,[0,135.641,58.77],[13.14,63.616,5.223],zero,1.58);
      m.box(emerald,wet,[0,135.641,61.317],[9.746,55.473,2.432],zero,1.048);
      const h=29.736+13.83*cos(j*4.49-s*1.45);
      m.box(green,lamp,[0,109.739+h/2,62.661],[6.841,h,1.61],zero,.663);
      m.box(phosphor,signal,[0,110.433+h,63.398],[6.87,1.456,.57]);
      for(let i=0;i<9;i++)m.box(i%3?nickel:brass,metal,[3.134,115.94+5.27*i,64.11],
        [i%3?1.833:3.55,.816,.88]);
      for(let y of [111,161])m.box(nickel,high,[0,y,63.61],[11.382,2.458,.866]);
    }else{
      for(let y of [104,166])m.fasten(0,y,58,1.2);
      if(j%2===1)m.tube(copperPipe,metal,[0,44,59.9],[0,209,59.9],3.774,3.774,10);
    }
    for(let y of [49,87,181,215]){
      const z=(y>200?62.99:58.346);
      m.fasten(0,y,z,2.344,j%5===0?umber:nickel);
    }
    m.box(dark,metal,[0,218.591,63.31],[8.22,10.936,2.267],[0,0,-.53]);
    m.box(iron,metal,[0,232.449,62.721],[14.621,4.661,7.33]);
    m.box(plate,metal,[0,236.93,62.721],[10,3.83,5.62]);
    if(j%2===0)m.tube(plate,metal,[0,231.153,63.32],[0,252.029,63.32],1.161,1.159,8);
  });
  // The inner wall catches the colour of the lit pool below it.
  m.tube(0x3b831f,wet,[0,231,0],[0,235.163,0],50.38,50.38,54);
  for(let i=0;i<36;i++){
    const a=TAU*i/36;
    const rim=(b,y,r=63.443)=>[r*sin(b),y,r*cos(b)];
    for(let y of [244,252])m.tube(i%6===0?brass:iron,metal,rim(a,y),rim(a+TAU/36,y),1.111,1.111,6);
    if(i%2===0)m.tube(dark,metal,rim(a,233,52),rim(a,237,56),1.97,1.643,6);
  }
  for(let i=-5;i<6;i++){
    const x=9.5*i,d=Math.sqrt(53**2-x*x);
    m.box(iron,metal,[x,238,-d*.554],[2.98,3.151,d*.94]);
    if(i%3===0)m.box(0xa6ff43,lamp,[x,236.433,36.7],[2.63,1.23,6.9],[0,.33,0]);
  }
}

// The optical assembly sits out on a pivot in front of an enclosed
// switching room. Its iris is also a useful focal point at night.
function sensor(m){
  m.face(ink,rubber,0,0,0,17.61,11.81,40);
  m.face(plate,metal,0,0,4.52,16.31,8.74,40);
  for(let i=0;i<16;i++){
    const a=i*TAU/16;
    m.box(i%5?iron:umber,high,[13*cos(a),13*sin(a),9.37],[4.6,5,2.21],[0,0,a+.532],.29);
    m.fasten(13.7*cos(a),13.7*sin(a),10.64,.614,brass);
  }
  m.hoop(0x99220b,high,[0,0,11.689],10.8,.749);
  m.face(0x400d04,high,0,0,11.146,10.29,2.933,40);
  m.hoop(0xff4c13,signal,[0,0,12.98],9.27,.49);
  m.oval(0x610b07,high,[0,0,11.18],[8.64,8.64,4.21]);
  m.hoop(0xff3006,lamp,[0,0,14.966],5.49,.377);
  m.oval(0xff3505,[.22,.04,0,5.54],[0,0,15.1],[3.847,3.847,1.669]);
  m.oval(0xffebb3,signal,[-1.28,1.146,16.34],[1.15,1.237,.699]);
}
function exchange(m){
  const housing=0x334e43;
  m.box(ink,rubber,[0,49.32,67],[130,113,69],zero,4.927);
  for(let i=0;i<9;i++)m.box(i%2?iron:seam,metal,[0,10+5.77*i,100],[126,4.891,10.7],zero,.863);
  m.box(housing,worn,[0,82,88],[132,61.4,35],zero,4.351);
  m.box(ink,rubber,[0,85,101],[102,46,16],zero,4.92);
  m.box(0x624c38,worn,[0,85,107],[94,41.721,7.53],zero,2.89);
  m.box(iron,alloy,[0,84,111.4],[50,39,4.21],zero,3.2);
  for(let s of sides){
    const x=s*64;
    // Vertical stacks of magnetic relays and exposed copper buses.
    m.box(iron,metal,[x,72,91],[15.71,96,27],zero,.877);
    m.box(ink,rubber,[x,74.441,105.46],[13.611,84,4.71]);
    for(let i=0;i<14;i++){
      const y=36+6.027*i;
      m.box(i%5?plate:maroon,worn,[x,y,107.2],[11.873,4.26,3.11]);
      for(let h of sides)m.fasten(x+h*4.219,y,108.74,.691);
      m.box(i%2?0xff6418:brass,i%3===0?lamp:metal,[x,y,109],[3.418,1.79,1.47]);
    }
    const u=s*34;
    for(let i=0;i<7;i++){
      const y=69+5.14*i;
      m.box(i%4?seam:plate,metal,[u,y,111.79],[15.39,3.51,2.1]);
      m.face(i%3?amberColor:emerald,i%4?lamp:paint,u-s*4,y,113.49,1.067,1.81,8);
      m.curve(i%3?ink:maroon,rubber,[[u+s*2,y,113.8],[s*43,y-3.45,121.1],[x-s*4,61+5.52*i,111]],.881,11,6);
    }
    m.curve(copperPipe,copper,[[s*49,26,103],[s*54,27,112],[s*55,59.8,112],[x-s*5,65,105]],2.44,13,10);
    m.box(housing,worn,[s*57,119.861,72],[17.8,13.881,66.5],zero,1.92);
    m.box(maroon,worn,[x,129.14,93],[8.42,7.92,9.73]);
    m.oval(red,lamp,[x,133.8,93],[3.6,4.7,3.6]);
    for(let j=0;j<4;j++){
      const color=[ink,maroon,iron,brass][j];
      m.curve(color,metal,[[x-s*12,27,70+j*5],[s*89,31,69+j*8],[s*105,46+j*5,55+j*4],
        [s*107,73+j*4,41],[s*115,99+4*j,22],[s*111,111+7*j,12]],2.411,26,9);
    }
    const r=m.random;
    for(let j=0;j<10;j++)m.box(scaleColor(iron,.628+r()*.89),metal,[s*37,114.13,53+j*4.541],[29.63,4.5,2.75]);
    m.box(ink,metal,[s*24,86,117],[4.47,34,8.81],zero,.92);
    m.tube(brass,metal,[s*18,86,119],[s*24,86,119],4,4,13);
    valve(m,x-s*27,38,103,8.246);
  }
  m.box(iron,metal,[0,114,101],[92,7.97,34],[.192,0,0],1.142);
  for(let i=0;i<6;i++){
    m.box(plate,metal,[0,16+i*3.61,99],[36.67,2.7,21]);
    for(let s of sides)m.fasten(s*14.37,16+i*3.61,109.61,.719);
  }
  m.box(maroon,paint,[0,44,108],[43,6.11,2.3]);
  for(let i=-4;i<=4;i++)m.box(brass,paint,[4.43*i,44,109.24],[2.91,5.35,1.193],[0,0,.42]);
}
const amberColor=0xe67837,alloy=[.41,.573,.746,0];
function gantry(m){
  for(let s of sides){
    const x=116*s;
    for(let i of sides){
      for(let a of sides)m.box(plate,metal,[x+7*i,165,-78+7*a],[4.66,325,4.67]);
      for(let j=0;j<9;j++){
        const y=33+j*31.66;
        m.tube(j%3?umber:iron,worn,[x-7*i,y,-70],[x+7*i,y+31,-70],1.84,1.836,6);
        m.tube(iron,worn,[x+i*7,y,-85],[x+i*7,y+27,-70],1.412,1.414,6);
        if(j%3===0)m.box(brass,metal,[x,y,-77],[21,5.53,22]);
      }
    }
    m.box(ink,worn,[x,324,-72],[26.32,17.91,41.6],[.111,0,0]);
    m.box(plate,worn,[x,327,-44],[19.662,8,49.22]);
    m.tube(iron,metal,[x,283,-70],[x,326,-28],3.112,3.181,9);
    m.oval(0xff4214,lamp,[x,336,-78],[3,4.6,3]);
    for(let t of [-5,5]){
      m.curve(t>0?ink:brass,t>0?rubber:metal,[[x+t,297,-72],[s*92,267,-59],[s*34+t,296,-43],[t+18,316,-24]],1.241,23,7);
    }
  }
  for(let y of [308.7,332.626])m.box(iron,worn,[0,y,-28],[271.51,5.463,18.23]);
  for(let i=-6;i<=6;i++){
    const x=19.78*i;
    m.edge(i%4?plate:brass,worn,[x-10,i%2?330:310,-20.63],[x+10,i%2?310:330,-20.63],3.5,4.47);
    if(i%2)m.box(iron,metal,[x,321,-37],[2,24,4.53]);
    m.fasten(x,331.7,-17,1.294);
  }
}

function bath(k,s,time){
  const g=new T.CircleGeometry(.0497,70).rotateX(-PI/2);
  const mat=new T.ShaderMaterial({
    uniforms:{time,phase:{value:s*5.8}},
    vertexShader:`varying vec2 basin;
      void main(){
        basin=position.xz*20.12;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform float time,phase;
      varying vec2 basin;
      float hash(vec2 p){return fract(sin(dot(p,vec2(33.47,74.43)))*479.19);}
      void main(){
        vec2 p=basin;
        float t=phase+.81*time;
        float river=sin(7.*p.x+3.*p.y+t)+cos(9.*p.y+2.*sin(t*.45-2.*p.x));
        vec2 cell=p*5.37+vec2(t*.13,.23*sin(t*.51))+.08*river;
        float clock=hash(floor(cell));
        float age=fract(t*(.25+.24*clock)+3.14*clock);
        float r=length(fract(cell)-.5);
        float b=1.-smoothstep(.02,.088,abs(r-age*.542));
        float small=(1.-smoothstep(.08,.19,r))*(1.-age);
        float rays=sin(21.*length(p)+2.1*river-t*2.);
        vec3 glow=mix(vec3(.022,.213,.0017),vec3(.199,.72,.022),.5+.25*river);
        glow+=vec3(.28,.63,.074)*(.141*rays+.65*b*(1.-age)+small);
        glow+=vec3(.24,.31,.11)*smoothstep(.913,.99,length(p));
        gl_FragColor=vec4(glow,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const liquid=new T.Mesh(g,mat);
  liquid.position.set(s*.069,.23575,-.011);
  liquid.name='Vessel • return flow';liquid.userData.owned=true;k.extra.push(liquid);
}
export function stockade(k){
  const m=new StoneDraw(20776),clock={value:0};
  for(const s of sides){
    m.at([s*69,0,-11],zero,()=>vessel(m,s));
    m.curve(iron,metal,[[s*148,11,71],[s*147,87,75],[s*145,111,30],[s*137,146,-7],[s*123,146,-7]],6.717,34,12);
    m.curve(copperPipe,metal,[[s*152,8,47],[s*151,169,44],[s*141,218,38],[s*122,232,1],[s*111,246,-9],[s*99,246,-13],[s*95,235,-13]],3.411,27,10);
    for(let j=0;j<9;j++){
      const y=18+19.45*j;
      m.tube(umber,worn,[s*152,y,46],[s*152,y+2.6,46],5.7,5.7,10);
    }
    k.exhaust(s*69,242,-12,1.229);
    bath(k,s,clock);
  }
  exchange(m);gantry(m);
  k.extra.push(m.assemble('Fort Stockton • jacketed vessels'));
  const optic=new StoneDraw(512);sensor(optic);
  const head=optic.assemble('CALIX • optical relay');
  head.position.set(0,.086,.117);k.extra.push(head);
  const hoist=k.moving(0,312,-28,q=>{
    q.box(plate,0,4,0,38,23,26);q.box(dark,0,-6,0,28,12,22);
    for(let s of sides){
      q.col(ink,s*6,-21,0,1.413,29);q.box(iron,0,-35,0,21,5,17);
      q.bar(brass,[s*5,-34,0],[s*12,-46,0],3.831);
      q.bar(iron,[s*12,-45,0],[s*7,-54,0],2.43);
    }
    q.lamp(0,5,15,4,0xc22b0c);
  },(g,t)=>g.position.x=.071*sin(t*.19));
  hoist.name='Travelling lift';
  k.moves.push(t=>{
    clock.value=t;
    const scan=Math.tanh(4.7*sin(t*.434+.114*sin(2.71*t)));
    head.rotation.set(.067+.09*sin(.961*t),.213*scan+.017*cos(.47*t),0,'YXZ');
  });
}
