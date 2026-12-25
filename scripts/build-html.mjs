import {press} from './audio/press.mjs';
import {tabIcon} from './tab-icon.mjs';
import {terminalSkin,portraits as roster} from './terminal/resources.mjs';
import {inline} from './bundle.mjs';
import {mkdir,readdir,readFile,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
const target=process.argv[2]||'dist/owb-texas-3d.html';
const data=async (p,type)=>'data:'+type+';base64,'+(await readFile(p)).toString('base64');
let fonts='';
for(const file of (await readdir('vendor/fonts')).sort()){
  const [_,family,weight]=file.match(/(.+)-(\d+)\.woff2/);
  fonts+=`@font-face{font-family:${family};font-style:normal;font-weight:${weight};font-display:swap;src:url(${await data('vendor/fonts/'+file,'font/woff2')}) format('woff2')}`;
}
const art=await Promise.all(['texas','bands','dispatches','flock','outfits'].map(async n=>'--'+n+':url('+await data('src/ui/art/'+n+'.webp','image/webp')+')'));
const wear='--wear:url('+await data('src/ui/art/wear.png','image/png')+')';
const css=(await Promise.all(['hud','panels','campaign','wardrobe','photography','field','council','journey','touch','moments','cover','map-controls','advisors','primer'].map(file=>readFile('src/ui/'+file+'.css','utf8')))).join('\n');
let notices=await readFile('THIRD_PARTY_NOTICES.md','utf8')+'\n'+await readFile('SOURCES.md','utf8');
for(const file of (await readdir('vendor/licenses')).sort())notices+='\n\n'+file+'\n'+await readFile('vendor/licenses/'+file,'utf8');
notices+='\n\nGame-icons.net glyphs, credited by artist\n'+(await readdir('vendor/icons')).sort().join('\n');
const consoleStyle=await terminalSkin(['device','console','armory','terminal-studio']);
const castDirectory='src/ui/art/cast';
const castFiles=(await readdir(castDirectory)).sort();
const required=roster.map(id=>id+'.webp').sort();
if(castFiles.length!==required.length||castFiles.some((file,i)=>file!==required[i])){
  throw Error('The opening needs both portraits of every nation, all optional looks and both pieces of the dial.');
}
const portraits=await Promise.all(castFiles.map(async file=>{
  if(!/^[a-z0-9_-]+\.webp$/.test(file))throw Error('Unexpected cast artwork '+file);
  return '[data-portrait="'+file.slice(0,-5)+'"]{background-image:url('+await data(castDirectory+'/'+file,'image/webp')+')}';
}));
const prologue=await readFile('src/ui/prologue.css','utf8')+await readFile('src/ui/receiver.css','utf8');
const js=await inline('src/ui/main.mjs');
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; media-src data: blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">
${tabIcon}
<meta name="theme-color" content="#141614">
<title>Afterworld × OWB Texas</title>
<style>${fonts}:root{${[...art,wear].join(';')}}${css}${consoleStyle}${prologue}${portraits.join('')}</style>
</head><body data-theme="amber">
<canvas id="tabletop" aria-label="3D Texas command map"></canvas><div id="markers"></div>
<div class="vignette"></div><main id="main"></main><div id="overlay"></div><div class="raster"></div>
<div id="toasts" role="status" aria-live="polite"></div><div id="tip" role="tooltip" hidden></div>
<input type="file" id="upload" accept=".json,application/json" hidden>
<noscript>Enable JavaScript and WebGL2 to play this local campaign.</noscript>
<script type="text/plain" id="third-party-notices">${notices.replaceAll('<','&lt;')}</script>
${await press()}<script>${js}</script>
</body></html>`;
await mkdir(dirname(target),{recursive:true});await writeFile(target,html);
console.log(target+' · '+Buffer.byteLength(html).toLocaleString('en-US')+' bytes · offline');
