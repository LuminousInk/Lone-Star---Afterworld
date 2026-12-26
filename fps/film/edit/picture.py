import numpy as np,cv2 as c,json,sys,glob
c.setNumThreads(1)
cuts=json.load(open('cuts.json'))
files={'old':'src/copy.mp4','sweet':'src/sweetwater.mp4','eden':'src/eden.mp4','lower':'src/lower.mp4'}
D=sorted(glob.glob('src/v3/rushes/Dealer*.jpg'))
def frames(k,a,z):
 if k=='dealer':return [c.imread(f) for f in D[round(a*24):round(z*24)]]
 cap=c.VideoCapture(files.get(k,'src/v3/plates/'+k+'.mp4'));fps=cap.get(5)
 cap.set(1,round(a*fps));images=[]
 for j in range(round(a*fps),round(z*fps)):
  ok,x=cap.read()
  if ok:images.append(x)
 cap.release();return images
def grade(t):
 # Lift cyan in deep blacks. Keep fire and tungsten highlights warm.
 x=[0,22,55,110,174,222,255]
 y=[[10,24,51,103,167,217,244],[6,18,48,109,179,224,249],[5,14,45,110,185,231,253]]
 if 78<=t<96.5 or 100<=t<108.5:y=[[7,21,59,117,177,219,247],[6,21,57,115,182,225,247],[5,17,50,112,190,229,251]]
 return np.uint8(np.stack([np.interp(np.arange(256),x,row) for row in y],1)[None])
for i,(start,k,a,z) in enumerate(cuts[:-1]):
 n=round(24*cuts[i+1][0])-round(24*start)
 print(start,k,n,file=sys.stderr,flush=True)
 lut=grade(start);xs=[]
 for raw in frames(k,a,z):
  h,w=raw.shape[:2];h2=min(h,round(w*362/864));x=c.resize(raw[(h-h2)//2:(h-h2)//2+h2],(864,362),interpolation=c.INTER_LANCZOS4)
  x=c.LUT(x,lut)
  x=c.addWeighted(x,1.26,c.GaussianBlur(x,(5,5),1),-.26,0)
  xs.append(x)
 assert xs
 for j in range(n):
  u=(len(xs)-1)*j/max(1,n-1);m=int(u);f=u-m
  img=xs[m]
  if f>.005 and m+1<len(xs):
   v=xs[m+1];delta=c.absdiff(img[::6,::6],v[::6,::6]).mean()
   img=c.addWeighted(img,1-f,v,f,0) if delta<7 else xs[round(u)]
  t=start+j/24
  if t<.55 or t>176:img=c.convertScaleAbs(img,alpha=min(1,t/.55,177-t))
  sys.stdout.buffer.write(img.tobytes())
