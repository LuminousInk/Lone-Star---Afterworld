// A three-lens relay hangs in a fork carried by the pressure pack.
// The two cylinders, mast and aerial share a frame in the torso rig.
import {T,PI,TAU,sin,cos,abs,both,pointAt,iron,steel,brass,bronzite,edge,jet,black,chrome,metal,satin,paint,
  bronze,lens,lamp} from './forge.mjs';
import {hub,cylinderPack} from './armory.mjs';

const cast=0x493226,bronzed=0x805135,seal=0x352322;
const axle=192.34,centre=[0,axle,-26.8],radius=10.68;
const glow=[.22,.21,.19,1.67];
function lantern(k,p,r,angle){
  k.at(p,angle,()=>{
    k.tube(bronzite,bronze,[0,0,-1.53],[0,0,.18],1.31,1.09,32);
    k.ring(black,metal,[0,0,.121],1.03,.15);
    k.ring(edge,bronze,[0,0,.196],.936,.11);
    k.oval(0xff8e13,lens,[0,0,.17],[.914,.914,.53]);
    k.oval(0xffc642,glow,[.025,.02,.322],[.856,.833,.51]);
    k.oval(0xffffab,lamp,[-.08,.06,.551],[.55,.61,.364]);
    k.stud(0xfff8dd,lamp,[-.33,.34,.86],.196);
    for(let i=0;i<6;i++)k.stud(black,chrome,[1.09*cos(i*PI/3),1.09*sin(i*PI/3),.26],.089);
  },[r,r,r]);
}
function spire(k){
  // Fine wire tracery, with a separate spearhead at the end of every rib.
  k.at([0,0,-5.32],[0,0,-.027],()=>{
    const at=(i,r,z=0)=>[r*sin(i*.29),r*cos(i*.29),z];
    const span=(start,stop,r)=>Array.from({length:51},(_,i)=>at(start+i*(stop-start)/50,r,.36));
    k.seam(jet,metal,span(-7,7,19.83),.59,56);
    k.seam(cast,satin,span(-6.68,6.68,24.09),.398,64);
    for(let i=-7;i<=7;i++){
      const length=abs(i)>5?23.8+(7-abs(i))*3.1:i%2?29.6:33.71;
      const stick=[at(i,8.61,1.19),at(i,14.41,.01),at(i,20.06,.36),at(i,length-3,.13)];
      k.sweep(jet,satin,stick,[.79,.63,.58,.34],1,23,9);
      k.tube(i%2?iron:cast,metal,stick.at(-1),at(i,length+1.62,.47),.584,.03,9);
      for(const r of [10.37,19.76,23.91]){
        k.oval(cast,metal,at(i,r,.36),[.93,1.21,.77],[0,0,-i*.29]);
        k.stud(brass,bronze,at(i,r,1.07),.38);
      }
      if(i>=7)continue;
      k.seam(jet,metal,[at(i,16.34,.27),at(i+.19,19.07,.42),at(i+.54,20.13,.44),at(i+.86,19.07,.31),at(i+1,16.36,.34)],.29);
      for(const s of both){
        const m=i+(s>0?0:1);
        k.sweep(cast,metal,[at(m,10,.38),at(m+s*.22,11.97,.31),at(m+s*.45,13.74,.31),
          at(m+s*.35,15.57,.39),at(m+s*.16,15.52,.46),at(m+s*.183,14.48,.38),at(m+s*.27,14.56,.42)],
          [.32,.39,.38,.32,.31,.23,.057],1,18,6);
      }
      if(i%2===0)k.spike(at(i+.51,20.11,.32),at(i+.51,23.77,.45),.51,bronzite);
    }
  });
}

