import * as T from '../../../vendor/three.module.min.js';
import files from '../../../vendor/survivor-heads.bin';
import {PI,sin,cos,abs,scaleColor,skin,metal,copper,leather,hair,cloth,rubber,paint,lens,glass} from './sculpt.mjs';
import {iron,coal,brass,boot,wax,oxide,ivory,steel,edge,amber} from './kit.mjs';
import {hat,goggles,respirator,combatHelmet} from './helmets.mjs';

import {instrument} from './instruments.mjs';
import {openCover} from './headgear.mjs';

let heads;
export function baseHead(index){
  if(!heads){
    const bytes=files.slice().buffer;
    const [count,length,n]=new Uint16Array(bytes,0,4);
    const faces=Array.from(new Uint16Array(bytes,8+6*n*count,length));
    heads=[];
    for(let i=0;i<n;i++){
      const positions=Float32Array.from(new Int16Array(bytes,8+i*6*count,count*3),p=>p*.001);
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));
      g.setIndex(faces);g.computeVertexNormals();
      heads.push(g);
    }
  }
  return heads[index];
}
const exp=Math.exp;
function face(k,s){
  const model=s.mutant?2:s.female?0:1,head=baseHead(model);
  const lips=new T.Color(s.mutant?0x6c5134:s.female?0x963e2d:0x8b422c);
  const skinTone=new T.Color(s.skinTone);
  const blush=new T.Color(s.mutant?0x715328:0xbb593b),shadow=new T.Color(0x271a15);
  const hairColor=s.id===3?0x988067:0x251915;
  const e=s.mutant?3.69:3.3;
  function paintFace(base,p,n){
    const {y,z}=p,x=abs(p.x),c=skinTone.clone();
    const lit=.75+.25*Math.min(1,Math.max(0,(z+3)/10));
    if(z>5){
      const lipY=model===0?-6.51:model===1?-7.11:-7.16;
      const mouth=exp(-((y-lipY)**2)/.94-((x/2.62)**4))*.91;
      const cheek=exp(-((y+2.87)**2)/5-((x-4.74)**2)/4)*.28;
      const eye=exp(-((y-.18)**2)/1.66-((x-e)**2)/3.36)*.57;
      const stubble=s.female||s.mutant?0:.35*Math.max(0,Math.min(1,(-y-5.25+.184*x)*.57));
      c.lerp(blush,cheek).lerp(shadow,eye+stubble).lerp(lips,mouth);
      if(n.y<-.21)c.multiplyScalar(1+.31*n.y);
      if(s.mutant){
        const scar=exp(-Math.pow((p.x+.24*y+4.29)/.17,2)-Math.pow((y+1.56)/4.1,2));
        c.lerp(new T.Color(0x9f6140),scar);
      }
      if(s.id===3){
        const lines=exp(-((y+.63+.18*(x-5))**2)/.022-((x-5.6)**2)/2.26);
        c.lerp(shadow,.31*lines);
      }
    }
    return c.multiplyScalar(lit*(.967+.033*sin(p.x*17+p.y*44+z*24)));
  }
  k.put(head,s.skinTone,skin,undefined,undefined,undefined,paintFace);
  if(!k.fine)return;
  const z=s.mutant?8.16:7.32;
  for(const j of [-1,1]){
    k.at([j*e,0,z],[0,j*.06,0],()=>{
      k.oval(0xc5b399,skin,[0,0,0],[1.52,1.45,1.62]);
      k.oval(0x261a12,glass,[.04,.03,1.591],[.72,.72,.145]);
      k.oval(s.mutant?0xa58426:0x573d22,glass,[.04,.03,1.65],[.603,.603,.14]);
      k.oval(0x0c100e,glass,[.035,.01,1.784],[.34,.34,.068]);
      k.oval(ivory,lens,[-.18,.27,1.815],[.096,.096,.033]);
    });
    if(!s.night&&s.id!==9){
      const lid=s.mutant?.61:0;
      k.curve(s.mutant?0x424021:0x3b1d14,hair,[[j*1.97,-.07,8.97+lid],[j*2.63,.38,9.07+lid],
        [j*3.6,.51,9.07+lid],[j*4.26,.41,9.03+lid],[j*4.85,.12,8.91+lid]],s.mutant?.128:.086,16,6);
      const brow=s.mutant?s.skinTone:hairColor;
      const depth=s.mutant?1.73:s.female?.28:.13;
      k.patch(brow,hair,14,3,(u,v)=>{
        const arch=sin(PI*u),x=1.23+4.41*u,thin=Math.pow(1-u,.56);
        return [j*x,1.12+arch*.62+.16*u+(v-.5)*(.51*thin+.15),9.98+depth+.27*arch-1.53*u*u];
      });
      if(s.mutant)k.oval(s.skinTone,skin,[j*3.79,1.69,10.24],[3.02,.95,1.17],[0,j*.165,.12*j]);
    }
    if(s.cowboy&&s.id===2){
      k.oval(hairColor,hair,[j*1.64,-5.9,11.35],[2.14,.91,.92],[.14,j*.37,-j*.41]);
      k.oval(hairColor,hair,[j*3.08,-6.93,10.17],[.98,1.54,.71],[.61,j*.37,j*.51]);
      for(let i=0;i<4;i++)k.curve(0x41261c,hair,[[j*.44,-5.16-.21*i,12.21],[j*2.2,-5.86-.27*i,11.79],[j*(2.85+i*.23),-7.59,10.23]],.16,9);
      k.at([j*3.65,0,10.35],[0,j*.159,0],()=>{
        k.oval(0x25201e,glass,[0,-.08,0],[3.11,2.32,.78]);
        k.hoop(brass,copper,[0,-.08,.01],3.13,.18,[0,0,0],.76);
      });
      k.curve(brass,copper,[[j*.51,.38,10.97],[0,.63,11.01],[-j*.51,.38,10.97]],.14);
      k.curve(brass,copper,[[j*6.36,.44,9.78],[j*7.63,.69,5.65],[j*8.53,.71,1.72]],.13);
    }
    if(s.id===8&&j===1){
      k.oval(boot,leather,[4.1,-.09,10.52],[3.59,3.02,1.23],[0,.27,0]);
      k.curve(wax,leather,[[-7.37,4.47,6.89],[-4.71,3.61,10.56],[.02,2.48,11.54],[4.87,.21,10.6],[9,-.69,6.65],[10.31,-.67,.1]],.61);
    }
  }
}
function cap(k,s){
  const light=s.id===3,base=light?0x8e795e:0x30201b;
  const short=s.id===2;
  k.form(base,hair,[[-2,9.08,8.1,-1.74],[4.47,9.37,10.42,-1.13],[7.45,8.84,10.46,-.65],[10.5,7.33,8.94,-.36],[12.57,3.8,5.77,-.64],[13.01,2,3.5,-.58]],
    1,(p,a,i)=>{p[1]+=Math.max(0,cos(a))**3*(i===0?9:i===1?3:0);if(i===0&&cos(a)<0)p[1]+=4*cos(a)},32);
  if(!k.fine)return;
  const strandColors=light?[0xb59c7e,0x85705e,0x6b5847]:[0x281a16,0x3f291d,0x4f3424];
  if(!s.cowboy){
    for(let i=0;i<18;i++){
      const a=2*PI*i/18;
      const p=(r,h,z=0)=>[r*sin(a),h,r*1.14*cos(a)+z-1];
      k.curve(strandColors[i%3],hair,[p(8.75,5+cos(a)*2),p(6.86,10+sin(a)*.69),
        p(3.4,12.22,-1.62),p(1.35,12.21,-5.2)],.92,14,6);
    }
    k.oval(base,hair,[.46,10.33,-8.46],[6.3,5.6,6.48]);
    for(let i=0;i<15;i++)k.hoop(strandColors[i%3],hair,[.46,10.33,-8.46],5.91,.79,[.18*i,i*.22,.72],.94);
  }
  for(const j of [-1,1]){
    for(let i=0;i<11;i++){
      const a=i*.19+.35;
      const path=[[j*(4+i*.35),6.31,6.69-i*.85],[j*(7.91+.63*sin(a)),3.8-i*.11,5.62-i*.92],
        [j*(8.21+.6*sin(i)),.34-i*.26,4.79-i*1.11],[j*(7.55+.73*sin(i)),(short?-3.64:-5.21)-i*.27,4.68-i*1.07]];
      k.curve(strandColors[i%3],hair,path,i%2?.31:.46,12,6);
    }
  }
  if(s.id===1){
    for(let i=0;i<7;i++){
      const a=i*.34;
      k.curve(strandColors[i%3],hair,[[-4+i*.77,8.83,7.37],[3+i*.43,6.6,8.14-i*.21],[6.5+sin(a),3.1,7.13-i*.31],[7.28+sin(a),-2+i*.3,6.67-i*.41]],.26,16);
    }
  }
  if(light){
    for(let n=0;n<10;n++)k.oval(strandColors[n%3],hair,[6.77+sin(n*2)*1.5,-5-n*1.38,-5.66+cos(n*2)*1.4],[2.27,2.59,2.23]);
  }
  if(s.id===1){
    k.tube(iron,metal,[-8,-.63,1],[-11,-.63,1],3.03);
    k.tube(brass,copper,[-11,-.63,1],[-11.83,-.63,1],2.44);
    k.curve(coal,rubber,[[-11.17,-.33,1.11],[-11.31,-3.66,6.1],[-9.2,-6.12,9.71],[-5,-6.9,12.13]],.25);
    k.oval(iron,rubber,[-4.82,-6.9,12.17],[1.45,.66,.71]);
  }
}
function hood(k,s){
  const shell=s.linen;
  k.form(shell,cloth,[[-17.2,14.61,13.6,-2.34],[-13.2,12.8,13.44,-2],[-4.1,12.44,12.85,-1.72],
    [3.19,12.87,12.44,-1.21],[8.67,11.84,11.65,-.32],[13.36,7.91,10.77],[15.33,4.36,7.6],[15.61,1.15,2.1]],.87,
    (p,a,i)=>{
      const fold=Math.max(0,cos(a))**2;
      p[1]+=fold*[20,19,12,7,3.2,.83,0,0][i];
      p[2]+=fold*[1.05,3.45,3.55,2.43,1.97,.31,0,0][i]+.46*sin(4*a+i*.27);
      p[0]+=.42*sin(6*a+i*.4);
    },44,false);
  for(const j of [-1,1]){
    k.curve(shell,cloth,[[0,10.77,14.14],[6.59*j,7.41,12.89],[10.51*j,2.67,9.67],[11.34*j,-7.15,8.03],[13.82*j,-15.41,6.21]],1.28,20);
  }
}
export function portrait(k,s){
  if(s.id===0||s.id===4){combatHelmet(k,s);return}
  if(s.cover){
    if(['pressure','welding','broadcast'].includes(s.cover)){instrument(k,s);return}
    if(k.fine)face(k,{...s,night:false,cowboy:false});
    else k.oval(s.skinTone,skin,[0,0,0],[9.8,11.54,10.45]);
    if(!s.mutant)cap(k,{...s,cowboy:true,id:s.id===1?7:s.id});
    if(s.cover==='receiver')instrument(k,s);
    else openCover(k,s);
    return;
  }
  if(!k.fine){
    k.oval(s.skinTone,skin,[0,0,0],[9.8,11.54,10.45]);
    k.box(coal,glass,[0,0,9.2],[13.66,2.82,2.23]);
  }else if(s.id!==9)face(k,s);
  if(s.cowboy||s.id===1)cap(k,s);
  if(s.cowboy)hat(k,s);
  if(s.hood)hood(k,s);
  if(s.night||s.id===9||s.id===1)goggles(k,s);
  if(s.id===9){
    k.oval(coal,rubber,[0,0,0],[9.32,11.44,10.27]);respirator(k);
  }
  if(s.id===5){
    k.form(s.scarf,cloth,[[-13,8.21,7.2,4.13],[-8.49,8.4,9.14,3.61],[-4.21,8.9,9.5,3.69],[-2.36,8.43,9.47,3.52]],.98,
      (p,a,i)=>{p[1]+=2.09*cos(a)+.35*sin(i+a*3.04)});
  }
}
