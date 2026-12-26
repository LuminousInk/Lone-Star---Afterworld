import {groom} from './groom.mjs'
import {sixgun} from '../companions/sixgun.mjs'
import {coil,terminal} from '../companions/ranger-coil.mjs'
import {shotgun} from '../gauntlets.mjs'
import {skull as carving,hub} from '../armory.mjs'
import {pauldron} from '../companions/ashes.mjs'
import {T,both,PI,TAU,sin,cos,abs,exp,metal,chrome,bronze,cloth,hide,leather,skin,hair,glass,lamp,paint,satin,black,jet,iron,steel,edge,brass,gold,ivory,coffee,red,oxblood,bone,color} from '../forge.mjs'
import {rig} from '../rig.mjs'
import {portrait,profiles} from './complexion.mjs'
import {fabric,dress,neck,dart,stitchLine} from '../tailoring.mjs'
import {trailBoots} from '../companions/boots.mjs'
import {utility} from '../companions/belts.mjs'
import {armPiece,sleeve} from '../companions/arms.mjs'
import {glove} from '../gauntlets.mjs'
export const names={sleeper:'Vault 69',rocket:'Rocket',jackpot:'The Gambler',reaver:'The Reaver',votive:'The Votive'}
const blue=0x213f77,yellow=0xe3ae3a,pink=0xdb397b,crimson=0x87232a,coal=0x28242a
const fade=(c,u,t)=>c.clone().multiplyScalar(.86+.09*sin(67*u+17*t)+.07*cos(23*t-35*u)+.055*sin(113*t+211*u))
const pts=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
function head(k,id){
 const R=id==='rocket',V=id==='votive',S=id==='sleeper',A=id==='reaver'
 const h=R?0xc8a676:A?0xbcb3a5:S?0x281b21:V?0x432a20:0x241921
 k.at([0,0,0],[0,0,0],()=>groom(k,id,h),V?[.932,.958,.944]:[1,1,1])
 if(R){
  for(let i=0;i<28;i++){
   const a=i*TAU/28
   k.sweep(color(h,.78+.42*k.rnd()),hair,pts(9,t=>[6.15*sin(PI*t)*sin(a+t),9+5.6*sin(PI*t)*cos(a+t),-6-10*t]),[.5,.87,.75,.32],.73)
  }
  k.oval(h,hair,[0,9,-11],[6,5.6,5])
  k.seam(coffee,hide,[[-8,2,-5],[-8.9,5,3],[0,8,9],[8.9,5,3],[8,2,-5]],1)
  for(const s of both)k.at([s*4.29,7.19,8.42],[-.54,.36*s,.16*s],()=>{
    k.stud(black,hide,[0,0,0],4.4,2.7);k.stud(0x384656,glass,[0,0,1.54],3.84,1.2)
    k.ring(steel,satin,[0,0,2.11],3.86,.39);k.ring(coffee,leather,[0,0,2.19],3.49,.24)
    for(let i=0;i<10;i++)k.stud(brass,metal,[4.19*sin(i*.628),4.19*cos(i*.628),1.38],.18)
  })
 }
 if(A){
  k.seam(black,hide,[[-8,-2,5],[-4,-.4,9.96],[-1,1.43,9.64],[2.8,2.36,9.36],[5.7,3.31,7.3],[8,3.8,4]],.58)
  k.oval(black,hide,[-3.51,-.2,9.25],[3.64,2.74,1.17])
  for(let j=0;j<14;j++)k.stud(iron,metal,[-3.51+3.2*cos(j*.449),-.2+2.18*sin(j*.449),9.96],.132)
  for(const y of [-12,-16])k.ring(steel,satin,[-5.8,y,7.89],1,.21,1,[PI/2,0,0])
 }
 if(V){
   const hood=(a,t)=>[(11.74+2.7*t+.52*cos(7*a+2*t))*sin(a)*(1-.945*exp(-t*16)),15.62-40*t+cos(a)*2.2,-2+(16+t*2)*cos(a)+.51*sin(9*a+t)]
   k.sheet(crimson,cloth,66,34,(u,t)=>hood(PI+(u*2-1)*(PI-.754*Math.min(1,t*3)),t),fade)
   for(const s of both){
     const line=pts(32,t=>hood(PI+s*(PI-.754*Math.min(1,t*3)),t))
     k.seam(oxblood,hide,line,.46,48)
     k.stitch(line.map(([x,y,z])=>[x,y,z+.43]),bone,.09,.73)
   }
   k.sheet(oxblood,cloth,40,19,(u,t)=>hood(PI+(u*2-1)*(PI-.754),1-t*.63).map((v,i)=>v*(i===1?1:.963)))
 }
}
function skull(k,p,w){
 k.at(p,[0,0,0],()=>{
  k.oval(steel,satin,[0,0,0],[w,w*1.08,w*.78])
  for(const s of both){
    k.oval(black,hide,[s*.39*w,-.08*w,.65*w],[.29*w,.273*w,w*.135],[0,0,s*.3])
    for(let i=0;i<3;i++)k.plate(edge,metal,[s*(.09+i*.16)*w,-w*.91,w*.53],w*.14,w*.51,w*.28,.11)
  }
  k.oval(black,metal,[0,-.46*w,.71*w],[.14*w,.19*w,.12*w])
 })
}
function chest(k,id,tone){
 const S=id==='sleeper',J=id==='jackpot',R=id==='rocket',A=id==='reaver',V=id==='votive'
 // Continuous collar-to-sternum surface. Two shallow ridges follow the neck tendons.
 k.sheet(tone,skin,136,93,(u,t)=>{
   const y=98+t*61,a=(u*2-1)*PI,r=.24*exp(-(((y-152)/5)**2))
   return dress(a,y,-.14+r*(.27+exp(-(((abs(a)-.39-.11*(y-150))/.22)**2))))
 },(c,u,t)=>c.clone().multiplyScalar(1-.21*Math.max(0,t-.78)*4),true)
 if(S||J){
   const edgeAt=y=>S?.115+.013*Math.max(0,y-111):.17+.63*exp(-(((y-134)/9)**2))
   for(const s of both){
     const limit=y=>s*edgeAt(y)
     k.sheet(blue,cloth,56,53,(u,t)=>{const y=98+t*51;return dress(s*(edgeAt(y)+u*(PI-edgeAt(y))),y,.42+.13*sin(y*1.87)*sin(u*PI))},fade)
     k.sheet(yellow,hide,9,55,(u,t)=>{const y=98+t*51;return dress(limit(y)+s*u*.235,y,.78)},fade)
     dart(k,coffee,leather,.84,limit,98,149,.21,true)
     dart(k,0xffdb76,hide,.84,y=>limit(y)+s*.231,98,149,.16)
     dart(k,0x152238,hide,.75,s*1.48,98,146,.23,true)
   }
   fabric(k,blue,cloth,98,116,.26)
   dart(k,iron,metal,.57,0,98,116,.31,true)
   if(S){
     fabric(k,blue,cloth,148.8,152.44,.55,.44,TAU-.44)
     stitchLine(k,yellow,hide,.73,.44,TAU-.44,152.44,.33,48)
     for(const s of both){
       k.seam(yellow,hide,[dress(s*.73,148,.92),dress(s*.583,149.92,.93),dress(s*.442,152.44,.76)],.58)
       dart(k,0x354f67,hide,.74,y=>s*(1.11-.14*sin(y*.15)),101,145,.24,true)
       dart(k,0x11293b,cloth,.68,s*1.66,101,143,.35,true)
       for(let j=0;j<4;j++)stitchLine(k,0x455e80,hide,.73,s*.42,s*1.32,a=>110+j*1.47-.84*cos(a*3),.094)
     }
     for(const side of both){
       const map=(x,y)=>dress(PI+(side*3.12+x)*.062,134+y,1.01)
       const sign=side<0?1:-1
       k.seam(yellow,hide,pts(32,t=>map(2.14*sin(TAU*t),-sign*2.62+2.26*cos(TAU*t))),.61,36)
       k.seam(yellow,hide,[map(-sign*2.14,-sign*2.62),map(-sign*2.14,sign*2),map(-sign,sign*4.56),map(sign*1.79,sign*4.32)],.61)
     }
   }
   if(J){
     for(const s of both)dart(k,coffee,hide,.85,s*1.43,102,145,.56,true)
     k.chain([[-7,147,4],[-8,143,8],[0,138,14],[8,143,8],[7,147,4]],.52,brass,1.2)
     for(let i=-2;i<=2;i++){
      const x=i*1.95,y=138+abs(i)*1.07,z=14.74-abs(i)*1.17
      k.tube(brass,bronze,[x,y,z],[x,y-3.63,z+1.7],.66)
      k.oval(gold,bronze,[x,y-3.64,z+1.71],[.53,.87,.53])
     }
     k.belt(coal,metal,150,7,7,4)
     for(let i=0;i<5;i++)k.plate(0x52ff89,lamp,[7,149+i*.63,1],.5,.36,3,.08)
   }
 }else if(R){
   for(const s of both){
     const cup=(u,t)=>dress(s*(.055+.47*t+u*(1.17-.99*t)),123+18*t-2*sin(PI*u)*(1-t),.52)
     k.sheet(0xffeff5,cloth,42,33,cup)
     for(let j=0;j<4;j++)for(let i=0;i<4-j;i++){
       const u=(i+.51)/(4-j),t=.117+j*.204
       k.sheet(pink,cloth,24,5,(a,b)=>{
         const f=TAU*a,p=cup(u+.059*(1+j*.26)*sin(f)**3*b,t+.004*b*(13*cos(f)-5*cos(2*f)-2*cos(3*f)-cos(4*f)))
         return [p[0]+s*.064,p[1],p[2]+.089]
       })
     }
     k.seam(pink,cloth,[cup(.55,.91),cup(.55,1),[s*7,146,6.7],[s*6,151,.4],[0,151,-6]],.28)
     k.seam(pink,cloth,pts(21,t=>cup(0,t)),.19)
     k.seam(0xeee5de,cloth,pts(21,t=>cup(t,0)),.39)
   }
   stitchLine(k,pink,cloth,.44,-PI,PI,123,.36,68)
   k.chain([[-6,151,1],[-6,146,6],[0,141,10],[6,146,6],[6,151,1]],.29,brass,.68)
   k.ring(gold,bronze,[0,140,11.32],1.15,.29)
   const strap=[[-14,147.4,5.31],[-11,144.5,9.17],[-9,142,11.24],[-5,137,16],[0,130,16],[6,121,14],[13,114,6],[14,113,0],[10,117,-7],[0,130,-12.4],[-10,141,-10],[-14,146,-6],[-14,149,0],[-14,147.4,5.31]]
   k.sweep(coffee,hide,strap,2.08,.21,64,12,0,[0,0,1])
   for(let s of both)k.stitch(strap.slice(0,7).map(([x,y,z])=>[x+s*1.22,y+s*1.07,z+.31]),bone,.077,.68)
   k.plate(0x37241d,hide,[-13.2,146.2,6.61],4.84,6.82,.93,.51,[-.82,0,.41])
   for(const side of both)k.stud(brass,bronze,[-13+side,146.3,7.46],.381)
   k.buckle([6,121,14.6],5,5,[.4,0,.62],brass)
 }else{
   const top=a=>131+5*abs(sin(a*2.5))
   fabric(k,A?0x564339:crimson,A?hide:cloth,A?102:123,top,.73,-PI,PI,null,fade)
   stitchLine(k,A?edge:oxblood,leather,.82,-PI,PI,top,.32,90)
   for(const s of both){
    dart(k,coffee,hide,1,s*.95,A?104:124,146,.83,true)
    if(A)for(let i=0;i<4;i++){
     const y=106+i*4
     k.stud(steel,metal,dress(s*.23,y,1.12),.53)
     k.seam(black,hide,[dress(s*.23,y,1.24),dress(0,y+2,1.53),dress(-s*.23,y+4,1.24)],.24)
    }
   }
   if(A){
    for(const s of both){
      dart(k,black,hide,.92,s*.73,103,130,.42,true)
      for(let j=0;j<10;j++){
        const a=s*(.08+j*.115)
        k.stud(steel,satin,dress(a,top(a)-1.1,1.07),.29)
      }
    }
   }
   if(A)for(let i=0;i<4;i++)k.belt(i%2?crimson:oxblood,cloth,145+i*1.76,11-i,10-i*.51,4.4,sin(i)*2,.7,.25)
   if(V){
     k.belt(oxblood,cloth,147,9,8.2,5,1)
     for(const s of both){
       k.sweep(crimson,cloth,[[0,141,11],[s*8,144,8],[s*15,147,4],[s*12,147,-7],[0,144,-10]],3.27,.49)
       k.chain([[0,141,11],[s*8,141,10],[s*14,143,8]],.64,brass,1.27)
     }
     carving(k,[0,141,12.6],[.15,0,0],.95,bone)
   }
 }
}
function parchment(k){
 const page=(u,t)=>[(u-.5)*(12+4*t)+1.7*sin(7*t),140-108*t+1.14*sin(17*u)*t**6,15.3+4.4*exp(-(((t-.09)/.072)**2))+6*t+1.17*sin(32*t)+.52*cos(10*u+8*t)]
 k.sheet(0xc8aa7d,cloth,26,131,page,fade)
 for(let i=0;i<49;i++)for(let j=0;j<3;j++){
   const t=.08+i*.0154,u=.09+j*.28
   k.seam(coffee,cloth,pts(6,a=>{const [x,y,z]=page(u+.21*a,t);return [x,y+.21*sin(46*a+i*9+j)+.13*cos(i*j+a*39),z+.13]}),.091,13)
 }
 k.seam(coffee,cloth,pts(36,a=>page(.51+.212*sin(a*TAU),.88+.034*cos(a*TAU)).map((x,i)=>i===2?x+.18:x)),.43,40)
}
function blade(k){
 k.tube(coffee,hide,[-25,0,0],[17,0,0],1.63)
 for(let i=-22;i<14;i+=2)k.tube(iron,metal,[i,0,0],[i+.44,0,0],1.77)
 k.plate(steel,metal,[14,0,0],2.4,22,7,.77)
 k.plate(iron,metal,[55,0,0],82,12,4,1.4)
 for(const s of both){
   k.plate(coal,metal,[55,0,s*2],77,7,.8,.32)
   k.plate(0x533830,metal,[32,0,s*2.32],29,5,.41,.13)
   for(let i=0;i<11;i++)k.plate(iron,metal,[20+2*i,0,s*2.55],.78,4.24,.36,.08,[0,0,-.39])
   hub(k,[89,0,s*2.4],3.57,[0,s<0?PI:0,0],iron,brass)
   for(let x=17;x<96;x+=3)k.plate(steel,metal,[x,s*6.61,0],2.5,2.3,2.9,.17,[0,0,.44*s])
   for(let x=19;x<95;x+=7)k.stud(brass,metal,[x,s*4.3,2.1],.51)
 }
 k.chain([[-11,0,0],[-12,-14,0],[-10,-24,.2]],1,iron,2)
 k.plate(brass,bronze,[-10,-26,0],4,6,1,.47)
 carving(k,[-10,-26,1],[0,0,.1],.41,bone)
}
export function guest(id,mat){
 const r=rig(mat,true,{look:id,name:names[id]}),tone=profiles[id].tone
 const V=id==='votive',A=id==='reaver',R=id==='rocket',S=id==='sleeper',J=id==='jackpot'
 const poses={
   sleeper:[[11,8,.14],[14,-8,.25],2,.054,.08],
   rocket:[[17,-8,.35],[12,12,.21],-3,.073,-.23],
   jackpot:[[16,8,.19],[12,-13,.32],2,.04,.16],
   reaver:[[12,10,.17],[14,-11,.26],1,.027,-.14],
   votive:[[16,-9,.36],[16,10,.13],-2,.018,-.22]}
 r.stance(...poses[id])
 trailBoots({sculpt:(key,fn,label)=>{
   if(V&&key.startsWith('Thigh'))return
   r.sculpt(key,k=>{
     fn(k)
     if((S||R)&&key.startsWith('Shin')){
       for(let j=0;j<k.c.length;j+=3){
         const v=k.c[j]
         if(v>k.c[j+1]*1.94){
           k.c[j]=v*(S?.14:.27);k.c[j+1]=v*(S?.18:.18);k.c[j+2]=v*(S?.25:.12)
         }
       }
     }
   },label)
 }},A?'witch':V?'duelist':'ranger')
 if(V||A)for(const s of both){
   const side=s<0?'R':'L'
   if(V)r.sculpt('Thigh.'+side,k=>k.at([9.65*s,0,0],[0,0,0],()=>{
     k.form(tone,skin,[[44,5.7,6,2.7],[50,6.3,7.3,2.61],[56,6.9,8,2.34],[65,8.25,9.7,1.46],[73,9.33,10.87,.48],[81,9.78,11.67,-.12],[86,9.6,11.77,-.51],[92,7.4,9,-1]],1,(p,a,i)=>p[0]+=s*(1.19-i*.26),46)
     k.belt(coffee,hide,81,10.36,12.13,3,s*2.6)
     k.buckle([0,81,12.16],4.2,4.1)
     k.ring(0x562b25,hide,[0,68,12.18],1.54,.26,1.27)
     for(const t of both)k.seam(0x562b25,hide,[[0,68,12.17],[t*.85,70,12.17],[t*1.85,69.2,11.95],[t*2.38,68,11.96],[t*.71,66,12.1]],.16)
     k.seam(0x562b25,hide,[[0,65,11.92],[0,68,12.23],[0,71,11.96]],.23)
   }))
   r.sculpt('Shin.'+side,k=>{
      const x=s*11.4
      k.oval(iron,metal,[x,48,9],[7.1,8,3])
      if(V)carving(k,[x,48,12.2],[.082,0,0],1.42,bone)
      else k.seam(steel,satin,[[x-6,50,11],[x,44,13],[x+6,50,11]],.53)
      k.form(iron,satin,[[13,3.21,1.1,6,x],[16,4.69,2.11,6.2,x],[31,6.3,3.5,6.44,x],[41,6.77,3.51,7.2,x],[45,5.92,2.4,7.9,x]],.77)
      for(let j of both){
        k.seam(steel,satin,[[x+j*4.2,44,10],[x+j*4.8,40,9.8],[x+j*3,24,8.16],[x,15,8.32]],.36)
        for(let i=0;i<5;i++)k.stud(brass,metal,[x+j*(2.9+.36*i),21+i*5,8.57+.36*i],.41)
      }
   })
 }
 portrait(r,id,k=>head(k,id))
 r.sculpt('Spine',k=>chest(k,id,tone),'Tailoring')
 r.sculpt('Pelvis',k=>{
   if(!S)utility(k,A||V?'duelist':'ranger')
   else {
     k.belt(yellow,hide,100,17.63,13.49,4.38)
     k.buckle([0,100,13.92],5.88,4.38,[0,0,0],brass)
     for(const s of both)for(let i=0;i<3;i++)k.stud(iron,metal,[s*(5+i*1.73),100,13.1-.54*i],.29)
   }
   if(R){
    for(let j=0;j<4;j++)k.belt(j===1?yellow:blue,cloth,92+j*2,20.11-j*.37,15.18-j*.23,3.4,sin(j)*2,.48,-.33)
    for(const s of both)k.sweep(blue,cloth,[[s*15,100,-6],[s*16,95,6],[s*6,94,14],[s*5,80,15],[s*8,69,12]],[5,4.5,4,4,5],.64)
    k.oval(blue,cloth,[0,94,15],[6,4.6,4])
    for(let i=-2;i<=2;i++)k.seam(i%2?0x213559:0x345892,cloth,[[-5,91+i*.72,17],[-2,93+i*1.4,19],[4,97+i*.84,16]],.43)
   }
   if(A){
    for(let j=0;j<3;j++)k.belt(j===1?0x543326:coffee,leather,104+j*3.48,15.51-j*.86,10.81-j*.36,3.71,sin(j)*1.6,.52,.38,steel)
    for(const s of both)k.buckle([s*4,107+s*2,11.27],4.64,3.73,[.03,.18*s,.14*s])
   }
   if(A)for(let i=0;i<3;i++)k.chain([[-14,97-i,11],[0,84-i*2,16],[14,96,11]],.72,steel,1.63)
 })
 if(V)r.panel('Scripture','Spine',[0,140,15],parchment,.37)
 if(V||A)r.panel('Mantle','Pelvis',[0,97,-13],k=>k.sheet(V?crimson:0x483531,cloth,52,45,(u,t)=>[(u-.5)*(40+24*t),97-(V?83:30)*t+3*sin(u*23)*t,-13-20*t+3*sin(25*u+t)]))
 for(const s of both){
  const lift=V&&s<0,arm=[s*18,141,0],el=lift?[-36,124,6]:R&&s>0?[35.1,118,-1]:[s*(S?24.6:26.77),115,s<0?1.3:-2],
   w=lift?[-33,146,14]:R&&s>0?[21,99,11]:s<0?J?[-33.72,90.13,12.91]:R?[-34,92,13]:[-31.1,91,12]:[s*28,90,7]
  const limb=(k,a,b,lower)=>{
    if(S||J&&s>0)return k.at(a,[0,0,0],()=>k.at(a.map(x=>-x),[0,0,0],()=>sleeve(k,s,a,b,{coat:blue,lining:S?blue:coffee,trim:yellow},lower,!S)),[.92,1,.95])
    armPiece(k,a,b,l=>{
      const m=lower&&(A||V||J)
      const sections=lower?[[0,2.57,2.95],[.12,2.74,2.91],[.31,3.19,3.28],[.52,3.82,3.84],[.70,4.06,4.23],[.82,3.8,4.07],[.94,3.44,3.69],[1.06,3.27,3.18],[1.11,1.53,1.8]]:[[-.108,.84,1.45],[-.08,2.61,2.81],[0,3.46,3.74],[.12,3.52,3.85],[.32,3.88,4.49],[.56,4.41,5.02],[.71,4.56,5.16],[.84,4.94,5.63],[.98,5.06,5.61],[1.08,4.51,5.01],[1.15,3.48,4.65],[1.19,2.34,3.21],[1.215,.98,1.55]]
      k.form(m?iron:tone,m?satin:skin,sections.map(([u,x,z])=>[l*u,x+(m?.69:0),z+(m?.64:0),.34*sin(u*PI*2),s*(lower?.36:-.39)*sin(u*PI)]),1,(p,a,i)=>{p[2]+=.16*sin(a*3+i*.4)},40)
      if(R&&lower&&s>0)k.belt(coffee,leather,l-1.77,4.22,4.77,4.1,-.41)
      if(m){
        for(let j of [1,4,7])k.plate(steel,metal,[s*2.71,6.5+j,4.3],2.1,2.13,.62,.2,[.05,.4*s,.6])
        k.seam(brass,bronze,[[s*3,1,1],[s*5,15,1],[s*4,l,1]],.38)
      }
      if(!lower&&A){
        for(let j=0;j<4;j++)k.belt(j===0?black:iron,metal,14+j*2.51,5.1,5.48,2.3,s*.73)
      }
      if(m||R&&lower&&s<0)for(let i=0;i<5;i++)k.belt(m?i%2?coal:steel:bone,m?metal:cloth,4+2.96*i,4.32+i*.27,4.52+i*.25,m?2.16:3.34,i%2?1:-.67)
    })
  }
  r.arm(s,arm,el,w,k=>{
    limb(k,arm,el,false)
    if(S||J&&s>0)k.at(arm,[0,0,-.37*s],()=>{
     k.form(0x203660,cloth,[[-3,7,7.14],[-1.1,7.13,7.41],[2.1,6.72,7.14],[4.81,5.45,5.74],[6.4,3.24,3.75],[6.88,1.51,1.78]],.87,null,38)
     k.belt(0x354768,hide,-2.23,7.15,7.54,1.97,0,.27,0,brass)
     k.belt(0x263957,hide,-.17,7.04,7.51,.96)
     k.plate(0x172640,cloth,[s*6.8,1.17,1],.7,4.41,6,.24,[0,0,.28*s])
     for(let j=0;j<3;j++)k.plate(yellow,hide,[s*(7.29-.28*j),j+.36,1],.39,.53,4.6,.112,[0,0,.28*s])
    })
    if(A||V)k.at(arm,[0,0,0],()=>pauldron(k,s,[s*1.6,0,0]),A?[.79,.72,.81]:[.91,.84,.96])
    if(J&&s<0)k.at(arm,[0,0,s*.25],()=>{
      k.oval(iron,metal,[s*3,0,0],[9.21,8.6,10.3])
      hub(k,[s*3,0,10.12],4.12,[0,0,0],steel,brass)
      for(let i=0;i<3;i++)k.belt(i===1&&V?crimson:steel,satin,-i*2.6,9.84-i*.42,10.46-i*.6,1.99,0,.31,0)
      if(V)skull(k,[s*3,0,10.1],4)
      k.ring(V?brass:steel,metal,[s*3,0,8.65],5.5,.63)
      for(let i=0;i<12;i++)k.stud(brass,bronze,[s*3+5.54*cos(i*PI/6),5.54*sin(i*PI/6),8.91],.39)
      if(A)for(let i=0;i<4;i++)k.spike([s*(3+2*i),6-i,2],[s*(4+3*i),11-i,3],1,steel)
    })
  },k=>{
    limb(k,el,w,true)
    if((J||R)&&s>0)armPiece(k,el,w,()=>{
      const start=k.m.length
      terminal(k)
      if(R)for(let j=start;j<k.m.length;j+=4)if(k.m[j+3]>.33){
        const a=3*j/4;k.c[a]=.85;k.c[a+1]=.009;k.c[a+2]=.34
      }
      for(let j of [2,17])k.belt(coffee,hide,j,5.3,5.7,2.76,.34,.32,.17,steel)

      k.tube(iron,metal,[0,2,0],[0,16,0],6.41)
    })
  },k=>k.at(w,lift?[0,0,PI]:R&&s<0?[-.41,.95,-.085]:S&&s<0?[-.21,-.56,-.26]:[0,0,0],()=>{
    glove(k,[0,0,0],s,{c:J?blue:R?0x493123:coffee,grip:s<0||A,bionic:V,armor:V?steel:R?0x57392a:jet})
    if(s<0){
      if(S)sixgun(k,[1.76,-8.64,.22],true,false)
      if(R)k.at([1.81,-8.13,.17],[0,PI,0],()=>coil(k))
      if(J)shotgun(k,[2.14,-8.63,1.76])
    }
    if(lift)k.at([0,-6,1],[0,0,-PI],()=>k.at([0,0,0],[0,.66,.13],()=>blade(k)))
    if(A&&s<0)k.at([0,-7,1],[.25,.32,-.29],()=>{
      k.tube(coffee,hide,[0,-44,0],[0,7,0],1.54)
      for(let i=0;i<8;i++)k.tube(iron,metal,[0,-39+4*i,0],[0,-38+4*i,0],1.82)
      k.seam(steel,chrome,[[0,-35,0],[-6,-38,0],[-13,-46,0],[-11,-59,1]],.54)
      hub(k,[-2,-41,2],2.8,[0,0,0],iron,steel)
      k.sweep(iron,satin,[[0,-37,0],[-5,-40,0],[-10,-47,0],[-11,-59,1]],[3,5,5,.1],.42)
      k.spike([1,-42,0],[10,-45,1],3,steel)
    })
    if(A&&s>0){
      for(const t of both)k.seam(black,hair,[[0,-7,0],[t*3,-14,1],[t*5,-25,3]],1.54)
      carving(k,[0,-29,3],[.07,.25,-.27],1.51,bone)
    }
  }))
 }
 r.effects.push((t,w)=>{
   const a=r.bones.get('Head').o.rotation
   a.y+=(R?-.22:J?-.14:A?.028:V?-.1:0)*(1-w)
   a.x+=(R?-.052:J?.094:V?.077:.021)*(1-w)
   a.z+=(R?.105:J?-.055:A?-.04:0)*(1-w)
   if(V){
     const shoulder=r.bones.get('Arm.R').o
     shoulder.rotation.x*=.19
     r.bones.get('Forearm.R').o.rotation.x*=.12
   }
 })
 if(S)r.effects.push((t,w)=>{const a=r.bones.get('Head').o.rotation;a.z=.13*(1-w);a.x=.084*(1-w)})
 fitBody(r,id)
 r.pose();return r.model
}

