exec(open('base.py').read())
s['sky']=(.014,.038,.12);s['fog']=(.043,.105,.23);s['haze']=.000086;s['focus']=1170;s['radius']=1660
s.world.color=(.047,.108,.266)
sun((.44,-.74,.6),2.1,'8cbbff')
for i,x in [(0,0),(2,2343),(2,-2343)]:
 a='meshes/mission'+str(i);v=np.fromfile(a+'p','f').reshape(-1,3)[:,[0,2,1]]*[100,-100,100];c=np.fromfile(a+'c','f').reshape(-1,3);f=np.fromfile(a+'tri','i').reshape(-1,3)
 o=mesh('Limestone',v.tolist(),f.tolist(),attr,(x,0 if x==0 else 100,0))
 o.data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT').data.foreach_set('color',np.c_[c,np.ones(len(c))].astype('f').ravel())
box(None,(0,0,-18),(20000,20000,34),iron)
box(None,(0,960,380),(1402,1744,768),dark)
for j in [-1,1]:
 lamp((j*343,-149,374),(j*320,0,425),291,101,'ffa447');ball(None,(j*276,-95,395),(15,15,21),light)
 box(None,(j*930,140,321),(532,217,642),iron)
 turret=group('Concealed guns',(j*799,112,350),None,(0,0,-j*.54))
 for z in [0,1]:
  box(turret,(0,0,67*z),(156,139,61),dark,9)
  for k in [-1,1]:
   rod(turret,(k*43,0,z*67),(k*43,-193,z*67),22,metal)
   for h in range(4):rod(turret,(k*43,-178+20*h,z*67),(k*43,-168+20*h,z*67),27,iron)
   rod(turret,(k*43,-194,z*67),(k*43,-201,z*67),17,laser)
 for t,h in [(75,326),(76.65,326),(77.52,761),(78,748)]:key(turret,t,(799*j,112,h))
 for k in range(7):
  t=77.83+.52*k
  for z in [0,1]:zap(t,(j*691,-51,744+z*67),(-j*U(370,1180),-1950,51),.36,9)
  debris((-j*U(300,680),-1550,100),t,135,10)
 lamp((j*800,-150,1040),(j*634,90,776),589,190,'88a6ff')
for i in range(4):
 who='hand' if i%2==1 else 'alamo'
 root,head=actor(who,Z,P,1.0)
 for k in range(18):
  t=67+k*.64;key(root,t,(-724+i*437+72*sin(t),-2710+139*(t-67)-78*i,6*(k%2)),(.096,.06*sin(k*3.1),P+.055))
for i in range(7):
 o=group('Sentinel')
 ball(o,Z,(67,53,59),dark);cyl(o,(0,0,42),39,44,iron);rod(o,(0,-33,38),(0,-51,38),19,laser)
 for j in [-1,1]:
  rod(o,(23*j,0,-27),(94*j,20,-74),12,metal);rod(o,(94*j,20,-74),(115*j,45,-127),10,dark)
 for k in range(28):key(o,68+.37*k,(-932+i*328,-2530+k*39-i*38,133+12*(k%2)),(.06,.11*cos(k*3),0))
torn,head=actor('alamo',(493,-10,912),0,1.18)
box(None,(493,65,875),(231,173,70),iron)
for o in list(torn.children):
 if o.name.startswith("Armament"):o.hide_render=True;o.hide_viewport=True
ball(torn,(0,0,130),(31,23,33),iron)
for j in [-1,1]:
 ball(torn,(j*26,0,143),(17,22,17),dark);ball(torn,(j*26,0,148),(19,23,14),metal)
 for l in range(3):ring(torn,(0,0,149+l*3),17,1.92,steel)
rod(torn,(-31,0,140),(-39,-11,89),11,iron);fist(torn,(-38,-11,87),dark,(3,0,0),1.6)
arm=group('Lower signal',(526,-28,1083))
rod(arm,Z,(29,-20,-29),15,iron);rod(arm,(29,-20,-29),(33,-64,-17),12,metal);fist(arm,(33,-64,-16),blk,(1,0,0),1.9)
key(arm,73,r=(-1.3,0,0));key(arm,75.63,r=(-1.29,0,0));key(arm,76.61,r=(.46,0,0))
lamp((437,-125,1080),(490,0,1080),29,56,'ef7158')
shot('Mission',[(67,(-214,-3953,364),(0,0,581),45),(70,(0,-2861,264),(0,0,524),45)])
shot('Gate',[(70,(-518,-3130,186),(0,-1640,199),32),(73,(263,-2556,182),(0,-930,184),32)])
shot('Törni',[(73,(337,-478,953),(506,-20,1089),61),(76.72,(337,-478,953),(506,-20,1089),61)])
shot('Turrets',[(76.72,(-533,-487,594),(-773,32,711),39),(77.92,(-627,-504,707),(-773,32,723),35)])
shot('Crossfire',[(77.92,(0,-3095,549),(0,-400,415),32),(82,(0,-2982,550),(0,-400,435),38)])
save('Alamo',67,82)
