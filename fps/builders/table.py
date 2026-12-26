exec(open('base.py').read())
s.world.color=(.056,.032,.026);s['focus']=53;s['radius']=80;s['sky']=(.01,.005,.003)
lamp((-22,4,91),(0,0,0),14,31,'ffd797');lamp((55,41,34),(0,0,1),11,18,'ff842c');lamp((-27,-48,42),(0,0,1),6,32,'859dc7')
oak=mat('65361a',grain=27)
for i in range(12):box(None,((i-5.5)*13,0,-3.13),(12.93,114,6),oak,.081)
plane(None,(0,0,0),123,77,mat('ffffff',tex='old/decals/chart.png'),Z)
for i in range(5):
 x=-18+i*8.56;y=-18
 h=group('Community card '+str(i+1),(x,y,.18),None,(0,0,U(-.067,.067)))
 box(h,(0,0,-.074),(7.98,12,.114),white,.052);plane(h,Z,7.95,11.98,mat('ffffff',tex='old/decals/poker-'+['5C','4D','6C','9S','2H'][i]+'.png'),Z)
 if i==3:key(h,62.88,(16,26,3));key(h,64.1,(x,y,.18))
 if i==4:
  key(h,103.9,(39,17,.35),(0,3.14,.05));key(h,104.46,(24,-7,5),(0,1.53,.12));key(h,105.1,(x,y,.18),(0,0,.055))
  plane(h,(0,0,-.18),8,12,mat('ffffff',tex='old/decals/poker-back.png'),(P,0,0))
def cap(g,p,mm=red):
 h=group('Cap',p,g)
 cyl(h,Z,1.4,.6,metal,n=20);cyl(h,(0,0,.29),1.26,.06,mm)
 for i in range(14):a=i*T/14;box(h,(1.35*cos(a),1.35*sin(a),0),(.21,.31,.58),iron,.02,(0,.12,a))
 ring(h,(0,0,.32),1.06,.04,gold);return h
def reach(p,q,m=glove,rot=0):
 h=group('Wager',p,None,(0,0,rot))
 ball(h,(0,6,4),(5,6,2.6),m)
 for i in range(4):
  x=i*2.24-3.36;y=abs(i-1.23)*1.33
  rod(h,(x,4,4),(x,-2+y,2.9),1.35,m,1.17)
  rod(h,(x,-2+y,2.9),(x,-4+y,1.28),1.19,m,.92)
  ball(h,(x,-4+y,1.25),(.94,1.31,.96),m)
  if m in [metal,iron]:
   for k in range(3):box(h,(x,1.46*k,5.12+k*.149),(2,1.26,.67),steel,.17,(.21,0,0))
   cyl(h,(x,3,6),.35,.91,gold)
 rod(h,(4,8,4),(6,1,1.7),1.86,m,1.28)
 rod(h,(0,10,4),(0,33,7),5.5,m,7)
 for i in range(2):rod(h,(0,11+i*2,4),(0,12+i*2,4),6.31,iron)
 return h
