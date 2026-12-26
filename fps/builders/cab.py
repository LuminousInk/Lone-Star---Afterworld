exec(open('base.py').read())
cab=group('Air suspension');dial=mat('ffffff',tex='old/decals/dial.png',glow=.92)
box(cab,(0,0,0),(210,33,49),iron,3)
box(cab,(0,-17,4),(48,5,16),dark,1)
box(cab,(0,-19.5,5),(28,1,8),gold,.38)
plane(cab,(0,-20.2,5),27,7,dial)
box(cab,(1,-20.37,5),(.15,.1,7.3),red)
for j in [-1,1]:
 for i in range(3):cyl(cab,(18*j,-20-i*1.3,5),3.42-.32*i,1.34,[metal,blk,steel][i],(P/2,0,0),48)
 for i in range(13):box(cab,(j*33,-17,i-3),(12,1,.52),blk,.12)
 for i in range(4):cyl(cab,(j*22,-19.67,i*4-.8),.35,.27,steel,(P/2,0,0),8)
for i in range(7):box(cab,((i-3)*3.5,-21,-.67),(3.15,4,2.25),metal,.31)
for i in range(6):
 x=-62+i*8.8
 cyl(cab,(x,-17,12),4.26,3,steel,(P/2,0,0));cyl(cab,(x,-18.6,12),3.88,.4,blk,(P/2,0,0))
 rod(cab,(x,-19,12),(x+U(-2,2),-19,14.86),.13,fire)
ring(cab,(-45,-48,19),22,1.6,blk,(1.13,0,0))
for i in range(3):rod(cab,(-45,-48,19),(-45+22*cos(i*T/3),-48+9*sin(i*T/3),19+20*sin(i*T/3)),1.75,metal)
for j in [-1,1]:box(cab,(j*85,0,57),(9,13,92),metal,1,(.45,0,0))
box(cab,(0,-10,92),(200,130,13),dark,3)
sky=mat('ffc475',glow=2.6);plane(None,(0,1450,160),2400,900,sky)
sun((.9,.15,2),2);lamp((-31,-55,52),(0,0,8),12,65);lamp((64,-25,55),(0,0,48),19,46,'ffd47a')
for i in range(32):
 x=U(-1100,1100);z=U(47,180)
 o=ball(None,(x,950,0),(U(82,320),120,z),mat('af7041'),n=9)
 key(o,0,(x+150,960,0));key(o,11,(x-150,550,0))
road=mat('754629')
for i in range(14):
 o=group('Passing pole');box(o,(0,0,49),(5,5,141),dark);box(o,(0,0,114),(41,4,4),dark)
 key(o,0,(-135,500+i*289,0));key(o,11,(-135,-3200+i*289,0))
mirror=group('Mirror hinge',(-8,-12,62),cab)
rod(cab,(-8,-5,85),(-8,-12,65),.94,blk)
for j in [-1,1]:
 box(mirror,(j*13,0,0),(2,2,7.94),metal,.67)
 box(mirror,(0,0,j*3.63),(27.52,2,.97),metal,.4)
# Virtual image, masked by glass aperture
virtual=group('Driver in glass',(0,0,0),mirror)
# move image in front of opaque mirror backing, retain face depth behind aperture
for j in [-1,1]:
 box(mirror,(j*12.3,11,0),(.75,25,7.3),dark)
 box(mirror,(0,12,j*3.34),(25,25,.38),dark)
face(virtual,mat("995032",grain=34))
for o in list(virtual.children):
 if o.name.startswith("Portrait"):
  m=bmesh.new();m.from_mesh(o.data)
  for j in [-1,1]:bmesh.ops.bisect_plane(m,geom=list(m.verts)+list(m.edges)+list(m.faces),plane_co=(0,0,j*3.45),plane_no=(0,0,j),clear_outer=True)
  m.to_mesh(o.data);m.free()
key(virtual,0,(-3,13,-.94));key(virtual,5.9,(-3,13,-.94));key(virtual,7,(-1,13,-.08));key(virtual,10,(-.8,13,.07))
for t,a in [(0,-.14),(5.95,-.14),(6.64,.04),(7,-.02),(10,-.02)]:key(mirror,t,r=(a,0,.04))
hand=fist(cab,(0,0,0),glove,(.19,-.28,-.18),.77)
for t,p in [(5,(-50,-36,22)),(5.95,(-20,-14,63)),(6.45,(-20,-14,64)),(6.95,(-20,-14,63)),(7.68,(-42,-40,24))]:key(hand,t,p)
rod(hand,(0,0,-7),(-10,-1,-36),4,glove,6)
swing=group('Pendulum',(-8,-14,58),cab)
for j in [-1,1]:rod(swing,(j*.79,0,0),(0,0,-8.8),.085,glove)
star=badge(swing,(0,0,-12.5))
for i in range(56):
 t=i*.2;key(cab,t,(0,0,.26*sin(t*7)+.09*cos(t*27)),(.008*cos(5*t),.023*sin(3*t),.006*cos(t*8)));key(swing,t,r=(.083*sin(3*t),.26*sin(5*t),.56*sin(3*t)))
shot('From the dial',[(0,(-7,-32,4.8),(-1,-20.3,4.76),54),(1.24,(-1.9,-35,5.1),(1,-20,5),52),(2.25,(1,-39,5),(1,-20,5),49),(3.6,(1,-64,9),(0,-20,9),42),(5.65,(-3,-148,44),(-10,-3,41),26),(6.08,(-5,-107,52),(-9,-6,50),38)])
shot('Eyes in the glass',[(6.08,(-8,-79,62),(-8,-10,62),56),(8.3,(-8,-50,61),(-8,-10,61.6),83)])
shot('The Ranger',[(8.3,(-5,-51,49),(-8,-14,46),68),(10,(-10,-50,47),(-8,-14,46),76)])
s["exp"]=.78
for j in [-1,1]:
 for i in range(5):
  pts=[(j*65,4,24)]
  for k in range(9):
   x,y,z=pts[-1];pts.append((x-j*U(.5,7),4,z+U(-1,5)))
  tube(cab,pts,.052,white)
for i in range(10):box(cab,(0,-17.2,16+i*.55),(45,1,.22),dark)
box(mirror,(0,0,-4.47),(26,2,1.06),dark,.22)
for j in [-1,1]:
 box(mirror,(0,2.4,j*4),(27,5,1.8),dark,.2)
for o in list(virtual.children):
 if o.name.startswith("Portrait"):
  for v in o.data.vertices:v.co.z=max(-2.38,min(2.94,v.co.z))
save('Cab',0,10)
