exec(open('base.py').read())
s.world.color=(.032,.045,.046);s['focus']=745;s['radius']=772;s['haze']=.00016;s['fog']=(.017,.095,.052)
lamp((0,-55,123),(0,237,366),421,212,'a3fc27');lamp((-154,533,499),(0,266,329),505,164,'ff5722');lamp((184,-167,417),(0,200,392),74,87,'ffbe72')
syrup=mat('5b9a0a',.55,.27,1.4);acid=mat('adfc27',glow=3)
for j in range(9):
 x=180*j-640
 box(None,(x,838,404),(178,133,849),iron)
 for i in range(4):
  cyl(None,(x+i*37,728,363),13,859,dark)
  for k in range(3):cyl(None,(x+i*37,728,258*k+133),16,16,metal)
 box(None,(x,681,542),(101,11,14),red)
for j in [-1,1]:
 for i in range(4):cyl(None,(j*(664+44*i),0,415),31,824,iron)
 for z in range(4):box(None,(j*645,141,z*240),(28,930,19),metal)
for z in [59,158,332]:box(None,(0,661,z),(1882,50,44),dark)
for i in range(62):box(None,(i*24-744,267,246),(21,159,9),iron,1.5)
for y in [187,345]:
 rod(None,(-760,y,348),(760,y,348),4,metal);rod(None,(-760,y,294),(760,y,294),2.7,metal)
 for i in range(-5,6):cyl(None,(65+i*143,y,300),4,110,metal)
cyl(None,(0,-135,22),303,146,metal,n=94);cyl(None,(0,-135,96),284,6,syrup,n=94)
for i in range(3):ring(None,(0,-135,92+i*5),296+i*6,5,iron)
for i in range(111):
 x=U(-200,200);y=U(-188,188);a=ball(None,(x,y-135,100),(1,)*3,random.choice([olive,acid,syrup]),n=8)
 for k in range(8):key(a,91+.6*k,sc=U(.15,8))
for i in range(6):
 o=ring(None,(0,-135,102),1,.024,acid);key(o,94.06+i*.12,sc=0);key(o,95.03+i*.12,sc=(258,258,92));key(o,95.19+i*.12,sc=0)
for i in range(64):
 a=U(0,T);r=U(18,117);z=U(35,136)
 o=ball(None,Z,(1,1,1),syrup if i%2 else acid,n=8)
 for k in range(7):key(o,94.1+k*.121,(r*cos(a)*k/4,-135+r*sin(a)*k/4,100+z*sin(P*k/6)),sc=(5,5,4+z/7) if 0<k<6 else .0001)
root,hd=actor('shale',(99,272,250),-.6,1.31)
key(root,90,(112,283,250));key(root,92.4,(74,273,250),(.41,0,-.48));key(root,93,(69,269,250),(.23,0,-.61))
for i in range(4):
 h=group('Prisoner '+str(i))
 ball(h,(0,0,116),(27,19,44),glove);ball(h,(0,-3,163),(15,15,21),metal)
 ring(h,(0,0,147),14,2.7,glove)
 for j in [-1,1]:
  rod(h,(j*13,0,90),(j*16,1,13),11,iron,8);ball(h,(j*16,-6,9),(10,16,8),blk)
  rod(h,(27*j,0,134),(31*j,10,93),9,glove,6)
  for z in [122,128]:cyl(h,(j*27,0,z),9.5,3.5,white)
 key(h,87,(-184-i*123,246,251));key(h,91,(-26-i*116,240,251),(.18,0,.12))
 if i==0:
  for t,p,r in [(92.4,(-19,216,251),.28),(92.92,(-6,229,310),1.61),(93.55,(0,70,329),2.97),(94.05,(0,-98,196),2.81),(94.42,(0,-112,6),3.13)]:key(h,t,p,(r,.12,.11))
arm=group('Shove',(36,241,421))
rod(arm,Z,(-50,-21,-14),18,olive);fist(arm,(-54,-24,-19),olive,(1.46,0,0),2.4)
key(arm,90,(70,285,413));key(arm,92.21,(37,243,411));key(arm,92.93,(37,180,397));key(arm,93.6,(54,244,413))
shot('Processing',[(88,(-388,-747,653),(-40,211,317),39),(91,(-245,-504,529),(-49,190,336),41)])
shot('Over',[(91,(-160,-177,401),(0,240,403),53),(92.4,(-104,-163,391),(6,240,404),55),(93.5,(-137,-383,343),(6,114,278),42)])
shot('Crown',[(93.5,(0,-153,740),(0,-135,100),49),(95.6,(0,-143,613),(0,-135,100),51)])
save('Vat',88,95.5)
