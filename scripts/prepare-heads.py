"""Rebuild three compact adult head sculpts from MakeHuman's public-domain
hm08 base and shape targets. Input is a directory of original OBJ + targets.
The game uses only the derived head and never needs Python or the inputs.
https://raw.githubusercontent.com/makehumancommunity/makehuman/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/
3dobjs/base.obj and targets/macrodetails/<target>.target
"""
from pathlib import Path
import numpy as np
from collections import defaultdict
import sys,struct
root=Path(sys.argv[1])
points=[]
groups=defaultdict(list)
for line in (root / 'base.obj').read_text().splitlines():
    a=line.split()
    if not a:continue
    if a[0]=='v':points.append([float(v) for v in a[1:]])
    if a[0]=='g':group=a[1]
    if a[0]=='f':groups[group].append([int(v.split('/')[0])-1 for v in a[1:]])
P=np.array(points)
quads=np.array(groups['body'])
quads=quads[P[quads,1].min(axis=1)>5.77]
vertices,local=np.unique(quads,return_inverse=True)
faces=local.reshape(-1,4)[:,[0,1,2,0,2,3]].astype('<u2')
profiles=[
    {'asian-female-young':.22,'african-female-young':.24,'caucasian-female-young':.54},
    {'asian-male-young':.14,'african-male-young':.26,'caucasian-male-young':.29,'caucasian-male-old':.31},
    {'asian-male-young':.22,'african-male-young':.26,'caucasian-male-old':.52}
]
out=bytearray(struct.pack('<HHHH',len(vertices),len(faces)*6,len(profiles),0))
for n,profile in enumerate(profiles):
    Q=P.copy()
    for key,amount in profile.items():
        with (root/(key+'.target')).open() as f:
            data=np.loadtxt(f)
        Q[data[:,0].astype(int)]+=data[:,1:]*amount
    eye=Q[np.unique(groups['joint-l-eye'])].mean(0)
    q=(Q[vertices]-[0,eye[1],eye[2]])*.108
    # Reference the same centerline over the upper spine for all meshes.
    q[:,2]+=.073
    q[:,0]*=.033/(eye[0]*.108)
    if n==2:
        # Heavy jaw, pronounced cheekbones and orbital ridge for the mutant.
        x,y,z=q.T
        q[:,0]*=1.12+.34*np.clip(-y/.105,0,1)
        q[:,2]+=.017*np.exp(-((y-.022)/.017)**2)*np.clip(z/.08,0,1)+.019*np.clip(-y/.10,0,1)
    encoded=np.round(q*100000)
    assert np.abs(encoded).max()<32767
    out+=encoded.astype('<i2').tobytes()
    print('bounds',q.min(axis=0).round(4),q.max(axis=0).round(4),'eye',eye.round(3))
    for y in [-.071,-.05,-.035,-.02,0,.01,.02,.032,.044,.055,.08,.11]:
        z=[q[(np.abs(q[:,1]-y)<.008)&(np.abs(q[:,0]-x)<.011),2].max(initial=-.2) for x in [.0,.015,.035,.055,.069,.078]]
        print('%.3f'%y,np.round(z,3))
out+=faces.tobytes()
Path('vendor/survivor-heads.bin').write_bytes(out)
print(len(vertices),'vertices',len(faces)*2,'triangles',len(out),'bytes')
