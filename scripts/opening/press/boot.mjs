// The editor renders the input into a fresh PNG. Never use the user's
// filename, path, metadata or untrusted markup as part of the generated file.
import {personal} from './ink.mjs';
import {FACTIONS} from '../../../src/sim/canon_texas.mjs';

async function start(){
  const designs=document.getElementById('personal-colours');
  const artwork=JSON.parse(designs.textContent);
  designs.remove();
  for(const id of FACTIONS){
    if(!Object.hasOwn(artwork,id))continue;
    const src=artwork[id];
    if(typeof src!=='string'||!/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(src))continue;
    // Decode before either texture cache can see this flag. Keep damaged
    // copies playable with the campaign design in each missing position.
    const image=new Image();
    image.src=src;
    try{await image.decode();personal.set(id,image)}catch{}
  }
  await import('../../../src/ui/main.mjs');
}
start();
