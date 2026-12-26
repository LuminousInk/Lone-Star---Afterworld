import numpy as np, json, re, textwrap
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
# in/out in seconds on camera originals, duration set by cut to next shot
ed=[
(0,'sweet',0,4.1),(4.25,'old',6,8.25),(6.5,'sweet',5.7,8.2),(9,'sweet',8.2,12.85),(14,'sweet',13,16.32),
(17.5,'old',12.8,19),(24,'old',21,22.75),(25.75,'rushers',0,3),
(28.75,'sweet',16.5,19.44),(31.75,'pairs',0,2),(33.75,'gunner',0,1.8),(35.5,'old',27.05,28),(36.5,'sweet',19.6,20.98),(38,'old',29,30),(39,'old',33,36),
(42,'sweet',21.2,24.5),(45.5,'dealer',0,7),(52.5,'old',43,47),(57,'old',47,53),(63,'old',55.95,59),(66.5,'old',53,55.96),(69.5,'old',59,63),
(73.5,'old',63,67),(78,'old',67,69.95),(82,'old',69.95,73),(86,'old',73,76.7),(90.5,'old',76.7,78),(92,'old',78,82),
(96.5,'old',104,107),(100,'old',96.75,97.92),(102,'eden',0,4.28),(108.5,'old',101.5,104),
(111.5,'old',82,84.5),(114.5,'shale',0,2.66),(117.5,'old',84.5,86.25),(120,'old',86.25,88),(122,'old',88,95.5),(130,'old',95.5,96.75),
(131.5,'old',107,110.5),(135.5,'old',110.5,114.75),(141,'old',114.75,115.92),(143,'lower',0,2.78),(146.5,'old',118.75,119.5),
(147.5,'gift',0,3.58),(152,'dealer',7,10.25),(155.5,'old',127,128.5),
(157.5,'old',119.5,122),(160.5,'old',122,123.42),(162.5,'old',123.42,124),(163.25,'old',124,124.92),
(164.5,'old',124.92,127),(168,'old',128.5,131),(171.5,'old',131,131.375),(171.875,'old',131.375,132),(173,'old',132,135),(177,'black',0,0)]
N=177;R=48000
json.dump(ed,open('cuts.json','w'))
lines=json.load(open('lines.json'))
subs=[]
def parse(t):
 m,s=t.split(':');return int(m)*60+float(s)
orig=[(parse(a),parse(b),w.replace('\n',' ')) for a,b,w in re.findall(r'([0-9.:]+) --> ([0-9.:]+)\n([^\n]+(?:\n[^\n]+)?)',open('src/dialogue.vtt').read())]
bus=np.zeros((N*R,2),'f')
cache={}
def add(k,t,a,b,g,fade=.02,tail=.07,pan=0,voice=False):
 if k not in cache:cache[k]=wavfile.read(('src/' if k!='new' else '')+k+'.wav',mmap=True)
 r,data=cache[k];assert r==R
 y=data[round(a*R):round(b*R)].astype('f')/32768
 if voice:
  y=sosfilt(butter(2,[75,10800],fs=R,btype='bandpass',output='sos'),y,axis=0)
  y[:]=y.mean(1)[:,None];y=np.tanh(y*1.43/np.quantile(abs(y),.997))
 y*=g;y*=np.array([1-pan,1+pan]);i,j=int(fade*R),int(tail*R)
 y[:i]*=np.linspace(0,1,i)[:,None];y[-j:]*=np.linspace(1,0,j)[:,None]
 pos=round(t*R);bus[pos:pos+len(y)]+=y
def takes(t,a,b,first=False):
 add('Voice' if first else 'new',t,a,b,.86 if first else .5,voice=not first)
 for x,z,w in orig if first else lines:
  if a<=x<b:subs.append((t+x-a,t+min(z,b)-a,w))
takes(9,0,7.7);takes(35.4,8,13.9)
takes(46.4,37.45,49.55,True);takes(58.9,49.6,63.95,True)
takes(73.75,14.6,37.05)
takes(96.55,93.07,107.04,True)
takes(111.7,76.32,93.09,True)
takes(128.8,107.08,113.6,True)
takes(135.45,46,59.1)
takes(149.35,37.6,45.7)
takes(157.55,114.33,119.71,True)
takes(164.12,123.66,131.36,True)
# Retain the original radio performance and production sound. Let the road drop out under the last star.
add('Radio',0,0,21.7,.89)
def fx(t,a,b,g=.8,p=0,f=.05,z=.12):add('Effects',t,a,b,g,f,z,p)
fx(0,0,10,.8);fx(9.35,9.6,18.3,.59,0,.6,.9);fx(16.8,10.2,18.33,.71,0,.7,.5)
fx(24.35,18.33,29.8,.85);fx(29,26.8,29.7,.47,-.38);fx(33.15,29,34,.65,.29);fx(36.5,31.3,34.1,.53,-.2)
fx(39.3,34,37,.96);fx(41.6,34.6,36.9,.3,.07,.15,1.1)
fx(45.5,36.28,46.84,.84);fx(56.5,46.75,63.3,.81);fx(73.5,63.28,69,.85)
fx(79,64,69,.58);fx(82,69,75.3,.65);fx(88,74.8,84.37,.86)
fx(96.1,102,104.9,.83);fx(99.3,94.1,99,.93);fx(102.3,96,101.9,.86,0,1,1)
fx(108.6,102,104.2,.64);fx(111,63.36,68.32,.6)
fx(117.15,75.7,82,.63);fx(121.7,86.65,95.56,.97);fx(130,95.6,96.9,.83)
fx(131,106.1,114.4,.94);fx(140.8,114.5,119.74,.86);fx(147,97,102,.44,0,.8,.9)
fx(151,36.96,43,.55);fx(155.7,102,104,.85);fx(157.4,119.5,122,.84)
fx(160.25,121.86,123.35,.93);fx(162.25,122.75,124.6,.85);fx(164.5,125.05,127.9,.7)
fx(171.55,131.04,135,.97);fx(173.6,9.9,13.25,.42,0,.6,1.5)
bus=np.arctanh(np.tanh(bus*1.34)*10**(-1.9/20))/1.34
wavfile.write('mix.wav',R,(np.tanh(bus*1.34)*31800).astype('int16'))
def stamp(t):
 k=round(t*1000);return '00:%02d:%02d,%03d'%(k//60000,k//1000%60,k%1000)
with open('film.srt','w') as out:
 for i,(a,b,w) in enumerate(subs):
  print(i+1,stamp(a)+' --> '+stamp(b),textwrap.fill(w,46),'',sep='\n',file=out)
json.dump(subs,open('subs.json','w'))
