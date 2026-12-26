exec(open('base.py').read())
vd=Path('../../vendor')
s.world.color=(.25,.18,.18);s['sky']=(.018,.007,.005);s['focus']=213;s['radius']=214
sun((1.28,-.24,-1.43),5,'ffbd71')
lamp((51,68,59),(0,0,0),15,26,'ff9927')
g=group('Rising relief')
def xy(p):return ((p[0]+100)*17.2,(p[1]-31.1)*20)
boundary=list(map(xy,json.loads((vd/'texas.geojson').read_text())['geometry']['coordinates'][0]))
dem=np.frombuffer((vd/'relief.bin').read_bytes(),np.uint8).reshape(512,512)
def elev(x,y):return .16+dem[int((114-y)*511/228),int((114+x)*511/228)]*.098
n=226;pts=[];co=[];faces=[]
for y in range(-112,114):
 cuts=sorted([x1+(x2-x1)*(y-y1)/(y2-y1) for (x1,y1),(x2,y2) in zip(boundary,boundary[1:]) if (y1<=y<y2 or y2<=y<y1)])
 for x in range(-112,114):
  on=len([i for i in cuts if i<=x])%2
  h=elev(x,y)
  pts.append((x,y,h if on else -4))
  co.append((.19+.017*h,.053+.011*h,.012+.0056*h,1) if on else (.014,.006,.005,1))
  i=len(pts)-1
  if x>-112 and y>-112:faces.extend([(i-n-1,i-n,i),(i-n-1,i,i-1)])
box(None,(0,0,-8.21),(4000,4000,8),mat("251712"))
o=mesh('Texas DEM',pts,faces,attr,Z,g);o.data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT').data.foreach_set('color',np.asarray(co,'f').ravel())
water=mat('379fba',.31,.3,.6)
for name,ls in json.loads((vd/'rivers.json').read_text()).items():
 for line in ls:
  a=[(*xy(p),elev(*xy(p))+.26)for p in line]
  if len(a)>1:tube(g,a,.21,water)
tube(g,[(x,y,elev(x,y)+.14) for x,y in boundary],.29,gold,True)
for p in [(-96.8,32.78),(-99.73,32.45),(-98.5,29.42),(-97.75,30.27),(-95.36,29.76),(-102.88,30.89)]:
 x,y=xy(p);h=elev(x,y)
 for i in range(19):
  z=U(1.5,4.1)
  box(g,(x+U(-2.5,2.5),y+U(-1.7,1.7),h+z*.42),(.61,.79,z),iron)
 ball(g,(x,y,h+4.3),(.56,)*3,light)
key(g,132.55,sc=(1,1,.014));key(g,133.96,sc=(1,1,1))
shot('Texas',[(132.55,(-6,-36,21),(0,0,3),34),(133.33,(3,-124,79),(0,5,4),39),(134.14,(0,-318,179),(0,-5,5),29),(135,(0,-325,185),(0,-5,5),29)])
save('Relief',132.5,135)
