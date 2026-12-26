"""Run from any directory with Python 3.9+. Index the archived binary glTF files."""
from pathlib import Path
import json, struct, hashlib, csv
root=Path(__file__).resolve().parent
with (root/'models.csv').open('w',newline='') as out:
 w=csv.writer(out,lineterminator='\n')
 w.writerow('file bytes meshes skins images animations clip_names sha256'.split())
 for p in sorted(root.rglob('*.glb')):
  b=p.read_bytes()
  magic,v,total,n,t=struct.unpack_from('<4sIII4s',b)
  assert (magic,v,total,t)==(b'glTF',2,len(b),b'JSON'),p
  j=json.loads(b[20:20+n])
  size,kind=struct.unpack_from('<I4s',b,20+n)
  assert size+n+28==total and kind==b'BIN\0' and j['meshes'],p
  assert all('uri' not in x or x['uri'].startswith('data:') for k in ('buffers','images') for x in j.get(k,[])),p
  assert all(x.get('byteOffset',0)+x['byteLength']<=size for x in j['bufferViews']),p
  w.writerow([p.relative_to(root),total,*[len(j.get(k,[])) for k in ('meshes','skins','images','animations')],' | '.join(a.get('name','') for a in j.get('animations',[])),hashlib.sha256(b).hexdigest()])
