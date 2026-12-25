"""Prepare the recorded half of each desk effect, using soundfile, NumPy and SciPy.
Example: python scripts/audio/foundry.py --fetch
Never extracts source archives. Read, hash and decode selected members in memory.
"""
import argparse
from base64 import b64encode
from hashlib import sha256
from io import BytesIO
import json
import math
from pathlib import Path
import urllib.request
import zipfile

import numpy as np
from scipy import signal
import soundfile

def cut(blob, member, key, duration):
    if member:
        with zipfile.ZipFile(BytesIO(blob)) as z:
            assert z.getinfo(member).file_size < 16_000_000
            blob = z.read(member)
    pcm, fs = soundfile.read(BytesIO(blob), always_2d=True)
    hz = 12000 if key in ['motor','wind'] else 24000
    gcd = math.gcd(fs, hz)
    y = signal.resample_poly(pcm.mean(axis=1), hz//gcd, fs//gcd)
    y = signal.sosfiltfilt(signal.butter(2, 32, btype='high', fs=hz, output='sos'), y)
    start = 0 if key in ['motor','wind'] else max(0, np.argmax(np.abs(y)>.056*np.max(np.abs(y)))-int(.004*hz))
    y = y[start:start+int(hz*duration)]
    if key != 'motor':
        y[:16] *= np.linspace(0,1,16)
        tail = min(int(.028*hz),len(y)//3)
        y[-tail:] *= np.linspace(1,0,tail)
    y /= np.max(np.abs(y))
    # A-law style companding with exact digital silence and a signed byte.
    compressed = np.round(127*np.log1p(64*np.abs(y))/math.log(65))*np.sign(y)
    return hz, b64encode(compressed.astype('i1')).decode('ascii')

def run():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--fetch', action='store_true')
    p.add_argument('--cache', type=Path, default=Path('.work/foundry'))
    args = p.parse_args()
    library = {}
    for group in json.loads(Path('scripts/audio/foundry.json').read_text()):
        for f in group['samples']:
            path = args.cache/f['name']
            if args.fetch and not path.exists():
                args.cache.mkdir(parents=True,exist_ok=True)
                with urllib.request.urlopen(f['source'], timeout=120) as response:
                    content = response.read(24*1024*1024)
                assert sha256(content).hexdigest() == f['sha256']
                path.write_bytes(content)
            blob = path.read_bytes()
            if sha256(blob).hexdigest()!=f['sha256']:
                raise ValueError('Unexpected source '+f['name'])
            for key, member, duration in f['cuts']:
                assert key not in library
                library[key] = cut(blob, member, key, duration)
    dest = Path('vendor/contacts.mjs')
    dest.write_text('// CC0 recordings. See vendor/licenses/sound-effects.txt and scripts/audio/foundry.py.\nexport const cuts='+json.dumps(library,indent=2)+';\n')
    print(len(library),'recorded layers.',dest.stat().st_size,'bytes')

if __name__ == '__main__':
    run()
