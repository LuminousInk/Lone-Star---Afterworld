import {readFileSync} from 'node:fs'
import {Set3D,T,PI,TAU,cos,sin,sides,metal,steel,paint,copper,blackIron,rubber,bright,chrome,brass,ivory,cloth,transform,stack,prop,glow,worn,plume,smooth,lampAt,random} from '../../scripts/film/soundstage.mjs'
import {hauler} from '../../scripts/film/rolling.mjs'
import {evening,desert,wires,highway} from '../../scripts/film/prairie.mjs'
import {cast} from '../../scripts/film/cast.mjs'
const root='./',name=process.argv[2],frames=+process.argv[3],s=new Set3D('.work/dev/film/decals',frames),zero=[0,0,0],rng=random(588)
const ink=0x211c1b,rust=0x934022,iron=0x534b40,red=0x992e1d,band=0xbd9c57
const tire=prop(m=>{let rubberBlack=0x272322,tar=0x282221,inox=0xa8a48d,r=.584,pivot=zero;eval(readFileSync('scripts/film/rolling.mjs','utf8').split('function tyre(m){')[1].split('\n}')[0])})
const edge=prop(m=>{m.tube(iron,metal,[0,-.12,0],[0,0,0],.087,.079);m.tube(steel,worn,zero,[0,.57,0],.076,0,7)})
function speedster(n,anchor,gun=false){
 let c=[0x85241a,0xb98e40,0x3b4943,0x393234][n],height=[2.11,1.87,2.34,1.97][n]
 let spring=stack(anchor,({t})=>transform([0,.025*sin(t*14+n),0],[.013*sin(t*9+n),0,.018*sin(t*7+n)]))
 let body=prop(m=>{
 const box=(p,d,x=c,r=zero)=>m.case(x,worn,p,d,.036,r,2)
 box([0,.66,0],[1.39,.28,5.26],ink);box([0,1.038,0],[1.89,.55,5.41])
 box([0,1.366,1.684],[1.921,.354,1.94],c,[.053,0,0])
 box([0,1.191,2.65],[1.924,.719,.147],iron)
 box([0,1.231,2.733],[1.17,.47,.052],ink)
 for(let i=-7;i<=7;i++)box([i*.079,1.235,2.771],[.027,.45,.054],steel)
 box([0,.818,2.84],[2.32,.34,.24],iron)
 box([0,1.327,-.087],[2,.504,1.53])
 box([0,height-.091,-.138],[1.951,.091,1.681],n===2?iron:c)
 box([0,1.31,-2.614],[1.87,.465,.109])
 box([0,1.22,-1.63],[1.712,.09,1.98],ink)
 box([0,(height+1.33)/2,-.21],[1.749,height-1.47,1.203],0x1d211f)
 for(let i=0;i<3;i++)box([0,1.596+i*(height-1.78)/3,.661-i*.078],[1.85,.047,.103],iron)
 for(let i=-3;i<=3;i++)m.tube(steel,worn,[i*.288,.785,2.958],[i*.342,.825+(i%2===0?.236:-.19),3.51+.25*sin(i+1)],.098,0,6)
 for(let j of sides){
  box([j*.927,1.378,-1.742],[.122,.422,1.732]);box([j*.987,1.233,-.02],[.08,.618,1.53],iron)
  for(let i=-3;i<4;i++)for(let y of [.996,1.44])m.bolt([j*1.028,y,i*.198],.027,steel,[0,j*PI/2,0])
  for(let z of [.737,-.83])m.tube(c,worn,[j*.916,1.26,z],[j*.845,height-.1,z-.18],.095)
  for(let z of [-1.867,1.814]){
   box([j*1.033,1.326,z],[.564,.118,1.202],c)
   for(let d of sides)box([j*1.034,1.151,z+.697*d],[.566,.12,.411],c,[d*.87,0,0])
  }
  for(let i=0;i<5;i++)m.tube(brass,metal,[j*.94,1.53,-2.406+.304*i],[j*1.2,1.97+.34*sin(i+n),-2.551+.304*i],.057,0,7)
  m.tube(blackIron,worn,[j*.998,.9,-.98],[j*1.052,height+.45,-1.176],.088)
  m.tube(steel,worn,[j*1.052,height+.45,-1.176],[j*1.051,height+.617,-1.336],.093)
  for(let k=0;k<2;k++)m.disc(k?0xffb35c:ink,k?glow(6):rubber,[j*.781,1.21,2.77+k*.048],k?.131:.18,.077)
  m.tube(iron,metal,[j*.96,1.58,-2.459],[j*.89,height+.147,-.839],.058)
  if(n==0||n==2)for(let i=0;i<4;i++)m.tube(steel,worn,[j*(.721-.131*i),1.512,2.39],[j*(.834-.15*i),1.95+.21*cos(i),2.64],.052,0,6)
  if(n==0){box([j*.56,.645,3.046],[1.279,.72,.104],red,[-.272,j*.31,0]);for(let k=0;k<3;k++)box([j*(.2+.34*k),.639,3.248-.12*k],[.072,.714,.065],band,[-.27,.31*j,-.35])}
  if(n==1)for(let i=0;i<3;i++)m.tube(c,worn,[j*.89,.74,.962+i*.545],[j*1.55,1.05,1+i*.49],.108,.004,6)
  if(n==2)box([j*.99,1.944,-1.716],[.115,.721,1.77],iron,[0,0,-j*.13])
  if(n==3)m.tube(iron,metal,[j*.39,height-.06,.27],[j*.98,height+.718,.41],.097,0,7)
 }
 if(n===1)for(let j of sides)m.tube(0x8d321c,metal,[j*.412,1.55,-2.49],[j*.412,1.55,-1.104],.342)
 if(n===0||n===2){
 m.tube(iron,worn,[0,1.25,-1.55],[0,2.524,-1.55],.124)
 box([0,2.572,-1.49],[.362,.331,.92],iron)
 for(let j of sides){m.tube(blackIron,metal,[j*.086,2.64,-1.11],[j*.086,2.64,1.036],.064);m.tube(steel,worn,[j*.086,2.64,.851],[j*.086,2.64,1.12],.09)}
 box([0,2.45,-1.17],[1.25,.648,.095],c)
 }
 for(let i=-2;i<=2;i++)m.disc(0xffad4f,glow(n===1?5:.47),[i*.31,height+.012,.51],.116,.178)
 })
 s.at(body,spring)
 let pt=(p,f)=>new T.Vector3(...p).applyMatrix4(anchor(f)).toArray()
 for(let j of sides){
  for(let z of [-1.867,1.814])s.at(tire,stack(anchor,({t})=>transform([j*1.062,.578,z],[0,j*PI*.5,j*(t*19.34+n)])))
  s.lamp(f=>lampAt(pt([j*.781,1.21,2.898],f),[1.776,.846,.379],3.4,.178,1,.879))
  for(let i=0;i<4;i++)s.smoke(f=>plume(pt([j*(1+i*.39),.49+.295*i,-2.2-i*1.85],f),[1.32+i*.355,.762+i*.359,2.38],[.637,.364,.19],.97-i*.154,33*n+i+j+.24*f.t))
  s.smoke(f=>plume(pt([j*1.053,height+.712,-1.534],f),[.296,.32,1.06],[.063,.051,.044],1.13,n*19+j+f.t*2))
 }
 if(gun){
  let blast=f=>f.i%8<2&&f.u>.11&&f.u<.88
  s.lamp(f=>blast(f)?lampAt(pt([.086,2.63,1.46],f),[14,5,.9],4,.121,1,1.15):null)
  s.smoke(f=>blast(f)?plume(pt([.088,2.64,1.412],f),[.253,.243,.761],[1,.61,.23],3,51*f.i,5):null)
 }
 return pt
}
const light={...evening,seed:801,sun:[.588,.18,-1],weather:.71,fog:.0097,air:[.48,.284,.152],dust:.38}
function road(){
 const rise=desert(s,{seed:1937,range:110,center:-8,amount:.98,trees:19,plateau:.55,exclude:(x,z)=>Math.abs(x)<15})
 highway(s,{center:0,seed:1904});wires(s,{rise,x:10,start:84,interval:16});s.light=light
}
const cam=(eye,aim,angle,f,more={})=>({eye,aim,angle,roll:.017*cos(5*f.t)+.005*sin(f.t*23),exposure:.834,crush:1.143,bloom:.323,grit:.013,aperture:.008,flare:.421,...more})
const axis=f=>f.t*11.3-19
if(['rushers','pairs','gunner'].includes(name)){
 road()
 for(let i=0;i<4;i++)speedster(i,f=>transform([[-1.51,1.76,-4.89,4.99][i]+.18*sin(i+f.t*2),0,axis(f)-[0,.7,4,2.69][i]],[0,.026*cos(f.t*2+i),0]),i===0&&name==='gunner')
 s.shot=f=>{
 let z=axis(f),u=smooth(f.u)
 if(name==='gunner')return cam([-4+u*1.7,1.953+u,z+5.2],[-1.514,2.44,z-.3],48,f)
 if(name==='pairs')return cam([7.102-.22*u,.835+u*.314,z+4-4.726*u],[2.96,1.31,z-.7-u*1.91],64,f)
 return cam([-3.59+u*5.9,1.48+u*2.864,z+11.87+u*2.12],[.11,1.38,z-1.08],55,f)
 }
}
if(name==='seats'){
 const chair=[[-1.217,.123,1.27],[-.449,-1.0,.49],[.539,-.972,-.64],[1.232,.198,-1.329]]
 const deck=['5C','4D','6C']
 s.light={power:[.01,.009,.014],sky:[.012,.016,.019],horizon:[.02,.009,.003],fill:[.041,.033,.033],back:[.061,.021,.006],air:[.041,.022,.019],dust:0,weather:.5,fog:.054}
 s.at(m=>{
  m.case(0x463225,worn,[0,-.077,0],[2.117,.15,1.59],.055)
  m.sign('chart',[0,.0002,0],1.78,1.13,[-PI/2,0,0])
  for(let i=0;i<3;i++)m.sign('poker-'+deck[i],[-.163+.112*i,.004,.181],.096,.136,[-PI/2,.02,.03])
  for(let [x,z,r] of chair){
   for(let b of [-1,1])m.sign('poker-back',[x*.61+.042*b,.006+b*.0005,z*.5],.092,.133,[-PI/2,0,r+.14*b])
   m.case(iron,metal,[x*1.18,.014,z*1.21],[.729,.79,.094],.06,[0,r,0])
  }
  for(let j=-12;j<=12;j++)m.box(j%3?0x432824:0x613823,cloth,[j*.34,.4,-2.173],[.335,4,.051])
  for(let i=0;i<64;i++){
   let p=[rng()*6-3,.19+rng()*.76,-2.035]
   m.round(0xffaf59,glow(rng()*4.4),p,.005+rng()*.014)
  }
  for(let j of sides) m.box(0x532b23,cloth,[j*2.95,0,0],[.1,5,6])
  for(let k=0;k<27;k++){
   let x=-.132+.29*rng(),z=-.17+.17*rng()
   m.disc(k%2?rust:brass,worn,[x,.012,z],.025,.011,[PI/2,0,0])
   m.disc(k%2?red:ink,paint,[x,.019,z],.02,.006,[PI/2,0,0])
  }
  m.round(0xffe5b3,glow(8),[0,1.06,0],.055)
  m.tube(ink,worn,[0,1.087,0],[0,1.224,0],.236,.07)
  m.tube(ink,worn,[0,1.1,0],[0,2,0],.008)
 })
 let seat=0
 for(let [x,z,r] of chair){
 let i=seat++,id=['austin','tex_bos','alamo','lon_star'][i],size=i===0?1.19:1,base=.561-1.675*size
 let guy=await cast(s,id,transform([x,base,z],[0,r,0]),{size,beat:(model,f)=>{
 model.getObjectByName('Armament').visible=false
 model.getObjectByName('Neck').rotation.set(.122+.137*cos(f.t*1.91+i),.22*sin(f.t*1.5+i*2.33),.065*sin(f.t+i))
 }})
 if(i===3)s.add(m=>{for(let j=0;j<6;j++)m.ring(0xb31e0b,cloth,[0,.353+j*.017,.02],.129,.026,[PI/2-.12,j*.046-.12,0],[1,.87,1])},[x,0,z],[0,r,0])
 s.lamp(lampAt([x*1.22,.753,z*1.26-.338],i%2?[1.89,.622,.14]:[.296,.51,1.18],1,.25,1,.18))
 }
 s.lamp(lampAt([0,.977,0],[2.094,1.128,.421],2.11,.33,1,.33))
 s.lamp(lampAt([.034,.444,1.37],[.216,.174,.196],3,.61))
 for(let i=0;i<5;i++)s.smoke(f=>plume([-.846+i*.371+.25*sin(i+f.t),.4+.1*i,-1.57+sin(i+.545*f.t)],[.53,.15,.435],[.232,.181,.156],.317,38+i))
 s.shot=f=>{
 let n=Math.floor(f.i/72),u=f.i%72/71,eye,aim,angle=38
 if(n===0){eye=[-.32+.55*u,.91-.33*u,3.23-.45*u];aim=[0,.31,0];angle=55}
 else if(n===5){eye=[1.5-.6*u,1.84,1.73-.4*u];aim=[0,.11,0];angle=58}
 else{let [x,z,r]=chair[n-1];eye=[x*.165+.21*(u-.5),.238+.24*u,z*.173+.49];aim=[x,.511+.052*u,z];angle=34-9*u}
 return cam(eye,aim,angle,f,{exposure:.847,crush:1.07,focus:Math.hypot(...eye.map((a,i)=>a-aim[i])),roll:-.017+.027*u,aperture:.015,grit:.011})
 }
}
s.save(root+name+'.tx')
