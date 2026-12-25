// A self-contained file holds media as inert text, outside the JS parser.
// Decode only the selected record or film. Revoke the previous source on
// replacement, and preserve the active one when the page enters the bfcache.
function media(id){
  const slot=document.getElementById(id);
  if(!slot||!['audio/mpeg','video/webm','video/mp4'].includes(slot.type))throw Error('Missing media '+id);
  const encoded=slot.textContent;
  const chunks=[],stride=4*65536;
  for(let start=0;start<encoded.length;start+=stride){
    const part=encoded.slice(start,start+stride);
    if(Uint8Array.fromBase64)chunks.push(Uint8Array.fromBase64(part));
    else{
      const raw=atob(part),data=new Uint8Array(raw.length);
      for(let i=0;i<data.length;i++)data[i]=raw.charCodeAt(i);
      chunks.push(data);
    }
  }
  return new Blob(chunks,{type:slot.type});
}
export async function decodeRecord(context,id){
  return context.decodeAudioData(await media('record-'+id).arrayBuffer());
}
export function attachMedia(player,id){
  const source=URL.createObjectURL(media(id));
  player.src=source;
  return ()=>{
    player.pause();
    if(player.getAttribute('src')===source){
      player.removeAttribute('src');player.load();
    }
    // WebKit can still be closing an earlier range request on this turn.
    setTimeout(()=>URL.revokeObjectURL(source),1500);
  };
}
