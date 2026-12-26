import cv2 as cv, numpy as np, math, os, json, subprocess as sp
from PIL import Image,ImageDraw, ImageFont
from pathlib import Path
cv.setNumThreads(1)
W,H=864,362
im=Image.new('L',(W,H))
draw=ImageDraw.Draw(im)
font=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf',78)
w='LONE STAR'
lens=[font.getlength(c)+11 if c!=' ' else 43 for c in w]
x=(W-sum(lens)+11)/2
for c,l in zip(w,lens):
 draw.text((x,H/2+27),c,anchor='ls',font=font,fill=255)
 x+=l
title=np.array(im)
titlepic=np.dstack([title*.728,title*.87,title*.97]).astype('uint8')
ax,ay=np.meshgrid(np.linspace(-1,1,W,dtype='f'),np.linspace(-1,1,H,dtype='f'))
rad=np.sqrt(ax**2+.2*ay**2)
rng=np.random.default_rng(53)
fog=sum(cv.resize(rng.uniform(0,255,(i,i*2)).astype('f'),(W*2,H*3),interpolation=cv.INTER_CUBIC)/2**j for j,i in enumerate([9,20,39,93,194,400]))/512
def affine(a,dx,dy,z):
 return cv.warpAffine(a,np.float32([[z,0,W/2*(1-z)+dx],[0,z,H/2*(1-z)+dy]]),(W,H),borderMode=cv.BORDER_REFLECT_101)
def burn(a,t):
 d=t-34
 x=round(235+90*d); y=round(68+200*d)
 noise=fog[y:y+H,x:x+W]
 if d<1.4:
  v=np.clip((d*1.22-rad+noise*1.53-.72)*1.6,0,1)
 else:
  v=np.clip(((2.16-d)*2.1-rad+noise*.70-.28)*2.2,0,1)
 flame=np.dstack((v**4*.93,v**2*.93,v))
 return np.minimum(255,(1-flame)*a+flame*267).astype('uint8')
def grade(a,t,k):
 if k=='black':return a
 if k[0].isupper():
  a=cv.GaussianBlur(a,(3,3),.55)
  b=cv.cvtColor(cv.cvtColor(a,cv.COLOR_BGR2GRAY),cv.COLOR_GRAY2BGR)
  a=cv.addWeighted(a,.81 if k in ['Table','Ridge','Dallas','Cab','Dealer'] else .9,b,.13 if k in ['Table','Ridge','Dallas','Cab','Dealer'] else .085,-1.8)
 if 10<=t<14.7:
  u=min(1,(14.7-t)/1.5)
  a=cv.addWeighted(a,1+.59*u,a,0,-54*u)
 if 123<=t<123.42:a=cv.addWeighted(a,1.87,a,0,-5)
 if 82<=t<84.5:
  u=min(1,(t-82)*.6)
  a=cv.addWeighted(a,1-.41*u,a,0,-8*u)
 if t<10:
  a=affine(a,math.sin(t*12)*.6,.99*math.sin(t*21),1.009)
  if t<.43:a=cv.convertScaleAbs(a,alpha=.25+.75*t/.43)
 if 22.75<=t<30 or 33.95<t<35.25:
  u=.7+3*max(0,1-abs(t-28.27)*2)+3*max(0,1-abs(t-34.1)*2)
  a=affine(a,math.sin(t*47)*u*.66,math.sin(t*41)*u,1.028)
 if 33.86<t<36.17:a=burn(a,t)
 if 64.8<t<67.8 or 77.6<t<82.53 or 88<t<95.5 or 124.92<t<127 or 128.5<t<131:
  q=next((t-start,end-t) for start,end in [(64.8,67.8),(77.6,82.53),(88,95.5),(124.92,127),(128.5,131)] if start<t<end)
  x=int(40+q[0]*64);y=int(60+q[0]*56)
  v=(np.clip(fog[y:y+H,x:x+W]-.4,0,.6)*min(1,q[0]*1.6,q[1]*3)*(.25 if t>88 else .52))[:,:,None]
  a=(a*(1-v)+np.float32([142,159,173])*v).astype('uint8')
 if t>133.75:
  u=min(1,(t-133.75)*4.5);a=cv.addWeighted(a,1-.76*u,titlepic,u,0)
 return a

import sys
idx=int(sys.argv[1])
entry=json.loads(Path("edit.json").read_text())[idx-1]
k=entry['name']
assert k[0].isupper(),"Rendered insert, no Blender scene"
target=Path("revisions")
target.mkdir(exist_ok=True)
path=target/entry["file"]
f0,f1=entry["start"]-1,entry["last"]
args=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-s','864x362','-r','24','-pix_fmt','bgr24','-i','-','-c:v','libx264','-preset','veryfast','-threads','3','-crf','17','-pix_fmt','yuv420p','-bf','0','-video_track_timescale','24000',str(path)]
with sp.Popen(args,stdin=sp.PIPE) as ff:
 for F in range(f0,f1):
  n=(F//2*2 if k in ['Alamo','Dallas'] else F)+1+entry['offset']
  a=cv.imread(f'rushes/{k}{n:04d}.jpg')
  if a is None:raise FileNotFoundError(f'Missing {k} frame {n}')
  ff.stdin.write(grade(a,F/24,k).tobytes())
 ff.stdin.close()
 if ff.wait():raise RuntimeError('Encoding failed')
print(path)