function globe(k){
  // Full sphere, with a shallow seam where each spun copper shell meets
  // the service band. Place the three lens housings on radial normals.
  const shell=new T.SphereGeometry(1,k.fine?52:24,k.fine?32:17);
  k.put(shell,bronzed,bronze,[0,0,0],[0,0,0],[radius,radius,radius],(c,p)=>{
    const stain=.84+.11*sin(p.y*7+p.x*3)+.049*sin(27*p.x+9*p.z)+.044*cos(p.y*19-p.x*15);
    return c.clone().multiplyScalar(stain);
  });
  for(const z of [-1.17,.64]){
    const r=Math.sqrt(radius**2-z*z);
    k.ring(cast,satin,[0,0,z],r,.22,1,[0,0,0],48);
    k.ring(brass,bronze,[0,0,z-.11],r,.093,1,[0,0,0],48);
  }
  for(let i=0;i<24;i++){
    const a=i*TAU/24;
    k.stud(brass,bronze,[(radius+.02)*sin(a),(radius+.02)*cos(a),-.21],.28,.17,[a-PI*.5,PI*.5,0]);
  }
  for(const [x,y,r] of [[-4.8,4.9,2.24],[4.66,1.9,2.62],[-1.92,-4.08,2.14]]){
    const normal=new T.Vector3(x,y,Math.sqrt(radius*radius-x*x-y*y)).normalize();
    const turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),normal);
    lantern(k,normal.multiplyScalar(radius+.19).toArray(),r,turn);
  }
  // Segmented meridians and rear inspection grille.
  for(const s of both){
    const arc=Array.from({length:27},(_,i)=>{
      const a=1.23-i*.092,z=cos(a)*radius;
      return [s*z*sin(.979),radius*sin(a),z*cos(.979)];
    });
    k.seam(cast,satin,arc,.112,34);
    k.seam(brass,bronze,arc.map(p=>pointAt(p,s*.068,.04,.03)),.064,36);
    k.tube(iron,satin,[s*9.51,0,0],[s*12.4,0,0],3.88,3.36,26);
    hub(k,[s*12.18,0,0],3.17,[0,s*PI*.5,0],cast,brass);
  }
  k.at([0,0,-9.16],[0,PI,0],()=>{
    k.tube(iron,metal,[0,0,-2],[0,0,1.65],6.42,5.89,36);
    k.ring(brass,bronze,[0,0,1.6],5.56,.29,1,[0,0,0],34);
    k.tube(black,metal,[0,0,1.53],[0,0,1.72],4.64,4.64,32);
    for(let i=-4;i<=4;i++){
      const y=i*.976;
      k.plate(i===-2?brass:cast,satin,[0,y,1.76],2*Math.sqrt(20.26-y*y),.54,.61,.16,[-.29,0,0]);
    }
    for(let i=0;i<8;i++)k.stud(steel,metal,[5.04*sin(i*PI/4),5.04*cos(i*PI/4),1.69],.27);
  });
}

function uprights(k){
  // Each spring tube seats in the tank plate. The cradle runs past the
  // lower edge of the aerial to the hubs on either side of the sphere.
  k.plate(iron,metal,[0,148,-24.49],23.57,5.66,5.28,.83);
  for(const s of both){
    const foot=[s*7.08,146.71,-24.92],yoke=[s*7.82,axle-14.68,-26.8];
    cylinderPack(k,foot,yoke,2.04,cast);
    // Lock the fork to the two piston heads with transverse bearing pins.
    k.tube(iron,satin,pointAt(yoke,0,0,-2.34),pointAt(yoke,0,0,2.34),2.17,2.17,18);
    for(const z of both){
      k.ring(brass,bronze,pointAt(yoke,0,0,2.37*z),1.69,.17);
      k.tube(bronzite,metal,pointAt(yoke,0,0,2.24*z),pointAt(yoke,0,0,2.94*z),1.32,1.12,6);
      k.plate(black,metal,pointAt(yoke,0,0,2.97*z),1.51,.23,.17,.032,[0,0,s*.71]);
    }
    k.tube(jet,metal,[s*7.51,149.32,-26.47],[s*8.14,axle-16.39,-28.52],.71);
    const arc=[yoke,[s*10.88,axle-11.16,-26.8],[s*12.21,axle-5.67,-26.8],[s*12.16,axle,-26.8]];
    k.sweep(cast,satin,arc,[1.66,1.98,1.76,2.08],.69,21,14,0,[0,0,1]);
    k.seam(brass,bronze,arc.map(p=>pointAt(p,.8*s,0,.94)),.21,18);
    for(const i of [0,1,2])k.stud(steel,chrome,pointAt(arc[i],0,0,1.29),.44);
    const left=[s*11.36,149.3,-25.26],right=[s*13.77,axle-5.89,-26.89];
    k.cable([left,[s*15.41,154.65,-27.72],[s*17.39,165.36,-28.97],
      [s*16.15,axle-12.56,-27.31],right,[s*12.44,axle-2.09,-26.8]],1.02,black,seal,1.09);
    k.sweep(0x902116,paint,[[s*15.14,151.41,-24.61],[s*18.19,159,-28.12],
      [s*19.67,168.04,-26.1],[s*17.1,axle-10.97,-25.43],[s*12.14,axle-.57,-25.81]],.78,1,28,10);
    k.edge(steel,metal,[s*6.77,151.11,-25.12],[-s*7.64,166.74,-25.71],1.33,1.17,.32);
    hub(k,[s*7.31,153.19,-27.44],1.38,[0,PI,0],cast,steel);
    const grip=[s*17.13,146.28,-21.33];
    k.edge(jet,satin,[s*9.23,147.21,-23.43],grip,3.64,3.57,.71);
    k.stud(iron,metal,grip,2.41,1.56);
  }
  k.plate(iron,satin,[0,170.26,-26.58],17.57,4.36,4.84,.69);
  k.plate(bronzite,bronze,[0,170.32,-29.04],10.78,2.89,.92,.48);
  for(const s of both){
    hub(k,[s*7.31,170.26,-28.97],1.76,[0,PI,0],cast,brass);
    k.stud(steel,metal,[s*4.32,170.32,-29.51],.49,.28);
  }
}
export function signalArray(k){
  uprights(k);
  k.at(centre,[0,0,0],()=>{globe(k);spire(k)});
}
