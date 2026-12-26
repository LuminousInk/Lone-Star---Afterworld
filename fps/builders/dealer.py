exec(open('base.py').read())
s.world.color=(.027,.018,.022);s['focus']=48;s['radius']=38
s['sky']=(.019,.008,.003)
m=mat('b16c43',grain=32);scar=mat('622c1c',grain=36);wr=mat('442012',grain=34)
g=group('Dealer');head=group('Ghoul',Z,g);face(head,m,True)
for j in [-1,1]:
 for i in range(28):
  x=U(2.6,6.5);z=U(-7.5,-1.4)
  tube(head,[(j*(x+k*.13),-10.32+.104*(x+k*.13)**2+.021*z*z,z-.18*k+.1*sin(k*1.9+i)) for k in range(7)],U(.04,.139),random.choice([scar,wr,m]))
 for i in range(3):
  tube(head,[(j*(1.6+i*.13+k*.14),-10.24+U(-.1,.1)+.063*(1.6+i*.13+k*.14)**2,-4.75-.28*k-.15*sin(k))for k in range(12)],.086,scar)
 ball(head,(j*.36,-9.83,-3.34),(.52,.52,1.05),blk,(0,-j*.31,0))
 for i in range(5):
  tube(head,[(j*(1+.14*k),-10.9+.052*k+.085*sin(k*1.76+i),1.1+.23*i+.64*sin(k*.1)-i*.027*sin(k))for k in range(31)],.066,scar)
ball(head,(0,-10.36,-7.01),(3.2,.44,.45),blk)
jaw=group('Lip',Z,head)
for j in [-1,1]:
 tube(jaw,[(j*k*.156,-10.93+.0024*k*k,-7.41+.003*k*k)for k in range(21)],.17,scar)
for i in range(8):box(head,((i-3.5)*.55,-10.78+.024*(i-3.5)**2,-6.97),(.491,.22,.47),metal,.083)
hat=group('Black felt', (0,0,4.4),head,(.04,-.045,0));felt=mat('16151a',grain=37)
vs=[];fs=[]
for k,r in enumerate([.49,.59,.82,.95,1]):
 for i in range(64):
  a=i*T/64;vs.append((19*r*cos(a),17.6*r*sin(a),5.45*r**4*cos(a)**4+1.22*r*sin(a)))
  if k:
   b1=k*64+i;b2=k*64+(i+1)%64;fs.append((b1-64,b1,b2,b2-64))
o=mesh('Rolled brim',vs,fs,felt,par=hat,sm=True);o.modifiers.new('Felt','SOLIDIFY').thickness=.26;tube(hat,vs[-64:],.2,blk,True)
o=cyl(hat,(0,0,6.2),10.02,13,felt,n=48,top=.78);o.scale.y=1.16;bevel(o,1.8)
o=cyl(hat,(0,0,1.61),10.2,2.6,glove,n=48,top=.97);o.scale.y=1.16
for i in range(18):a=T*i/18;ball(hat,(10.05*cos(a),11.77*sin(a),1.62),(.44,)*3,gold)
lens=mat('620405',.73,.24,.048)
glasses=group('Oxblood aviators',(0,-11.9,0),head)
for j in [-1,1]:
 pts=[]
 for i in range(56):
  t=i*T/56;u=cos(t);z=sin(t)
  pts.append((j*(3.66+2.99*u),.43+.62*u,2.64*z-.49*u-.65+.33*u*u))
 mesh('Ruby lenses',[(j*3.66,-.51,-.39)]+pts,[(0,i+1,(i+1)%56+1) for i in range(56)],lens,par=glasses,sm=True)
 tube(glasses,pts,.125,gold,True)
 tube(glasses,[(j*6.46,1,.8),(j*7.13,3,.78),(j*8.8,12,-.22)],.126,metal)
 tube(glasses,[(j*(2.2+.24*k),-.19+.12*k,1.23-.083*k) for k in range(7)],.065,fire)
 ball(glasses,(j*3.43,-.56,.44),(.09,.06,.19),light)