dr=group('Ante');hh=reach((-22,-1,0),Z,glove,P/2);hh.parent=dr
for j in range(6):cap(dr,(-16+j%3*3.4,-4+j//3*3.4,.34),[red,iron,metal][j%3])
rod(dr,(-14,3,1),(-8,3,1),.95,red);rod(dr,(-8,3,1),(-4,3,1),.21,steel);rod(dr,(-16,3,1),(-14,3,1),.46,metal)
cyl(dr,(-13,3,2),1.1,.65,metal);cyl(dr,(-13,3,2.38),.83,.12,white);box(dr,(-13,3,2.49),(1,.13,.1),red)
key(dr,43,(-16,-1,.06));key(dr,44.78,Z)
key(hh,81,(-22,-1,0));key(hh,82,(-72,-3,0));key(hh,85,(-72,-3,0));key(hh,98,(-22,-1,0))
cyan=mat('77eeff',glow=2.7)
for north in [True,False]:
 h=group('Microfusion cells');x=14 if north else -18
 for i in range(7 if north else 3):
  j=i%3;z=i//3;u=x+j*3.4-3.4+z*.4
  for y,r,m in [(-3,1.57,metal),(0,1.45,iron),(3,1.57,metal)]:
   rod(h,(u,y-1.6,1.68+z*3.33),(u,y+1.6,1.68+z*3.33),r,m)
  rod(h,(u,-1.31,1.68+z*3.33),(u,1.31,1.68+z*3.33),1.49,cyan);rod(h,(u,-4.82,1.68+z*3.33),(u,-4.53,1.68+z*3.33),1.02,gold)
 if north:
  ga=reach((15,7,2),Z,metal);ga.parent=h
  for t,y,z in [(44.9,53,10),(45.6,23,0),(45.77,22,.25),(46,22,0),(119.9,22,0),(120.68,8,0)]:key(h,t,(0,y,z))
  key(ga,45.65,(14,7,2));key(ga,46.7,(14,1,5));key(ga,49,(14,9,6));key(ga,120,(14,7,3))
 else:
  sl=reach((-18,-9,0),Z,blk,P);sl.parent=h
  key(h,63.95,(0,-46,0));key(h,65.5,(0,-31,0));key(sl,65.5,(-18,-9,0));key(sl,66.9,(-18,-42,0))
# Foreshadow the last burn
ember=group("Charred fleck");coal=mat("ea2e09",glow=1.55);ash=mat("291a15",grain=62)
ball(ember,Z,(.34,.28,.21),coal,n=12)
for i in range(47):
 rad=.31*sqrt(U(0,1));a=i*2.4;ball(ember,(rad*cos(a),rad*sin(a),.203-rad**2*.98),(U(.02,.082),U(.032,.117),.054),[ash,coal,fire,ash,ash][i%5],(0,0,a),n=7)
key(ember,82,r=(1,0,.25));key(ember,83.55,r=(0,0,4.85))
key(ember,82,(-36,5,13));key(ember,83.45,(-38,6,.46));key(ember,84.8,(-38,6,.3));key(ember,85,(-38,6,-8))
west=reach((-12,14,0),Z,olive,P/2)
key(west,99,(-57,14,0));key(west,101.8,(-13,14,0));key(west,103,(-38,14,0));key(west,120,(-35,14,0));key(west,121.33,(-15,10,0))
for i in range(5):
 o=cap(None,Z)
 key(o,100+i*.24,(-37,18,4));key(o,101+i*.24,(-9+(i%3)*4,8+i//3*4,.36))
for i in range(2):
 o=group('Jet inhaler');box(o,Z,(3,5,2.9),red,.46);rod(o,(0,1,0),(0,4,0),1.34,metal);rod(o,(0,-1,0),(2.9,-1,0),.94,dark)
 key(o,100,(-33,14,6));key(o,101+i*.26,(-6+i*6,19-i*3,1.46),(0,0,-.3+i))
for x,m,r in [(0,iron,.4),(2,red,1.1),(5,metal,1)]:rod(None,(-12+x,24,1),(-9+x,24,1),r,m)
medal=badge(None,(-31,16,7))
key(medal,101.56,(-38,17,8),(0,1,0));key(medal,102.9,(2,1,1),(-1.58,.2,.2));key(medal,103.2,(2,1,.57),(-1.57,0,.25))
glass=group('Bourbon',(-39,-11,0))
cyl(glass,(0,0,4),5,8,mat('6c260c',.52,.23),n=60)
for i in range(30):a=i*T/30;rod(glass,(5*cos(a),5*sin(a),.36),(5*cos(a),5*sin(a),8),.12,gold)
ring(glass,(0,0,8.12),5,.16,steel);cyl(glass,(0,0,8.1),4.85,.11,mat('ae480e',.46,.26))
for i in range(4):
 o=ring(glass,(0,0,8.18),1,.049,gold);key(o,99.47+.23*i,sc=.01);key(o,100.84+.2*i,sc=(4.61,4.61,1));key(o,101+.2*i,sc=.001)
coin=cap(None,(1,-6,.44),iron)
for i in range(12):key(coin,119.5+.051*i,r=(.81*(1-i/11),.05,i*1.27))
pistol=group('Plasma pistol');jade=mat('9bff28',glow=3.7)
box(pistol,(4,0,2.51),(11,5,4.8),iron,.56);box(pistol,(7,4,2.6),(4.6,11,4.7),glove,.62,(0,0,-.36))
for i in range(6):rod(pistol,(-2-1.44*i,0,2.6),(-.5-1.44*i,0,2.6),2.29,[jade,dark][i%2])
for j in [-1,1]:rod(pistol,(-12,j*2.17,3),(3,j*2.17,3),.52,metal)
rod(pistol,(-13,0,2.6),(-9,0,2.6),2.68,dark);ring(pistol,(-13,0,2.6),1.9,.2,jade,(0,P/2,0))
ph=reach((8,10,3),Z,blk);ph.parent=pistol
key(pistol,121.25,(104,-41,0));key(pistol,121.93,(18,-42,.18));key(pistol,131,(18,-42,.18));key(pistol,131.375,(28,-35,25),(0,.78,-1))
burn=group('Cautery',(-3.28,1,0))
rod(burn,Z,(5,1,14),.79,glove);rod(burn,Z,(.17,.03,.52),.78,fire)
key(burn,126.95,(-3.28,1,11));key(burn,127.5,(-3.28,1,.2));key(burn,128.4,(-3.28,1,.18));key(burn,130,(2,19,35))
rim=group('Burn',(-3.28,1,.09))
for i in range(48):
 a=T*i/48;ball(rim,(cos(a),sin(a),0),(U(.08,.24),.15,.07),fire,n=7)
cyl(rim,(0,0,.09),.98,.16,blk,n=56)
for t,r in [(127.45,.001),(128.52,1.88),(132,2.13),(133.2,44)]:key(rim,t,sc=(r,r,1))
def cam(name,t,end,p,q,f=55,zoom=.81):
 a=V(q)+(V(p)-V(q))*zoom
 shot(name,[(t,p,q,f),(end,a,q,f)])
cam('The ante',43,45,(-17,-36,52),(-18,0,2),48)
shot('North',[(45,(27,-22,26),(16,23,5),49),(46,(23,1,24),(16,24,7),47),(47,(16,18,14),(15,24,9),55)])
shot('The turn',[(63,(10,-12,34),(10,-12.1,0),49),(64,(-1,-22,29),(8,-17,0),44)])
cam('South',64,67,(-36,-67,25),(-18,-32,2),44)
cam('A single ember',82,84.5,(-37,4,31),(-38,6,.3),47,.10)
cam('Rings',99.5,101.5,(-39,-11.2,27),(-39,-11,8),58,2.7)
cam('The trophy',101.5,104,(3,-31,24),(-1,3,2),46,.65)
cam('The river',104,107,(20,-31,46),(17,-16,.4),38,.24)
cam('Back to the pot',119.5,120,(1,-8,10),(1,-6,.35),62,4)
cam('All in',120,120.75,(21,-26,44),(12,13,4),42)
cam('West',120.75,121.375,(-3,-36,28),(-17,10,3),56)
cam('On the oak',121.375,122,(0,-73,19),(18,-41,2),33)
cam('The green coil',123.42,124,(-3,-61,12),(13,-42,3),48)
cam('Burning through',127,128.5,(1,-9,20),(-1,1,1),41,.88)
cam('The draw',131,131.375,(-6,-101,65),(11,-39,9),42)
cam('Fault line',132,133,(-3.28,-.5,19),(-3.28,1,.1),56,4.5)
save('Table',43,133)
