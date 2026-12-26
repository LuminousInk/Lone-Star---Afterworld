import base64, hashlib, sys
from pathlib import Path
src,out=Path(sys.argv[1]),Path(sys.argv[2])
html=src.read_text()
def asset(data,ext):
 assert len(data)<25*1024*1024
 name='texas-'+hashlib.sha256(data).hexdigest()[:14]+'.'+ext
 (out/name).write_bytes(data)
 return './'+name
start=html.index('data:video/mp4;base64,')
end=html.index('"',start)
video=asset(base64.b64decode(html[start+22:end],validate=True),'mp4')
page=html[:start]+video+html[end:]
page=page.replace("media-src data: blob:","media-src 'self' data: blob:").replace("script-src 'unsafe-inline'","script-src 'self'")
for _ in range(2):
 a=page.index('<script>');b=page.index('</script>',a)
 js=asset(page[a+8:b].encode(),'js')
 page=page[:a]+f'<script src="{js}">'+page[b:]
assert len(page.encode())<25*1024*1024
assert all(x not in html for x in ('dust-run','Dust Run','Practice drive','drill-art'))
assert all(x in html for x in ('Road book','Save this view','Road itinerary','Skip ›'))
(out/'index.html').write_text(page)
