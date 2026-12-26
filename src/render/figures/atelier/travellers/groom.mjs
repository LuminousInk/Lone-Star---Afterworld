import {T,both,PI,TAU,sin,cos,hair,color} from '../forge.mjs'
// Each guide drives a shaded core, finer ribbons and separate tapered flyaways.
export function groom(k,id,h){
 const R=id==='rocket',A=id==='reaver',V=id==='votive',S=id==='sleeper'
 const root=color(h,.37),rand=()=>k.rnd(),shade=()=>color(h,.49+.65*rand())
 const strand=(line,w,count)=>{
   const twist=rand()*.5
   k.sweep(shade(),hair,line,[.61*w,w,w,.68*w,.025],.56,20,12,twist,[0,0,1],
     (c,u,v)=>c.clone().multiplyScalar((.72+.25*sin(31*u)+.07*sin(88*u))*(.5+.52*sin(2.8*v))))
   for(let j=0;j<count;j++){
     const a=TAU*j/count,fluff=j===0?1.36:.8+rand()*.24,offset=rand()*1.18
     const path=line.map(([x,y,z],i)=>{
      const t=i/(line.length-1),b=a+twist*t,sw=w*fluff*(.85+.21*sin(4*t))
      return [x+sw*cos(b)+.23*sin(7*t+a),y+sw*.66*sin(b)*(1-t)-t**4*offset,z+sw*.65*sin(b)+.34*cos(t*5+a)]
     })
     const radius=.036+.064*rand()
     k.sweep(color(h,.43+rand()*1.18),hair,path,[radius*.55,radius,radius*.87,.007],.59,14,4,.4)
   }
 }
 k.oval(root,hair,[0,3.2,-2.65],[8.64,9.25,10.28])
 for(let j=0;j<34;j++){
   const a=.96+j/33*(TAU-1.92),s=sin(a),c=cos(a),d=(R?3:A?4:V?21:S?9:13)+rand()*4
   const o=rand()-.5
   const wave=(V?.12:R?.55:.98)*sin(j)
   const path=[[s,11.6,-2+c],[s*6.9,10+o,-1.46+c*8.2],[s*(8.21+o),6,-1+c*10.75],[s*8.72,1,-1+c*10.73],
   [s*(8.61+wave),-d*.48,c*10.72-1],[s*(8.2+wave),-d*.86,c*10.37],[s*(7.25+wave),-d,c*10.21+.8]]
   if(R){path.splice(3,4,[s*8.9,1,c*11-2.6],[s*8.36,-1.7,-7+c*6.5],[s*6,3,-13],[s*2,8,-12])}
   strand(path,1.54,6)
 }
 for(const s of both)for(let i=0;i<10;i++){
   const t=i/10,p=S||A?4:R?-.47:-2.18,b=s*(7.89+t*1.35),z=7.6-t*3
   const path=[[p,10,-5],[p+s*1.6,12.17+rand(),1],[p+s*(2.26+1.9*t),10.34+rand(),5.77],[b*.85,6.6+3*t,z+.92],[b,1.9+2*t,z],[b+.47*s,-3.2,z-.48],[b+s*sin(i),-10+5*t,z+.68]]
   if(S&&s<0)path.splice(3,4,[.6-t*6,6.36+3.06*t,9.17],[-3.7-4*t,.64+6.02*t,10.48-t],[-7.6,-2.8+3*t,8.08],[-8.36,-7+4*t,6.15])
   if(A&&s<0)path.splice(3,4,[-1-t*3,7+t*2,9.2],[-4-t*2,4+4*t,9.36],[-7,1+5*t,7.83],[-8.77,3*t,4.75])
   if(R)path.splice(4,3,[s*8,3+t,z-3],[s*8,4,-2],[s*5,7,-9])
   if(V)path.splice(4,3,[s*7.63,1,6.7],[s*8.18,-9,7.73],[s*(7+t),-18-4*t,9.95])
   strand(path,1.17,8)
 }
 if(R)for(let s of both)for(let i=0;i<4;i++)strand([[s*5,9,6],[s*7,6,6],[s*(7+rand()),2,6+rand()],[s*7.8,-4,8],[s*(6+rand()),-8-i*1.3,9]],.35,5)
 if(A)for(let i=0;i<3;i++){
    const path=Array.from({length:31},(_,j)=>[-5.68+.74*cos(j*1.39+i*TAU/3),8.7-j*.962,9.71+.67*sin(j*1.39+i*TAU/3)-.074*j])
    k.sweep(shade(),hair,path,[.55,.61,.52,.4,.06],.9,96,9)
 }
}
