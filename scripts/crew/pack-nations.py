"""Build separate, ordinary ZIP archives for the two starting bands per nation."""
import hashlib
import json
from pathlib import Path
import sys
import zipfile

source, target = (Path(value) for value in sys.argv[1:3])
target.mkdir(exist_ok=True, parents=True)
data = json.loads((source/'index.json').read_text())
assert len(data['nations']) == 39
catalog = []
for code, nation in data['nations'].items():
    path = target / (code+'.zip')
    entries = nation['bands']
    assert len(entries) == 2
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for entry in entries:
            model = source / entry['file']
            assert hashlib.sha256(model.read_bytes()).hexdigest() == entry['sha256']
            archive.write(model, model.name)
        archive.writestr('Band roster.json', json.dumps(nation, indent=2, ensure_ascii=False)+'\n')
    with zipfile.ZipFile(path) as archive:
        assert archive.testzip() is None
    catalog.append(dict(nation=nation['nation'], archive=path.name, size=path.stat().st_size,
                        sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
(target/'packs.json').write_text(json.dumps(catalog, indent=2, ensure_ascii=False)+'\n')
print(len(catalog), 'archives.', sum(item['size'] for item in catalog), 'bytes.')
