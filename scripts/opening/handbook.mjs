// Regenerate the player-facing dial order and check the source links.
// The offline game itself never makes a request to the wiki or Site.
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {FACTIONS,ORIGINS,sites} from '../../src/sim/canon_texas.mjs';

const game='https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/#';
export async function handbook(){
  const sources=(await readFile('SOURCES.md','utf8')).split('\n')
    .filter(row=>row.startsWith('| ')&&row.includes('wiki/File:'))
    .map(row=>row.split('|').map(cell=>cell.trim()));
  const byTag=new Map(sources.map(row=>[row[1],row]));
  assert.equal(byTag.size,FACTIONS.length);
  const lines=[
    '# Pick a starting nation',
    '',
    'Select a name to see both founding bands on the [nation dial]('+game+'nations). The game waits for **Choose nation → Begin campaign**. In the offline file, turn to the same number or use **Browse** to search by name.',
    '',
    '## A first campaign',
    '',
    '- [Eden]('+game+'nations-eden) starts at Junction. Try the [guided week]('+game+'learn) to learn how exploring changes the needs of the band on the road.',
    '- [Texan Brotherhood]('+game+'nations-tex_bos) starts in Dallas. Take the armored patrol to Waco and see how far your fuel will carry you.',
    '- [Lone Star]('+game+'nations-lon_star) starts in Abilene. Use your trading position to keep the roads supplied.',
    '- [Unity of Austin]('+game+'nations-austin) starts with Mayor Keats and a divided council. Crusher’s ultimatum is available under **Try a moment**.',
    '- [Shale’s Army]('+game+'nations-shale) turns the endgame around. Play as the force that issues the demand.',
    '',
    '## All 39 positions',
    '',
    'The game uses [original campaign flags](../artifacts/frontier/interface/campaign-flags.jpg). The **Wiki flag** links open the separate OWB image records. [See the two models at every position](../artifacts/frontier/interface/starting-bands.jpg).',
    '',
    '| Dial | Nation | Start | Specialty | Wiki flag |',
    '| ---: | --- | --- | --- | --- |'
  ];
  for(const [i,id] of FACTIONS.entries()){
    const {name,tag,specialty,home,route}=ORIGINS[id];
    const row=byTag.get(tag);
    assert.ok(row,id);
    const url=row[6].match(/\[File\]\((https:\/\/oldworldblues\.wiki\.gg\/wiki\/File:[^ )]+)\)/)?.[1];
    assert.ok(url,tag);
    const site=(route?'Near ':'')+sites(home);
    const n=String(i+1).padStart(2,'0');
    lines.push('| '+n+' | ['+name+']('+game+'nations-'+id+') | '+site+' | '+specialty+' | ['+tag+']('+url+') |');
  }
  lines.push('','Five governments have active bands by default. Choosing another nation adds it as a sixth. Some starts are field expeditions, later governments or alternate starts. See the [source register](../SOURCES.md) for the distinction.','');
  return lines.join('\n');
}
if(process.argv[1]?.endsWith('/handbook.mjs')){
  const result=await handbook();
  if(process.argv.includes('--write'))await writeFile('docs/NATIONS.md',result);
  else assert.equal(await readFile('docs/NATIONS.md','utf8'),result);
  console.log('Matched all',FACTIONS.length,'dial positions and wiki file links to the current roster.');
}
