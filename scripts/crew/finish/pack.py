"""Pack validated textured armatures with one shared copy of each map."""
from pathlib import Path
import argparse, json, hashlib, zipfile

def digest(data):
    return hashlib.sha256(data).hexdigest()

def verify(file, record):
    data=file.read_bytes()
    if len(data)!=record['bytes'] or digest(data)!=record['sha256']:
        raise ValueError('Checksum mismatch for '+str(file))
    return data

def pack(dest, label, members, maps, version):
    manifest={'validator':version,'models':[],'files':{}}
    guide=[
        'AFTERWORLD × OWB TEXAS   /   '+label.upper().replace('-',' '),
        '',
        'Extract the entire ZIP into an empty folder. In Blender, choose',
        'File > Import > glTF 2.0, then open any .gltf below. Keep its matching',
        '.bin file and the textures folder beside it. Use Material Preview or',
        'Rendered view to see the finish. Select the armature and switch clips',
        'in the Action Editor to see the character in motion.',
        '',
        'Each rig has the same geometry, skeleton and animation data as its',
        'standard export. The 1024 px metal, cloth and leather maps translate',
        'the game materials to glTF PBR. The live shaders also depend on the',
        'time of day and lighting. These editor assets are optional.',
        '',
        'Characters adapt the supplied illustrations with original geometry.',
        'Adult head shapes use the CC0 MakeHuman Community hm08 base. See',
        'THIRD_PARTY_NOTICES.md for art and data credits.',
        '',
    ]
    files={}
    for source, model in members:
        m=model['pbr']
        files[m['file']]=source/m['file'],m
        buf=m['data']
        files[buf['file']]=source/buf['file'],buf
        manifest['models'].append({k:v for k,v in model.items() if k!='pbr'})
        guide.append(m['file']+'   '+model.get('nation','Cast')+'   /   '+model['name'])
        info=json.loads(verify(source/m['file'],m))
        if info['buffers'][0]['uri']!=buf['file'] or len(info['skins'][0]['joints'])!=model['joints']:
            raise ValueError('Armature metadata mismatch for '+m['file'])
        for image in info['images']:
            name=image['uri']
            if not name.startswith('textures/') or name[9:] not in maps:
                raise ValueError('Missing PBR tile '+name)
            files[name]=source/name,maps[name[9:]]
    for extra in ('THIRD_PARTY_NOTICES.md','SOURCES.md'):
        data=Path(extra).read_bytes()
        files[extra]=Path(extra),dict(bytes=len(data),sha256=digest(data))
    guide=('\n'.join(guide)+'\n').encode()
    archive=dest/(label+'.zip')
    with zipfile.ZipFile(archive,'w') as z:
        def put(path, data, record=True):
            entry=zipfile.ZipInfo(path,date_time=(2026,12,23,0,0,0))
            entry.external_attr=0o100644<<16
            if record:manifest['files'][path]=digest(data)
            z.writestr(entry,data,compress_type=zipfile.ZIP_STORED if path.endswith('.png') else zipfile.ZIP_DEFLATED,compresslevel=4)
        put('OPEN-ME.txt',guide)
        for key,(file,record) in sorted(files.items()):
            put(key,verify(file,record))
        put('manifest.json',(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n').encode(),False)
    with zipfile.ZipFile(archive) as z:
        saved=json.loads(z.read('manifest.json'))
        if saved!=manifest or set(z.namelist())!=set(manifest['files'])|{'manifest.json'}:
            raise ValueError('Manifest discrepancy in '+label)
        for name,expected in saved['files'].items():
            if digest(z.read(name))!=expected:
                raise ValueError('Damaged archive member '+name)
    size=archive.stat().st_size
    with archive.open('rb') as f:
        h=hashlib.file_digest(f,'sha256').hexdigest()
    print(archive.name,len(members),'rigs',size,'bytes',h,flush=True)
    return dict(file=archive.name,models=len(members),bytes=size,sha256=h)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('issued',type=Path)
    parser.add_argument('out',type=Path)
    parser.add_argument('--maps',type=Path,default=Path('artifacts/frontier/finish/maps.json'))
    args=parser.parse_args()
    args.out.mkdir(parents=True,exist_ok=True)
    maps={v['file']:v for material in json.loads(args.maps.read_text())['materials'].values() for v in material['images'].values()}
    groups={}
    versions=set()
    for key,n in [('library',16),('uniforms',78)]:
        r=json.loads((args.issued/('validation-'+key+'.json')).read_text())
        versions.add(r['version'])
        if r['errors'] or r['warnings'] or len(r['models'])!=n:
            raise ValueError('Incomplete validation for '+key)
        groups[key]=[(args.issued/key,model) for model in r['models']]
    if len(versions)!=1:raise ValueError('Use one version of the glTF validator')
    gallery=groups['library']+groups['uniforms']
    def select(*ids):
        return [next(a for a in gallery if a[1]['id']==k) for k in ids]
    releases={
        'dallas-pair':select('tex_bos-1','tex_bos-2'),
        'eden-pair':select('eden-1','eden-2'),
        'rose-and-t51':select('rose','t51'),
        'texas-characters':groups['library'],
        'texas-uniforms':groups['uniforms']
    }
    version=versions.pop()
    records=[pack(args.out,name,actors,maps,version) for name,actors in releases.items()]
    (args.out/'checksums.json').write_text(json.dumps(records,indent=2)+'\n')

if __name__=='__main__':
    main()
