import {ORIGINS} from '../sim/canon_texas.mjs';
import {source} from '../assets/symbols.mjs';
const paths={
  elevation:'M4 12h16M6 8l6-5 6 5M6 16l6 5 6-5',
  cube:'M12 2 21 7 21 17 12 22 3 17 3 7ZM3 7 12 12 21 7M12 12V22M7.5 4.5 16.5 9.5',
  receiver:'M3 8h18v12H3zM4 8l14-5M6 12h5M6 15h5M6 18h5M19 14a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  playlist:'M4 6h16M4 12h8M4 18h8M16 10l5 4-5 4z',
  previousRecord:'M5 5v14M19 5L8 12l11 7z',
  nextRecord:'M19 5v14M5 5l11 7-11 7z',
  reel:'M2 5h20v14H2zM5 5v14M19 5v14M2 9h3m14 0h3M2 15h3m14 0h3M10 9l5 3-5 3z',
  sound:'M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 0 1 0 8 M19 5a10 10 0 0 1 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
  settings:'M3 6h8m4 0h6M3 12h3m4 0h11M3 18h12m4 0h2 M11 4h4v4h-4zM6 10h4v4H6zM15 16h4v4h-4z',
  save:'M4 3h13l4 4v14H3V3zM8 3v7h8V3M7 21v-7h10v7',
  load:'M3 10V5h6l2 2h9v3M2 11h20l-3 9H4z',
  download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  dice:'M3 4h18v16H3zM7 8h.1M17 8h.1M7 16h.1M17 16h.1M12 12h.1',
  arrow:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7-7-7 7 7 7',
  next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',
  close:'M5 5l14 14M19 5 5 19',check:'M3 12l6 6L21 5',
  plus:'M4 12h16M12 4v16',minus:'M4 12h16',
  target:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 1v6m0 10v6M1 12h6m10 0h6',
  map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
  home:'M2 11L12 3l10 8M5 9v12h5v-7h4v7h5V9',
  more:'M4 6h16M4 12h16M4 18h16',help:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M9 9a3 3 0 1 1 3 3v2m0 3v.1',
  time:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 6v6l4 2',
  warn:'M2 21 12 3l10 18zM12 10v4m0 3v.1',
  list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
  sun:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M20 4l-2 2M4 20l2-2',
  flag:'M5 22V3c5-4 9 4 16 0v11c-7 4-11-4-16 0',
  camera:'M3 6h5l2-3h4l2 3h5v14H3ZM16.5 13a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0Z',
  expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  swap:'M3 8h18l-4-4M21 16H3l4 4',
  lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4'
};
const fills={star:'M12 1l3 7.4 8 .62-6 5.3 1.9 7.7-6.9-4.3L5.1 22 7 14.3 1 9l8-.62Z',
  pause:'M5 4h5v16H5zM14 4h5v16h-5z',play:'M6 3l15 9-15 9z',
  fast:'M2 4l10 8-10 8zm10 0 10 8-10 8z',skip:'M2 4l13 8-13 8zm15 0h4v16h-4z',
  heart:'M12 21C8 17 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-6 9-10 13'};
export function sprite(){
  let str='';
  for(const [key,svg] of Object.entries(source))
    str+=svg.replace(/<svg[^>]*>/,'<symbol id="ico-'+key+'" viewBox="0 0 512 512">').replaceAll('fill="#000"','fill="currentColor"').replace('</svg>','</symbol>');
  for(const [k,d] of Object.entries(paths))str+='<symbol viewBox="0 0 24 24" id="ico-'+k+'"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/></symbol>';
  for(const [k,d] of Object.entries(fills))str+='<symbol viewBox="0 0 24 24" id="ico-'+k+'"><path d="'+d+'" fill="currentColor"/></symbol>';
  return '<svg aria-hidden="true" class="sprite" xmlns="http://www.w3.org/2000/svg"><defs>'+str+'</defs></svg>';
}
export const icon=(name,cls='')=>'<svg class="ico '+cls+'" focusable="false" aria-hidden="true"><use href="#ico-'+name+'"/></svg>';
const star='M50 24 56 42 76 42 60 54 66 73 50 62 34 73 40 54 24 42 44 42Z';
export function crest(id) {
  const gear=Array.from({length:12},(_,i)=>'<path d="M45 21V13h10v8" transform="rotate('+i*30+' 50 50)" />').join('');
  const logo={
    tex_bos:'<g fill="none" stroke="currentColor" stroke-width="5"><circle cx="50" cy="50" r="29"/>'+gear+'</g><path d="M50 7 56 23V58L50 66 44 58V23ZM32 57H68L65 63H55V78H59L50 87 41 78H45V63H35Z"/><path d="M1 24 38 33V42L7 36ZM8 41 38 46V53L14 51ZM99 24 62 33V42L93 36ZM92 41 62 46V53L86 51Z"/>',
    lon_star:'<circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="4"/><path d="'+star+'" transform="translate(-35 -34) scale(1.7)"/>'+Array.from({length:5},(_,i)=>'<circle cx="50" cy="7" r="5" transform="rotate('+i*72+' 50 50)"/>').join(''),
    alamo:'<path fill-rule="evenodd" d="M10 81V41H22V32Q33 33 39 25Q50 11 61 25Q67 33 78 32V41H90V81H60V64Q50 49 40 64V81ZM20 58H28V72H20ZM72 58H80V72H72ZM50 29 52 36 59 36 54 40 56 47 50 43 44 47 46 40 41 36 48 36Z"/><path d="M4 85H96V90H4Z"/>',
    austin:'<g fill="none" stroke="currentColor" stroke-width="4">'+[0,60,120].map(n=>'<ellipse cx="50" cy="50" rx="43" ry="17" transform="rotate('+n+' 50 50)"/>').join('')+'</g><circle cx="50" cy="50" r="10"/>',
    shale:'<path d="M6 10 30 27 25 64 12 46ZM94 10 70 27 75 64 88 46Z"/><use href="#ico-skull-crossed-bones" x="14" y="12" width="72" height="81"/>'
  };
  const o=ORIGINS[id],glyph=o?.glyph||'star';
  const border=o?.group==='alternate'?'M50 3 93 26V74L50 97 7 74V26Z':o?.group==='expedition'?'M50 3 97 50 50 97 3 50Z':'M10 9H90V55Q90 76 50 94Q10 76 10 55Z';
  const ext='<path d="'+border+'" stroke="currentColor" fill="none" stroke-width="4"/><use href="#ico-'+glyph+'" x="22" y="20" width="56" height="56"/>';
  return '<svg class="crest"  viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">'+(logo[id]||ext)+'</svg>';
}
