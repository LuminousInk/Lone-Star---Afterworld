// Standalone, offline model viewer. No game data or remote dependencies.
import {validLook} from '../../src/sim/appearances.mjs';
import {tabIcon} from '../tab-icon.mjs';
import {plate,terminalSkin} from '../terminal/resources.mjs';
import {inline} from '../bundle.mjs';
import {mkdir,readdir,readFile,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
const [file='.work/crew/texas-models.html',...ids]=process.argv.slice(2);
if(ids.some(id=>!validLook(id))||new Set(ids).size!==ids.length)throw Error('Unknown model');
let faces='';
for(const name of (await readdir('vendor/fonts')).sort()){
  const [,face,weight]=name.match(/(.+)-(\d+)\.woff2/);
  faces+='@font-face{font-family:'+face+';font-weight:'+weight+';font-display:swap;src:url(data:font/woff2;base64,'+(await readFile('vendor/fonts/'+name)).toString('base64')+')}';
}
const body=await inline('scripts/crew/portable.mjs');
const css=await readFile('src/ui/wardrobe.css','utf8')+
  await terminalSkin(['terminal-studio'],plate);
let licenses=await readFile('THIRD_PARTY_NOTICES.md','utf8');
for(const name of ['three','makehuman-cc0','anton','barlow-condensed','barlow-semi-condensed','ibm-plex-mono']){
  licenses+='\n'+(await readFile('vendor/licenses/'+name+'.txt','utf8'));
}
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; connect-src 'none'; object-src 'none'; base-uri 'none'">
${tabIcon}
<meta name="theme-color" content="#141614">
<title>Texas • Field Models</title>
<style>body{margin:0;background:#111412;overflow:hidden;color:#fff5dc}${faces}${css}</style></head>
<body data-models="${ids.join(',')}"><noscript>Enable JavaScript and WebGL2 to view the models.</noscript>
<script type="text/plain" id="notices">${licenses.replaceAll('<','&lt;')}</script>
<script>${body}</script></body></html>`;
await mkdir(dirname(file),{recursive:true});await writeFile(file,html);
console.log(file,Buffer.byteLength(html),'bytes');