// Fit garments, seams and exposed skin together in the bind pose.
function fitBody(r,id){
 const [waist,pelvis,shoulder,projection,drop,neck]={
  sleeper:[.98,1.076,.925,1.21,1.2,.9],
  rocket:[.932,1.042,.918,1.06,.79,.894],
  jackpot:[.96,1.11,.96,1.16,.93,.94],
  reaver:[.958,1.043,.94,.93,.41,.939],
  votive:[1.03,1.103,1.023,1.012,.68,.991]
 }[id]
 const bell=(v,w)=>Math.exp(-v*v/(w*w)),ramp=T.MathUtils.smoothstep
 r.model.traverse(m=>{
   if(!m.geometry)return
   const name=m.parent.name,geo=m.geometry,attr=geo.attributes.position
   const [ox,oy,oz]=m.parent.userData.pivot
   if(name==='Head'&&geo.attributes.uv){
     for(let i=0;i<attr.count;i++){
       let y=attr.getY(i),v=1-ramp(y,-4,1)
       if(v>0)attr.setXYZ(i,attr.getX(i)*(1-.52*v),y+.87*v,attr.getZ(i)*(1-.48*v))
     }
   }
   if(name==='Head'||name==='Blink'||name.startsWith('Hand')||name.startsWith('Foot'))return
   for(let i=0;i<attr.count;i++){
     let x=attr.getX(i)+ox,y=attr.getY(i)+oy,z=attr.getZ(i)+oz
     const a=Math.abs(x),ca=ramp(z,1,10),h=bell(y-130,8.6),center=1-ramp(a,13.7,20)
     const breast=h*ca*center
     const waistband=bell(y-112,8.91)
     const leg=bell(y-85,17)
     if(name==='Spine'||name==='Pelvis'||name==='Scripture'||name.startsWith('Thigh')){
       x*=1+(waist-1)*waistband+(pelvis-1)*leg+(shoulder-1)*bell(y-142,9)+(neck-1)*bell(y-155,6)
       const ridge=bell(y-144+.2*a,.82)*bell(a-8,6)
       z+=ca*(ridge*.47-.58*bell(x,2)*bell(y-145,3)+.68*bell(y-109,6)-.4*bell(y-108,.86)*bell(x,.54))
       z+=breast*((projection-1)*11+1.03*bell(a-7.2,5.6)-.73*bell(a,1.7))
       y-=drop*breast
       z*=1+.44*(pelvis-1)*leg+(neck-1)*bell(y-155,6)
       if(name==='Spine'&&z>0&&y<120&&y>103&&(id==='votive'||id==='rocket')){
         z+=.19*sin(y*1.17+.1*x)*bell(x,4.3)*ca-.33*bell(x,.79)
       }
       if(name==='Spine'&&y>124&&y<141&&a>1&&a<13&&z>15){
         z+=.08*sin(y*1.5+a*.74)*bell(y-130,4)
       }
     }else if(name.startsWith('Arm')){
       x*=1+(shoulder-1)*bell(y-142,10)
     }
     attr.setXYZ(i,x-ox,y-oy,z-oz)
   }
   geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox()
 })
}