for h in [.45,1.43]:tube(glasses,[(-1.48,.08,h),(0,-.02,h+.18),(1.48,.08,h)],.108,gold)
cigar=group('Churchill',(2.2,-10.75,-7),head,(-.19,0,.83))
rod(cigar,Z,(0,-10,0),.64,glove,.74,32)
for i in range(10):ring(cigar,(0,-i-.1,0),.64+i*.01,.026,iron,(1.5,.12,0))
rod(cigar,(0,-4,0),(0,-5,0),.756,gold);rod(cigar,(0,-9.7,0),(0,-10.38,0),.764,dark)
rod(cigar,(0,-10.36,0),(0,-10.49,0),.73,fire)
for i in range(46):ball(cigar,(U(-.6,.6),-10.48,U(-.53,.53)),(U(.046,.167),)*3,random.choice([light,blk,red]),n=8)
for t,v in [(36,0),(40,0),(41.6,-2.89),(44,-2.94),(124,-.39),(126,-.56),(128,-2.78),(131,-3.08)]:
 key(glasses,t,(0,-11.95,v*1.18));key(head,t,r=(-.076+v*.039,.054*cos(t),.095*sin(t)))
for t in np.arange(38,131,.11):
 if 44<t<123:continue
 z=abs(sin(t*16))*.34 if t<41.8 or 124.36<t<125.92 or 128.7<t<130.69 else 0
 key(jaw,t,(0,0,-z));key(cigar,t,r=(-.19-z*.25,0,.8))
cyl(g,(0,0,-14),6,14,glove)
for j in [-1,1]:
 ball(g,(j*13,0,-23),(14,12,8),dark)
 box(g,(j*8.8,-3,-15.6),(3,14,12),glove,.89,(.11,-.41*j,0))
for i in range(6):ball(g,(0,-3,-19-i*1.1),(11,10,2.6),red,(0,.15*sin(i),0))
for i in range(27):box(None,((i-14)*6,49,2),(5.91,3,123),glove)
for i in range(16):ball(None,(U(-72,72),46,U(-14,17)),(U(.1,1.7),)*3,random.choice([fire,gold,metal]),n=9)
lamp((-25,-29,16),(0,0,-2),3.9,11,'ffc67b');lamp((19,6,13),(0,0,2),6.4,12,'fc581b');lamp((24,-37,-3),(0,0,-1),1.36,9,'92aeeb');lamp((0,-10.9,0),None,.084,1.7,'ff440e',cigar)
lighter=group('Lighter',(9.7,-17.8,-12))
box(lighter,Z,(3.9,1.5,6),metal,.27);box(lighter,(0,0,3.86),(2,1.1,1.8),steel,.08)
for j in range(4):
 for k in range(2):cyl(lighter,(-.71+j*.47,-.56,3.6+.55*k),.14,.1,blk,(P/2,0,0))
box(lighter,(3.42,0,4),(3.9,1.6,2.3),iron,.22,(0,-.61,0))
fl=ball(lighter,(0,0,6),(.61,.48,1.45),light)
for i in range(22):key(fl,36+.1*i,r=(0,U(-.12,.17),0),sc=(.49,.58,U(1,1.91)))
key(lighter,38,(9.7,-17.8,-12));key(lighter,38.58,(10,-17,-36))
shot('The wick',[(36,(9.7,-25,-5.95),(9.7,-17.8,-5.95),79),(38,(10,-36,-6.83),(9.5,-17.8,-7.76),63)])
shot('Through red glass',[(38,(18,-33,-9),(9,-17,-6.8),65),(39.64,(10,-40,-4),(2,-10,-2),53),(40.7,(3,-45,0),(0,-8,-1),53),(43,(0,-38,0),(0,-10,-.37),62)])
key(cigar,126.56,r=(-.19,0,.8));key(cigar,127.05,(3,-40,-34));key(cigar,131,(3,-40,-34))
shot('Texas',[(124,(-27,-109,-4),(0,-4,1),42),(127,(-11,-78,-4),(0,-6,-2),45)])
shot('Draw',[(128.5,(2,-50,-1),(0,-8,-1),57),(131,(0,-36,0),(0,-9,.65),54)])
save('Dealer',36,131)
