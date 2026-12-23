"""Package new field portraits and validate all released copies against the source GLBs.

python3 scripts/crew/pack-studio.py .work/frontier/verify/armor-glb /path/to/models power-armor
"""
from hashlib import sha256
from pathlib import Path
import argparse
import json
import shutil
import subprocess
import zipfile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', type=Path)
parser.add_argument('destination', type=Path)
parser.add_argument('pack')
args = parser.parse_args()
root, models, pack = args.source, args.destination, args.pack
models.mkdir(parents=True, exist_ok=True)


def digest(file):
    return sha256(file.read_bytes()).hexdigest()


def read(relative):
    return json.loads((root / relative).read_text())


def copy(src):
    dst = models / src.name
    shutil.copyfile(src, dst)
    assert digest(dst) == digest(src)
    return dst


def deliver(stem, sources):
    file = models / (stem + '.zip')
    with zipfile.ZipFile(file, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=5) as archive:
        for item in sources:
            archive.write(item, item.name)
        archive.writestr('SHA256SUMS.txt', ''.join(digest(p)+'  '+p.name+'\n' for p in sources))
    with zipfile.ZipFile(file) as archive:
        assert not archive.testzip()
        for p in sources:
            assert sha256(archive.read(p.name)).hexdigest() == digest(p)
    return dict(name=file.name, bytes=file.stat().st_size, sha256=digest(file))


crew = read('crew.json')
report = read('animation.json')
checks = {Path(name).name: issues for name, issues in read('validation.json').items()}
roundtrips = {m['file']: m for m in report['models']}
poses = read('poses.json')
result = dict(pack=pack, blender=report['blender'], records=[])
all_files = []
assert len(crew) == len(checks) == len(roundtrips)
for row in crew:
    name = row['file']
    stem = Path(name).stem
    source = root / name
    assert source.stat().st_size == row['bytes'] and digest(source) == row['sha256']
    issues = checks[name]
    assert not issues['errors'] and not issues['warnings']
    rig = roundtrips[name]
    data = read('gallery/'+stem+'.json')
    assert data['bones'] == rig['bones'] == row['joints']
    assert data['restored_error_m'] < 0.0001
    assert set(rig['clips']) == {'Watch', 'March'}
    pose = poses['models'][stem]
    assert pose['inspection']['joints'] == rig['bones']
    for detail in ('inspection', 'map'):
        assert set(pose[detail]['clips']) == {'Watch', 'March'}
        assert all(c['loop'] and c['maxSupportGap'] < .11 and c['minHeight'] > -.015
                   for c in pose[detail]['clips'].values())
    for clip in rig['clips'].values():
        assert clip['seam'] < .0002 and clip['change'] > .002
    glb = copy(source)
    blend = copy(root / 'gallery' / (stem+'.blend'))
    png = copy(root / 'gallery' / (stem+'.png'))
    jpg = models / (stem+'.jpg')
    subprocess.run(['convert', str(png), '-resize', '860x1160>', '-quality', '93', str(jpg)], check=True)
    package = deliver(stem, [glb, blend, jpg])
    print(stem, package['bytes'], 'bytes', data['bones'], 'joints', flush=True)
    all_files.append(glb)
    result['records'].append(dict(model=row, gltf=issues, animation=rig['clips'], poses=pose,
        restored_error_m=data['restored_error_m'], preview=digest(jpg),
        blend=digest(blend), package=package))
result['archive'] = deliver(pack, all_files)
(models / (pack+'.json')).write_text(json.dumps(result, indent=2, ensure_ascii=False)+'\n')
print(result['archive'])
