"""First Light. 48 kHz stereo printmaster, timed in film frames or seconds.

The only song is an excerpt of Markus Lindner's 2019 Western instrumental,
licensed under CC BY 4.0. All Foley recordings come from the CC0 collection
in scripts/audio/foundry.json. Run from the repo root with the original
recordings and an optional 61 s dry reading of the script in reel.mjs.
"""
import argparse
from functools import lru_cache
import hashlib
import io
import json
import math
from pathlib import Path
import zipfile
import numpy as np
from scipy import signal, ndimage
import soundfile as sf

RATE = 48000
def frames(t):
    return round(t*RATE)

D = 209/24
N = 1865*(RATE//24)

def morning(points):
    return [(at+D, value) for at,value in points]
T = np.arange(N, dtype='f')/RATE
rng = np.random.default_rng(91377)
music, location, spot, words = [np.zeros((N,2),'f') for _ in range(4)]
clips = {}

def gain(db):
    return 10**(db/20)

def keep(x):
    return x/np.maximum(np.max(np.abs(x)),.00000001)

def eq(x,lo=0,hi=0,order=2):
    if lo or hi:
        band=lo and hi
        sos=signal.butter(order,[lo,hi] if band else lo or hi,
            btype='bandpass' if band else ('highpass' if lo else 'lowpass'),
            fs=RATE,output='sos')
        return signal.sosfilt(sos,x,axis=0).astype('f')
    return x

def env(t,points):
    return np.interp(t,*zip(*points)).astype('f')

def fade(x,front,end):
    if front:
        k=min(len(x),frames(front))
        x[:k]*=(.5-.5*np.cos(np.linspace(0,np.pi,k))).reshape([-1]+[1]*(x.ndim-1))
    if end:
        k=min(len(x),frames(end))
        x[-k:]*=(.5+.5*np.cos(np.linspace(0,np.pi,k))).reshape([-1]+[1]*(x.ndim-1))
    return x

def decode(blob):
    pcm,hz=sf.read(io.BytesIO(blob),dtype='float32',always_2d=True)
    if hz!=RATE:
        d=math.gcd(hz,RATE)
        pcm=signal.resample_poly(pcm,RATE//d,hz//d,axis=0)
    return pcm

def bank(path):
    for group in json.loads(Path('scripts/audio/foundry.json').read_text()):
        for logo in group['samples']:
            raw=(path/logo['name']).read_bytes()
            if hashlib.sha256(raw).hexdigest()!=logo['sha256']:
                raise ValueError(logo['name']+' changed')
            archive=zipfile.ZipFile(io.BytesIO(raw)) if logo['name'].endswith('.zip') else None
            lines=[(a,b) for a,b,_ in logo['cuts']]
            if logo['name']=='cc1.zip':
                lines.extend((a,a+'.ogg') for a in
                    ['explosion','shot_01','glass_02','machine_01','bell_01',
                     'wooden_02','slam_01','metal_08','gong_01','tools_04'])
            for name,file in lines:
                pcm=decode(archive.read(file) if file else raw).mean(axis=1)
                if name not in ('motor','wind'):
                    pcm=pcm[max(0,np.argmax(np.abs(pcm)>.045*np.max(np.abs(pcm)))-153):]
                clips[name]=keep(eq(pcm,28,18170))
    return clips

def send(bus,begin,x,db=0,pan=0,curve=None):
    i=frames(begin)
    a=max(0,-i)
    b=min(len(x),N-i)
    if a>=b:
        return
    if x.ndim==1:
        x=x[:,None]
    y=x[a:b]*gain(db)
    if curve:
        y*=env(T[i+a:i+b],curve)[:,None]
    if np.isscalar(pan):
        y=y*np.sqrt([1-pan,1+pan])
    else:
        p=env(T[i+a:i+b],pan)
        y=y*np.sqrt(np.column_stack([1-p,1+p]))
    bus[i+a:i+b]+=y

@lru_cache(maxsize=138)
def play(name,pitch,lo,hi):
    x=clips[name]
    if pitch!=1:
        x=signal.resample(x,round(len(x)/pitch)).astype('f')
    return keep(eq(x,lo,hi))

def hit(name,t,db=-17,pan=0,pitch=1,lo=42,hi=16100,slap=0,limit=0,bus=spot):
    x=play(name,pitch,lo,hi)
    if limit:
        x=x[:frames(limit)]
    x=fade(x.copy(),.0008,min(.067,len(x)/RATE*.26))
    send(bus,t,x,db,pan)
    if slap:
        dull=eq(x,165,3160)
        for delay,drop,side in [(.063,12,-.34),(.119,14,.56),(.182,17,.18),
                                (.273,21,-.71),(.43,26,.32),(.617,33,-.28)]:
            send(bus,t+delay*slap,dull,db-drop,side)

def pass_by(t,duration,db,curve,pan,rev,phase=0):
    # Smoothly varying speed, tyre noise and the Doppler fall of the engine
    # come from a rolling read head over a loop of an actual motor.
    sec=np.arange(frames(duration),dtype='f')/RATE
    x=clips['motor']
    idx=np.cumsum(env(sec,rev),dtype=np.float64)+phase*len(x)
    engine=np.interp(np.mod(idx,len(x)),np.arange(len(x)),x,period=len(x))
    grit=rng.normal(0,1,len(sec))
    body=keep(eq(engine,38,853))
    grind=keep(eq(grit,129,1667))*.38+keep(eq(grit,507,6616))*.16
    moving=fade(body+grind,.32,.42)
    send(location,t,moving,db,pan,curve)

def pressure(t,db,span=1.7,pan=0,head=86,tail=32):
    u=np.arange(frames(span))/RATE
    wave=np.sin(2*np.pi*(tail*u+.108*(head-tail)*(1-np.exp(-u/.108))))
    sub=eq(rng.normal(0,1,len(u)),25,109)
    send(spot,t,fade((wave+.67*keep(sub))*np.exp(-5.49*u/span),.019,.16),db,pan)

def wash(t,duration,db,hi,pan=0,low=105,slope=.73):
    x=eq(rng.normal(0,1,frames(duration)),low,hi)
    send(location,t,fade(keep(x),duration*slope,duration*(1-slope)),db,pan)

def music_edit():
    master=Path('vendor/radio/lindner.mp3').read_bytes()
    score=decode(master)
    def cue(source,start,end,db,edge,curve,tune=False):
        x=score[frames(source):frames(source)+frames(end-start)].copy()
        if tune:
            # Over the dial it is mono and bandwidth-limited. Move into the
            # wide field recording when we leave the shack.
            am=eq(x.mean(axis=1),213,3860,3)
            am=np.tanh(am*3.1)*.473
            k=env(T[frames(start):frames(start)+len(x)],
                [(3.62,0),(4.58,.52),(8.02,.62),(8.88,1)])
            x=k[:,None]*x+((1-k)*am)[:,None]
        send(music,start,fade(x,*edge),db,curve=curve)
    cue(13.178,1.13,19.18,-1.5,(.61,.149),
        [(1.18,.09),(2.21,1.18),(4.09,1.17),(4.79,.611),(8.44,.678),
         (8.87,.821),(10,.719),(12.35,.871),(13.41,.73),(16.51,.69),(18.2,.681),(19.18,.892)],True)
    # Let the report and the passing cab occupy the cut into Sweetwater.
    cue(102.98,20.28,32.14,-4.2,(1.03,.79),
        [(20.3,.8),(21.39,1.03),(22.13,.58),(24.31,.61),(25.03,.52),
         (29.56,.73),(31.28,1.04),(32.01,.54)])
    cue(74.01,30.59,47.61,-5.5,(1.62,1.42),
        [(30.58,.72),(33.53,.607),(37.05,.459),(39.19,.711),
         (40.22,.586),(44.51,.55),(46.85,.829)])
    # The track falls away before the sight settles. Bring the orchestra
    # back under the exchange, and carry it across the change of day.
    cue(124.12,56.16,64.72,-5.681,(2.36,.648),
        [(56.16,.375),(57.49,.88),(59.317,.731),(60.891,.856),(62.19,.743),(64.72,.241)])
    cue(131.85,55.18+D,68.81+D,-2.11,(1.33,.88),
        morning([(55.23,.72),(56.14,.66),(58.22,.46),(60.85,.797),(61.42,.431),
         (63.648,.47),(64.124,1.16),(66.839,1.08),(68.75,.41)]))

def room_tone():
    # Two wind beds at different speeds, with independent gusts across
    # the cut, under the engine noise and behind the flags.
    levels=[(0,.082),(4,.17),(8.4,.18),(8.98,.57),(12.76,.65),(13.6,.8),
            (16.99,.91),(19.07,.51),(19.32,.17),(21.26,.08),(21.76,.51),
            (23.68,.269),(24.47,.19),(25.99,.071),(28.19,.262),(30.87,.344),(32.39,.14),
            (34.33,.04),(36.23,.083),(38.61,.31),(39.89,.457),(43.71,.67),(46.88,.487),
            (47.342,.105),(49.74,.116),(50.47,.526),(52.34,.38),(55.44,.276),(58.8,.169),
            (61.34,.062)]+morning([(55.31,.14),(56.16,.51),(61.15,.41),(63.72,.28),(64.6,.91),(68.69,0)])
    wind=clips['wind']
    for n in range(20):
        pitch=.65+.314*rng.random()
        d=frames(6.71)
        line=np.interp(np.mod(.347*len(wind)*n+np.arange(d)*pitch,len(wind)),np.arange(len(wind)),wind)
        send(location,-1.47+n*4.22,fade(eq(line,77,4200),1.31,1.15),
             -19,.57 if n%2==0 else -.36,levels)
    # Receiver supply and the squeal of finding the frequency.
    t=T[:frames(8.99)]
    hum=(.227*np.sin(2*np.pi*60*t)+.57*np.sin(2*np.pi*120*t)+
        .116*np.sin(2*np.pi*240*t)+.048*np.sin(2*np.pi*360*t))
    send(location,0,fade(hum,.251,.561),-37,-.13)
    noise=eq(rng.normal(0,1,len(t)),439,6870)
    send(location,0,keep(noise),-17.8,-.12,
         [(0,0),(.096,.09),(.193,.61),(.221,.269),(.53,.54),(.66,.24),
          (1.11,.87),(1.21,.26),(1.44,.74),(1.645,.112),(1.826,.51),
          (2.08,.057),(2.461,.118),(2.682,.053),(4.63,.036),(8.67,.006),(8.985,0)])
    for at,d,start,stop in [(.713,.41,430,1217),(1.46,.357,1862,520),(2.34,.204,819,448)]:
        buzz=signal.chirp(np.arange(frames(d))/RATE,start,d,stop,method='quadratic')
        send(location,at,fade(buzz,.082,.165),-40.3,-.26)
    for name,t,db,p in [('switch',.097,-14,.79),('thud',.109,-16.4,.74),
                         ('pawl',.57,-19,.62),('key',.88,-21,.95),('key',1.07,-23,1.03),
                         ('slider',1.21,-24,.631),('pawl',1.49,-26,.89),('key',1.752,-24,.96),
                         ('key',2.14,-19,.73),('switch',2.37,-21,.62),('key',3.13,-19,.74),
                         ('coin',4.773,-28,1.144),('chain',5.691,-32.4,1.309),('coin',7.637,-31.7,1.21)]:
        hit(name,t,db,-.23 if t<4 else .43,p)

def travel():
    pass_by(4.279,4.776,-23.6,[(4.3,.4),(4.91,.921),(7.48,.694),(8.66,.816),(8.98,0)],
            -.114,[(0,.33),(2.22,.381),(4.6,.361)])
    hit('wooden_02',6.683,-32.61,.27,.578,hi=2251,limit=.304)
    pass_by(7.919,5.78,-16.5,[(7.9,.08),(9.46,.23),(11.34,.48),(12.52,.78),(13.07,.59),(13.63,.14)],
            [(8,-.24),(11,.043),(13.3,.64)],[(0,.411),(4.82,.58),(5.6,.39)])
    for a in range(6):
        pos=11.64+.55*a
        pass_by(pos,5.79,-22.1-.3*a,
            [(pos,.12),(pos+1.57,.79),(pos+3.71,.47),(17.12,.21),(17.39,.046),(18.9,.08),(20.77,.21)],
            [(pos,.31),(pos+3.15,-.35)],[(0,.34+a*.027),(3.2,.578-a*.019),(5.7,.324)],a*.314)
    for t in [12.79,13.91,14.38,15.86]:
        hit('hammer',t,-29.7,rng.uniform(-.45,.65),.49+(.22*rng.random()),hi=1447)
    wash(12.316,1.162,-18,410,.52,58)
    wash(16.37,1.31,-17.1,1957,-.42,69)
    hit('cloth',17.251,-24,.32,.79)
    hit('lock',17.824,-21,.46,.879)
    hit('switch',18.258,-24.13,.39,.761,hi=4507)
    hit('key',18.629,-16.4,.352,.57)
    pass_by(17.987,4.14,-9.76,[(18,.083),(19.29,.37),(19.69,1),(20.83,.71),(21.72,.18)],
            [(18,-.44),(19.328,-.28),(20.39,.76),(21.89,.53)],
            [(0,.519),(1.91,.691),(2.47,.402),(3.91,.337)],.27)
    at=(420+40)/24
    hit('rifle',at,-7.34,.312,.79,slap=2.19,limit=.461)
    hit('shot_01',at+.007,-8.871,.381,.63,slap=1.79,limit=.251)
    hit('metal_08',at+.129,-18.33,-.439,1.531,lo=686,limit=.207)
    wash(at-.018,.326,-14.1,3406,.26,241,.072)
    wash(at-.021,.517,-13.6,615,.31,104,.066)
    pressure(at+.009,-12.41,1.087,.14,163)
    for j,d in enumerate([.124,.394,.707,1.138,1.241]):
        t=465/24+d
        pan=[-.41,-.71,-.89,.27,.17][j]
        hit('rifle',t,-17.74+.84*j,pan,.83+.096*j,hi=6940,slap=1.46,limit=.321)
        hit('gravel',t+.011,-18.25,pan,.713,lo=171)
        hit('metal_08',t+.025,-19.41,pan,1.44-j*.17,lo=679,limit=.33)
    wash(19.52,1.443,-14.61,2796,.63,81)
    hit('explosion',20.566,-6.84,-.38,.519,slap=1.57)
    hit('explosion',20.609,-11.31,.12,.39,hi=1773,slap=1.63)
    pressure(20.559,-7.677,2.71,-.191,91)
    wash(20.553,1.344,-8.87,557,-.23,51,.061)
    wash(20.56,1.041,-10.64,3663,.14,127,.049)
    wash(20.619,1.695,-9.137,413,.36,64,.074)
    hit('glass_02',20.67,-18.52,.24,.74,slap=.85)
    hit('slam',21.072,-19.812,.74,.47,hi=1857)
    wash(20.73,1.527,-16.28,570,.02,61,.28)

def roadside():
    # Contact frames are measured on the tumbling star. Use the same
    # material throughout, with less of the room on every little bounce.
    for at,db,pitch in [(22.422,-15.1,.868),(22.461,-23,1.096),(22.957,-22,1.317),(23.239,-29,1.611)]:
        hit('coin',at,db,.124,pitch,slap=.447,limit=.397)
        hit('gravel',at+.008,db-4.873,.27,pitch*.877,hi=3214,limit=.177)
    hit('metal_08',22.436,-23.1,.124,1.241,limit=1.419,slap=.69)
    hit('chain',23.228,-32.716,.21,1.718,hi=3579,limit=.282)
    # The leaf, understorey, and a branch moving in front of the eye.
    for at,db,side,p in [(24.197,-25,-.617,.537),(24.711,-29,.291,.701),
                          (26.733,-26,.441,.497),(28.516,-27,-.44,.391),
                          (29.417,-28,.32,.716),(30.183,-29,-.54,.46),(31.489,-24,.26,.649),
                          (31.933,-22,-.41,.732),(32.206,-29,.146,.885)]:
        hit('cloth',at,db,side,p,lo=315,hi=7951,slap=.427)
    hit('key',25.771,-28,-.04,1.327,hi=2487,limit=.129,slap=.562)
    hit('wooden_02',25.783,-23.87,-.138,1.556,hi=1207,limit=.114,slap=.861)
    hit('door',27.191,-29.1,.21,.433,hi=572,lo=59,slap=2.178)
    hit('cloth',33.289,-27,-.083,1.252,limit=.162)
    # The other eye. A relay, a motor catching and a sliding gate.
    hit('switch',34.314,-20.2,.018,.814)
    hit('slider',34.341,-22.3,-.116,.781,slap=.541)
    hit('motor',34.31,-19.71,.173,1.248,hi=1543,slap=.49,limit=2.02)
    hit('machine_01',35.54,-19.3,-.219,.573,hi=2154,slap=1.362)
    hit('door',36.222,-17.544,.41,.391,hi=1789,slap=1.311)
    hit('slam',36.284,-18.416,-.13,.591,hi=1133)
    hit('chain',36.687,-24,.518,.484,slap=1.238)
    for i in range(10):
        foot=36.667+.48*i
        for k in range(3):
            p=(k-1)*.531
            t=foot+.044*k+.033*rng.random()
            hit('left' if i%2 else 'right',t,-22.37-.57*k,p,.626+.043*k,hi=1552,slap=.353)
            hit('armor',t+.038,-28.67-1.641*k,p,.571+.052*k,hi=4759)
    hit('cloth',39.341,-21.27,-.437,.711)
    hit('slider',40.274,-26.142,.27,.611,hi=2174)
    # Heavy running footfalls. The rifle settles. Pull almost everything
    # out of the mix for the cut to the slit in the helmet.
    for j,t in enumerate([41.514,41.971,42.425,42.889,43.363,43.821]):
        pan=(-1)**j*.28
        hit('hammer',t,-15.666-.826*j,pan,.491+.028*(j%3),hi=1498)
        hit('thud',t+.021,-16.22-.327*j,pan,.61+.048*j,slap=1.31)
        hit('armor',t+.066,-16.784-.373*j,pan,.923-.04*j,slap=.704)
    hit('slider',43.977,-17.219,.176,.537,slap=.431)
    hit('lock',44.388,-14.841,.133,.776,slap=.73)
    hit('chain',44.583,-23.046,.026,.976,limit=.371)
    for i in range(5):
        at=44.938+.532*i
        hit('gravel',at,-30.667+.618*i,.056,.79,hi=1392)
        hit('left' if i%2 else 'right',at,-27.63+.718*i,-.164,.692,hi=1962)
    hit('metal_08',47.292,-24.628,.212,.557,limit=.28)
    hit('key',48.111,-21.416,0,.693,hi=4305)
    hit('cloth',49.787,-21.73,.226,.612)
    for i,at in enumerate([50.164,50.816,51.483,52.164,52.933]):
        hit('right' if i%2 else 'left',at,-17.51,-.258,.658,hi=1973)
        hit('gravel',at+.071,-21.4,.243,.71,hi=3274)
        hit('cloth',at+.193,-24.816,.163,.477)
    hit('chain',52.938,-25.468,-.29,.617,hi=4197)
    hit('cloth',53.548,-20.836,.141,.862)
    hit('switch',55.466,-19.231,-.02,.758)
    hit('slider',55.728,-19.777,.152,.517)
    hit('armor',56.446,-16.64,.08,.757,slap=.74)
    hit('latch',57.116,-17.43,.051,.617,hi=2564)
    # Same small ring as the one on the road, this time in a glove.
    hit('cloth',58.078,-20.777,-.12,.587)
    hit('coin',59.51,-22.544,.03,.868,hi=6818,limit=.519)
    hit('cloth',60.018,-24.883,.179,.776)
    hit('chain',60.43,-27.34,.17,1.251,limit=.37)
    hit('coin',61.681,-27.97,.114,1.144)
    hit('chain',63.184,-32.2,-.07,1.329,hi=6134,limit=.409)

def dawn():
    for at,pan in [(55.962+D,-.548),(57.417+D,.37)]:
        hit('starter',at,-17.32,pan,.717 if pan<0 else .839,hi=3571)
        hit('switch',at-.028,-18,pan,.748)
        wash(at-.16,1.65,-22,2135,pan,151,.47)
    pass_by(57.24+D,7.792,-16,morning([(57,.34),(60.346,.679),(61.514,.43),(63.468,.29),(64.516,1.11)]),
        morning([(57,-.58),(60,.33),(63.16,-.224),(64.511,.61)]),[(0,.32),(2.87,.497),(4.019,.439),(7.45,.72)])
    pass_by(58.83+D,6.341,-20,morning([(58.79,.74),(61.48,.43),(63.52,.34),(64.595,.863)]),
        morning([(58,.66),(60,-.243),(64.9,.17)]),[(0,.31),(1.51,.461),(3.38,.517),(7.362,.648)])
    hit('hammer',60.658+D,-22.6,-.27,.591,slap=1.11)
    wash(63.612+D,1.271,-12.6,3617,.42,46,.682)
    hit('slam_01',64.455+D,-10.12,0,.351,slap=2.028)
    hit('gong_01',64.48+D,-16.37,-.41,.53,slap=1.37)
    pressure(64.44+D,-9.19,2.462,.067,107)
    hit('ring',64.537+D,-17.4,.51,.501,slap=1.774)
    hit('switch',68.574+D,-17.6,-.019,.49)
    hit('thud',68.617+D,-19.8,.02,.677)

def log(x):
    return 20*np.log10(max(1.e-8,x))

def dialogue(path):
    vocal=decode(path.read_bytes()).mean(axis=1)
    if abs(len(vocal)-frames(61))>RATE//2:
        raise ValueError('Read the 61 s dispatch with the breaks in reel.mjs')
    # Tighten the pause after the first sentence and let the consonants
    # of "Sweetwater" land before the tanker goes up. Source is unaltered.
    line=fade(vocal[frames(8.739):frames(16.914)].copy(),.055,.1)
    vocal[frames(8.19):frames(17.11)]=0
    vocal[frames(8.29):frames(8.29)+len(line)]=line
    vocal[frames(17.11):frames(42.85)]=0
    x=keep(eq(vocal,73,14891))
    # Intelligibility in small speakers, controlled proximity and soft edges.
    x+=.293*eq(x,1265,4048,1)-.118*eq(x,103,257)
    peak=ndimage.maximum_filter1d(np.abs(x),frames(.103))
    coefficient=np.minimum(1,(np.maximum(peak,.187)/.266)**(-.43))
    x*=ndimage.uniform_filter1d(coefficient,frames(.033))
    x=np.tanh(x*1.229)
    narrow=eq(x,203,4835,2)
    x=.77*x+.32*narrow
    x=keep(fade(x,.179,.307))
    # Cut only in pauses. Leave the wreck, the leaf, and the encounter
    # for the audience. The dispatch picks up as the eye shifts.
    for a,b,at in [(0,17.11,4.25),(42.85,51.24,33.04),(51.57,61,4.25+51.57+D)]:
        take=slice(frames(a),frames(b))
        send(words,at,fade(x[take].copy(),.016,.068),-5.012,
             curve=[(0,1),(17,.99),(18.72,1.18),(20.62,1.21),(21.37,1),(33.09,1.063),
                    (41.24,1)]+morning([(55.66,1),(56.1,1.09),(62.5,1.04),(68,1)]))
        for dt,db,p in [(.019,-29,-.73),(.046,-32,.651),(.132,-39,.454),(.228,-42,-.554)]:
            send(words,at+dt,fade(narrow[take].copy(),.018,.057),db,p)

def score(path):
    # Side chain the instrumental enough for the voice to carry, leaving
    # the key transients of the gun, truck and lock clear of the duck.
    print('Dry peaks',[(round(log(np.max(np.abs(x))),2)) for x in (music,location,spot,words)],flush=True)
    rms=ndimage.uniform_filter1d(np.abs(words[:,0]),frames(.079))
    duck=np.minimum(1,rms/.021)
    hold=ndimage.maximum_filter1d(duck,frames(.19))
    z=ndimage.uniform_filter1d(hold,frames(.142))
    fx=location*(1-.345*z[:,None])+spot*(1-.23*z[:,None])
    # Keep the lower weight of the passing wheels, leave a narrow window
    # for the place name, then let the detonation through at full level.
    i,j=frames(18.87),frames(20.555)
    window=env(T[i:j],[(18.87,1),(19.087,.947),(19.204,1),(19.33,.571),(19.77,.32),
                       (20.352,.22),(20.545,1)])[:,None]
    warmth=eq(fx[i:j],32,617)
    fx[i:j]=window*fx[i:j]+(1-window)*warmth*.57
    mix=music*(1-.331*z[:,None])+fx+words
    mix=eq(mix*gain(1.45),28,18200)
    # Stereo-linked peak limiter with lookahead. The delivery encode has
    # additional true-peak margin. Use the dry master as a musical reference.
    ceiling=gain(-2.35)
    control=np.max(np.abs(mix),axis=1)
    apex=ndimage.maximum_filter1d(control,frames(.051))
    ceiling_gain=np.minimum(1,ceiling/np.maximum(apex,.0001))
    ceiling_gain=ndimage.uniform_filter1d(ceiling_gain,frames(.019))
    mix=fade(mix*ceiling_gain[:,None],.022,.149)
    print('Output, dBFS',round(log(np.max(np.abs(mix))),2),
          'RMS',round(log(np.sqrt(np.mean(mix*mix))),2),'dBFS',flush=True)
    assert np.max(np.abs(mix))<1 and np.all(np.isfinite(mix))
    sf.write(path,mix,RATE,subtype='PCM_24')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--cache',type=Path,default=Path('.work/foundry'))
    p.add_argument('--voice',type=Path)
    p.add_argument('--out',type=Path,required=True)
    args=p.parse_args()
    bank(args.cache)
    music_edit()
    room_tone()
    travel()
    roadside()
    dawn()
    if args.voice:
        dialogue(args.voice)
    score(args.out)
