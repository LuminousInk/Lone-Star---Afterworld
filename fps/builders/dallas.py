exec(open('base.py').read())
wastes();s['haze']=.000095;s['fog']=(.97,.61,.24);s['focus']=516;s['radius']=720
for i in range(24):
 x=U(-9700,9700);ruin((x,U(2410,8080),-1701),U(370,960),random.randint(6,18))
for i in range(7):
 ruin((-4125+i*1530,-3300,-1610),840,random.randint(5,12))
box(None,Z,(12610,1450,87),iron);box(None,(0,0,44),(12610,1360,3),dark)
for x in range(-6000,6200,550):
 box(None,(x,171,47),(314,11,2),white)
 if abs(x-600)>486:box(None,(x,677,79),(539,72,111),metal,8)
 if x%3==0:box(None,(x,80,-740),(177,561,1540),iron)
for i in range(158):
 x,y=U(-2600,2600),U(-520,500)
 box(None,(x,y,49),(U(6,87),U(4,33),U(6,22)),iron,0,(U(-.43,.52),U(-.54,.33),U(-3,3)))
for j in range(4):
 root,hd=actor('tex_bos',Z,P/2,1.19)
 for k in range(45):
  t=46+k*.43;key(root,t,(-553+(t-46)*87-(j%2)*145,(j-1.5)*144,46+4*(k%2)),(.027*(-1)**k,0,P/2+.031*cos(k)))
 key(hd,60.8,r=Z);key(hd,62.52,r=(.083,-.04,-1.25))
for i in range(7):
 for j in range(2):
  h=box(None,(511,92*i-270,92+70*j),(31,99,78),[red,glove,metal][i%3],4)
  t=53.2+i*.17;key(h,t,h.location.copy());key(h,t+.82,(730+U(-46,137),92*i-270,170+U(0,338)),(1,i,4))
for i in range(20):
 t=50+i*.36;x=-513+(t-46)*87;y=U(-247,267)
 if i%4==0:zap(t,(641,y,121),(x,-70,204),.08);debris((x,-70,204),t,79,10)
 else:zap(t,(x+12,y,197),(657,y+U(-93,102),142),.105)
plume(None,(523,-41,90),53.3,177,False,35,3);debris((539,20,90),53.44,269)
car=truck(None,Z,True)
for t,p,r in [(57,(946,142,47),0),(58.7,(832,202,47),0),(59.67,(802,671,249),.74),(60.5,(832,983,-226),2.6),(61.45,(820,1321,-1333),4.5)]:key(car,t,p,(r,.2*r,P))
plume(None,(671,254,77),58.72,239,False,42,3);debris((670,277,137),58.79,283)
# Rusk, unhelmeted commander
r=group('Rusk',(215,-366,47),None,(0,0,.27))
for i in range(2):
 a=Path('meshes/tex_bos'+str(i));o=mesh('Elder',np.fromfile(str(a)+'p','f').reshape(-1,3).tolist(),np.fromfile(str(a)+'f','i').reshape(-1,3).tolist(),attr,Z,r,sm=True)
 o.data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT').data.foreach_set('color',np.fromfile(str(a)+'c','f'))
hd=group('Elder',(0,-4,173),r);face(hd,skin)
ball(hd,(0,1,7.9),(8.76,11.24,4.14),white);ball(hd,(0,2,-11.6),(9.64,11,6.7),dark);ball(hd,(0,4,-19),(17,14,10),iron)
for i in range(54):
 x=U(-8,8);rod(hd,(x,-8.8+.036*x*x,6-abs(x)*.29),(x*1.01,-1,9+U(0,1)),1.36,random.choice([white,metal,steel]),.2)
for j in [-1,1]:
 for i in range(36):
  x=j*U(2,8);rod(hd,(x,-6.8+.044*x*x,7-abs(x)*.43),(x*1.26,U(5,9),7+U(-.5,3)),1.86,random.choice([metal,white,steel]),.26)
 ball(hd,(j*1.77,-10.52,-5.99),(2.45,.95,.96),metal,(0,j*.26,0))
rod(hd,(-1,-10,-7.31),(-8,-22,-7.17),.83,glove);ball(hd,(-8,-22,-7.17),(.78,)*3,fire)
key(hd,55,r=(0,.09,.14));key(hd,59,r=(.09,-.09,.48))
for k in range(6):key(r,55+k*.61,(194+21*k,-366-28*k,47+1.35*(k%2)))
lamp((86,-747,357),(214,-439,210),344,278,'ffd29f')
shot('Bridge',[(47,(-980,-789,344),(-436,0,145),37),(50,(-590,-704,154),(-188,0,176),43)])
shot('Off the shoulder',[(50,(79,-500,207),(-167,-70,229),37),(53,(267,-426,226),(50,-70,227),36)])
shot('Breach',[(53,(186,-477,252),(529,42,129),34),(55.45,(340,-415,229),(530,42,123),38)])
shot('Rusk',[(55.45,(267,-514,213),(219,-391,216),69),(58.45,(358,-646,211),(306,-531,218),59)])
shot('Over the edge',[(58.45,(1766,1631,710),(801,323,124),38),(60.96,(1655,1611,410),(811,792,274),31)])
shot('Visor',[(60.96,(939,-333,239),(752,-216,245),53),(63,(916,-234,246),(927,-216,244),72)])
save('Dallas',47,63)
