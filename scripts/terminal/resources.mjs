// This manifest is shared by the offline game and the model viewers.
// Embed the same pressed and released control parts on all three pages.
import {readFile} from 'node:fs/promises';

import {FACTIONS} from '../../src/sim/canon_texas.mjs';
import {looks} from '../../src/sim/appearances.mjs';
import {GEAR_KEYS} from '../../src/sim/constants.mjs';
export const plate=['enamel','resin','screw','red','down','vent','abrasion','bloom'];
export const parts=[...plate,...GEAR_KEYS];
export const gameFontCount=6;
export const portraits=[...FACTIONS,...FACTIONS.map(id=>'far-'+id),
  ...Object.keys(looks).map(id=>'look-'+id),'drum','scale'];
export const gameImageCount=27+parts.length+portraits.length;
export async function terminalSkin(sheets=[],selection=parts){
  const assets=await Promise.all(selection.map(async name=>{
    const data=await readFile('src/ui/art/terminal/'+name+'.webp');
    return '--'+name+':url(data:image/webp;base64,'+data.toString('base64')+')';
  }));
  const styles=await Promise.all(['hardware',...sheets].map(s=>readFile('src/ui/'+s+'.css','utf8')));
  return ':root{'+assets.join(';')+'}\n'+styles.join('\n');
}
