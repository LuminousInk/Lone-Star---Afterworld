"""Re-master the historical and licensed recordings for the Texas receiver.

Run at the repository root with Python 3, NumPy, SciPy, FFmpeg + libmp3lame.
Use --fetch only when preparing the project. The game and normal build
never fetch assets. Source hashes refer to the identified original transfers.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess as sp
import urllib.request

import numpy as np
from scipy import ndimage, signal

RATE = 24000
TARGET = -17.5
INDEX = json.loads(Path('scripts/audio/discs.json').read_text())


def sha(blob):
    return hashlib.sha256(blob).hexdigest()


def run(*args, data=None, log=False):
    done = sp.run(['ffmpeg', '-hide_banner', '-loglevel', 'info' if log else 'error',
                   '-nostdin', '-threads', '1', '-filter_threads', '1', *args],
                  capture_output=True, input=data, check=True)
    return done.stderr.decode() if log else done.stdout


def measure(*source, data=None):
    # EBU R128 I and 4x oversampled true peak on the *decoded* result.
    log = run(*source, '-af', 'ebur128=peak=true', '-f', 'null', '-',
              data=data, log=True).split('Summary:')[-1]
    return tuple(float(re.search(field+r':\s*([-\d.]+)', log)[1]) for field in ('I', 'Peak', 'LRA'))


def shellac(x):
    # Dampen the rare, very short groove clicks without gating the room tone.
    delta = np.abs(np.diff(x, n=2, prepend=x[:2]))
    power = ndimage.uniform_filter1d(np.minimum(delta, np.percentile(delta, 99.8))**2, 1501)
    ticks = delta > np.maximum(.012*np.std(x), 8.4*np.sqrt(np.maximum(0, power)))
    bad = ndimage.maximum_filter1d(ticks, 5, origin=-1)
    good = np.flatnonzero(~bad)
    x[bad] = np.interp(np.flatnonzero(bad), good, x[good])

    # Acoustically recorded voices only occupy part of the MP3 bandwidth.
    # Keep the shellac noise under the performance, avoiding sharp spectral holes.
    sos = signal.butter(3, [96, 5100], btype='bandpass', fs=RATE, output='sos')
    x = signal.sosfiltfilt(sos, x).astype('f')
    f, _, bins = signal.stft(x, fs=RATE, nperseg=768, noverlap=576)
    magnitude = np.abs(bins)
    floor = np.percentile(magnitude[:, ::3], 12, axis=1).astype('f')
    noise = ndimage.gaussian_filter1d(floor, 1.1)
    strength = np.interp(f, [100, 350, 2200, 4900], [.40, .29, .47, .59]).astype('f')
    ratio = magnitude/(noise[:, None]*3.4+1e-7)
    gain = 1-strength[:, None]/(1+ratio**2)
    bins *= ndimage.gaussian_filter(gain, [1.5, 1.8])
    _, x = signal.istft(bins, fs=RATE, nperseg=768, noverlap=576)
    return x


def limit(x, hz, channels):
    # Reactive gain with 6 ms lookahead and a relaxed return, never a hard clip.
    peak = ndimage.maximum_filter1d(np.max(np.abs(x.reshape(-1, channels)), axis=1), 2*round(hz*.006)+1)
    target = np.minimum(1, .64/(peak+1e-9))
    release = np.exp(-1/(.074*hz))
    gain = 1 - signal.lfilter([1-release], [1, -release], 1-target)
    gain = np.minimum(gain, target)
    return (x*ndimage.uniform_filter1d(gain, round(.0071*hz)).repeat(channels)).astype('<f')


def master(record, args):
    id = record['id']
    src = args.cache/('jukebox-'+id+Path(record['source']).suffix)
    if not src.exists() and args.fetch:
        args.cache.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(record['source'], timeout=90) as response:
            blob = response.read(16*1024*1024)
        if sha(blob) != record['sha256']:
            raise ValueError(f'Transfer changed, inspect the source for {id}')
        src.write_bytes(blob)
    if sha(src.read_bytes()) != record['sha256']:
        raise ValueError('Wrong transfer for '+str(id))

    modern = record['license'].startswith('CC BY')
    hz = 32000 if modern else RATE
    bit_rate = 96 if modern else 40
    channels = 2 if modern else 1
    fmt = ['-f', 'f32le', '-ar', str(hz), '-ac', str(channels)]
    raw = run('-i', str(src), *fmt, '-')
    x = np.frombuffer(raw, dtype='<f').copy()
    waveform = x if modern else shellac(x)[:len(x)]
    ramp = np.sin(np.linspace(0, np.pi/2, int(.29*hz*channels)))**2
    waveform[:len(ramp)] *= ramp
    waveform[-len(ramp):] *= ramp[::-1]
    loudness, _, _ = measure(*fmt, '-i', '-', data=waveform.tobytes())
    gain = 10**((TARGET-loudness)/20)
    for _ in range(3):
        ready = limit(waveform*gain, hz, channels)
        file = run(*fmt, '-i', '-', '-c:a', 'libmp3lame', '-b:a', str(bit_rate)+'k',
                   '-compression_level', '0', '-write_xing', '0', '-map_metadata', '-1',
                   '-id3v2_version', '0', '-f', 'mp3', '-', data=ready.tobytes())
        level, peak, span = measure('-f', 'mp3', '-i', '-', data=file)
        if abs(TARGET-level) <= .4:
            break
        gain *= 10**((TARGET-level)/20)
    if abs(TARGET-level) > .6 or peak > -2:
        raise ValueError(f'Level check failed {id}: {level} LUFS, {peak} dBTP')
    (args.output/f'{id}.mp3').write_bytes(file)
    duration = len(run('-f', 'mp3', '-i', '-', *fmt, '-', data=file))/(hz*channels*4)
    assert 0 <= duration-len(x)/(hz*channels) < .15
    print(id, record['title'], round(duration, 3), level, peak, 'dBTP', flush=True)
    return dict(id=id, kbps=bit_rate, seconds=round(duration, 3), integratedLUFS=level, truePeakDBTP=peak,
                rangeLU=span, bytes=len(file), sha256=sha(file))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, default=Path('.work/discs'))
    parser.add_argument('--output', type=Path, default=Path('vendor/radio'))
    parser.add_argument('--fetch', action='store_true')
    parser.add_argument('--only', type=str, choices=[r['id'] for r in INDEX])
    opts = parser.parse_args()
    opts.output.mkdir(exist_ok=True, parents=True)
    results = [master(record, opts) for record in INDEX if not opts.only or record['id'] == opts.only]
    if not opts.only:
        (opts.output/'levels.json').write_text(json.dumps(results, indent=2)+'\n')
