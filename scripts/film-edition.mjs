// Preserve the player's own opening with the new field build.
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const [original,bundle,destination]=process.argv.slice(2);
const old=await readFile(original,'utf8'),game=await readFile(bundle,'utf8');
const marker='<body data-theme="amber">',end='<canvas id="tabletop"';
const clip=old.slice(old.indexOf(marker)+marker.length,old.indexOf(end));
assert(clip.includes('<dialog id="screening"')&&clip.includes('data:video/mp4;base64,')&&game.includes(marker));
await writeFile(destination,game.replace(marker,()=>marker+clip));
