"""Convert the original wordmark to paths for the 3D foundry."""
import json
from io import BytesIO
from pathlib import Path
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen


class Pen(BasePen):
    def __init__(self, font, left):
        super().__init__(font)
        self.left=left
        self.paths=[]

    def _moveTo(self, a):
        self.paths.append([])
        self._lineTo(a)

    def _lineTo(self,a):
        self.paths[-1].append([round(self.left+a[0],3),round(a[1],3)])

    def _curveToOne(self,a,b,c):
        self.draw([self._getCurrentPoint(),a,b,c])

    def _qCurveToOne(self,a,b):
        self.draw([self._getCurrentPoint(),a,b])

    def draw(self,vertices):
        for i in range(1,9):
            t=i/8
            current=vertices
            while len(current)>1:
                current=[(a+(b-a)*t,c+(d-c)*t) for (a,c),(b,d) in zip(current,current[1:])]
            self._lineTo(current[0])


def line(path,word,space):
    file=TTFont("vendor/fonts/"+path+".woff2")
    chars=file.getBestCmap()
    outlines=file.getGlyphSet()
    data=[]
    x=0
    for char in word:
        glyph=outlines[chars[ord(char)]]
        tool=Pen(outlines,x)
        glyph.draw(tool)
        if tool.paths:
            data.extend(tool.paths)
        x+=glyph.width+space*file['head'].unitsPerEm
    lo,hi,left,right=(min(y for row in data for x,y in row),max(y for row in data for x,y in row),
                      min(x for row in data for x,y in row),max(x for row in data for x,y in row))
    return [[[round((x-left)/(right-left)-.5,6),round((y-lo)/(hi-lo)-.5,6)] for x,y in row] for row in data]


folder=Path(sys.argv[1])
folder.mkdir(exist_ok=True,parents=True)
letters=[line('anton-400','AFTERWORLD',.036),line('barlow-condensed-700','OWB TEXAS',.231)]
(folder/'title.json').write_text(json.dumps(letters,separators=(',',':'))+'\n')
