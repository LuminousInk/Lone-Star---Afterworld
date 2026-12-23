// Compile a pocket edition of the 39 starts. The opening screen stays
// focused on the pair. Costs, band names and spoilers live in this file.
import {join} from 'node:path';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {openBrowser} from '../browser.mjs';
import {tabIcon} from '../tab-icon.mjs';
import {ORIGINS,REGIONS} from '../../src/sim/canon_texas.mjs';
import {lineup} from './lineup.mjs';
import {routes} from './scouting.mjs';
const [out='.work/atlas',draft='',gameFile='dist/owb-texas-3d.html']=process.argv.slice(2);
const game='https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/';
const enc=b=>b.toString('base64');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const path=f=>join(out,f);
const read=f=>readFile(f,'utf8');
const sha=b=>createHash('sha256').update(b).digest('hex');
await mkdir(out,{recursive:true});
const patrols=['layout','plates'].includes(draft)?JSON.parse(await read(path('scouts.json'))):await routes();
if(draft!=='layout')await writeFile(path('scouts.json'),JSON.stringify(patrols,null,2)+'\n');
const asset=async f=>'data:image/webp;base64,'+enc(await readFile('src/ui/art/'+f+'.webp'));
const plates=async()=>{
  if(draft==='layout')return JSON.parse(await read(path('index.json')));
  const entry="import {drawStandard} from './src/render/standards.mjs';window.flag=drawStandard";
  const script=(await build({stdin:{contents:entry,resolveDir:process.cwd()},write:false,
    platform:'browser',bundle:true,format:'iife',loader:{'.svg':'text'}})).outputFiles[0].text;
  await writeFile(path('paint.html'),'<!doctype html><meta charset="UTF-8"><script>'+script+'</script>');
  const {browser,page,errors,warnings,requests}=await openBrowser(path('paint.html'));
  try{
    const result={};
    await page.evaluate(async src=>{
      const sky=new Image();sky.src=src;await sky.decode();
      window.picture=async(id,far,near)=>{
        const w=688,h=488;
        const c=document.createElement('canvas');
        c.width=w;c.height=h;
        const g=c.getContext('2d');
        g.imageSmoothingQuality='high';
        const factor=Math.max(w/sky.width,h/sky.height);
        g.drawImage(sky,(w-sky.width*factor)*.63,0,sky.width*factor,sky.height*factor);
        for(const [uri,center,k] of [[far,.305,.91],[near,.71,1.002]]){
          const im=new Image();im.src=uri;await im.decode();
          const wide=h*k*im.width/im.height;
          g.drawImage(im,w*center-wide*.5,h*(1-k),wide,k*h);
        }
        const scene=c.toDataURL('image/webp',.90);
        c.width=240;c.height=150;
        flag(g,id,240,true);
        return {scene,colors:c.toDataURL('image/webp',.96)};
      };
    },await asset('texas'));
    for(const {id} of patrols){
      result[id]=await page.evaluate(args=>window.picture(...args),[id,await asset('cast/far-'+id),await asset('cast/'+id)]);
    }
    assert.deepEqual([...errors,...warnings,...requests],[]);
    for(const key of ['scene','colors'])assert.equal(new Set(Object.values(result).map(p=>p[key])).size,39);
    await writeFile(path('index.json'),JSON.stringify(result));
    return result;
  }finally{await browser.close()}
};
const plate=await plates();
if(draft==='plates'){console.log('Rendered',Object.keys(plate).length,'plates');process.exit(0)}
const boundary=JSON.parse(await read('vendor/texas.geojson')).geometry.coordinates[0];
const map=([lon,lat])=>[60+(lon+100)*8.6,58+(31.1-lat)*10].map(x=>+x.toFixed(2));
const outline='M'+boundary.map(r=>map(r).join(' ')).join('L')+'Z';
const receipt=await readFile(gameFile).then(sha);
function location(region){
  const [x,y]=map([region.lon,region.lat]);
  return '<svg viewBox="0 0 120 116" aria-hidden="true"><use href="#texas"/><circle cx="'+x+'" cy="'+y+'" r="9" fill="none" stroke="#fbd37e" stroke-width="1.8"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="#fbd37e" stroke="#1a1712" stroke-width="1.7"/></svg>';
}
const ord=i=>String(i).padStart(2,'0');
const groupLabels={core:'Original five',texas:'Texas',expedition:'Expeditions',alternate:'Other scenarios'};
const drink=n=>(n/10).toFixed(1);
const quantity=(number,noun)=>number+' '+noun+(number===1?'':'s');
function reserve(o){
  const {out,other}=o;
  const next=(other.arrived===out.arrived?'also arrives on day ':'arrives on day ')+other.arrived;
  return '<p>Send <b>'+esc(o.band[1].name)+'</b> instead and the band '+next+' with '+drink(other.pack.water)+' water. It spends '+other.fuel+' fuel.</p>';
}
function finding(o){
  const p=o.out;
  if(p.crisis)return '<p>The council interrupts with <b>'+esc(p.crisis)+'</b>. Resolve that choice before you issue another order.</p>';
  const c=p.cache;
  return '<p>Choose <b>Scavenge</b> at '+esc(o.ruin||o.where)+'. On day '+c.day+' the band reports <b>'+esc(c.notice.replace(/\b1 stims\b/g,'1 stim'))+'</b>. Loose scrap stays at the site.'+
    (c.ideas.length?' Check Ideas for '+esc(c.ideas[0])+'.':'')+(c.council?' The council calls for <b>'+esc(c.council)+'</b>.':'')+'</p>';
}
function card(row){
  const {id,n,home,where,band,out,file}=row;
  const r=ORIGINS[id],pic=plate[id],leader=esc(r.leader),name=esc(r.name);
  const label=esc(r.specialty),near=lineup[id][0]-1;
  const head='<figure><img src="'+pic.scene+'" width="688" height="488" alt="'+esc(band[1-near].name+' and '+band[near].name)+'">'+
    '<span>'+ord(n)+'<i>'+esc(r.tag)+'</i></span>'+location(REGIONS[r.home])+'</figure>';
  const people=band.map(b=>'<li><b>'+esc(b.name)+'</b><span>'+b.pop+' people · '+quantity(b.gear.powerArmor,'suit')+' · '+quantity(b.gear.scrapBikes,'bike')+'</span></li>').join('');
  const found=out.topics.length?'<p><b>Ideas on arrival</b> · '+out.topics.map(esc).join(' / ')+'.</p>':'';
  return '<article id="'+id+'" data-group="'+r.group+'">'+head+
    '<div class="body"><div class="tag">'+label+'</div><h2>'+name+'</h2><p class="by">'+leader+' · '+(r.route?'Near ':'')+esc(home)+'</p><p class="premise">'+esc(r.tension)+'</p>'+
    '<div class="line"><span>First survey · band 01</span><b>'+esc(where)+'</b><i>Day '+out.arrived+'</i></div>'+
    '<details><summary>Compare the two bands</summary><div class="paper"><ol>'+people+'</ol><p>Send <b>'+esc(band[0].name)+'</b> to '+esc(where)+'. The band spends '+out.fuel+' fuel and arrives on day '+out.arrived+' with '+drink(out.pack.water)+' water.</p>'+reserve(row)+'</div></details>'+
    '<details><summary>See the first discovery</summary><div class="paper">'+found+finding(row)+'</div></details></div>'+
    '<div class="foot"><a href="'+file+'" title="Open the wiki file for '+name+'"><img width="240" height="150" src="'+pic.colors+'" alt=""><span class="external">Wiki flag</span></a>'+
    '<a data-game class="show" aria-label="See '+name+' on dial" href="'+game+'#nations-'+id+'">See on dial <span>→</span></a></div></article>';
}
const fontNames=['anton-400','ibm-plex-mono-500','barlow-condensed-700','barlow-semi-condensed-500'];
let fonts='',notes='';
for(const [i,f] of fontNames.entries()){
  fonts+='@font-face{font-family:f'+i+';src:url(data:font/woff2;base64,'+enc(await readFile('vendor/fonts/'+f+'.woff2'))+') format("woff2");font-display:swap}';
  notes+=esc(await read('vendor/licenses/'+f.slice(0,-4)+'.txt'))+'\n';
}
notes+=esc(await read('vendor/licenses/us-atlas.txt'));
const opt=Object.entries(groupLabels).map(([key,value])=>'<option value="'+key+'">'+value+'</option>').join('');
let html=await read('docs/start-atlas.template.html');
for(const [token,fill] of Object.entries({ICON:tabIcon,FONTS:fonts,LICENSES:notes,MARK:outline,LIST:patrols.map(card).join(''),GAME:game,GROUPS:opt,CHECK:receipt.slice(0,12)})){
  assert.ok(html.includes('@@'+token+'@@'),token);
  html=html.replaceAll('@@'+token+'@@',()=>fill);
}
assert.doesNotMatch(html,/@@[A-Z]+@@/);
await writeFile(path('first-patrols.html'),html);
console.log('39 positions',Buffer.byteLength(html),sha(html),receipt);
