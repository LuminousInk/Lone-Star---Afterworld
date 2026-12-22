// The four states travel inside a save. Adding a weather roll cannot move a battle roll.
export const STREAMS=['world','battle','events','ai'];
export function next(stream) {
  let [a,b,c,d]=stream;
  const t=(a+b+d)>>>0;
  stream[0]=(b^(b>>>9))>>>0;
  stream[1]=(c+(c<<3))>>>0;
  stream[2]=(((c<<21)|(c>>>11))+t)>>>0;
  stream[3]=(d+1)>>>0;
  return t;
}
export function makeRng(seed){
  let k=seed>>>0;
  function split(){
    k=(k+0x9e3779b9)>>>0;
    let x=Math.imul(k^(k>>>16),0x21f0aaad);
    x=Math.imul(x^(x>>>15),0x735a2d97);
    return (x^(x>>>15))>>>0;
  }
  return Object.fromEntries(STREAMS.map(key=>{
    const state=[split(),split(),split(),split()];
    for(let i=0;i<15;i++)next(state);
    return [key,state];
  }));
}
export const roll=(s,key,n)=>Math.floor(next(s.rng[key])*n/4294967296);
export const choose=(s,key,a)=>a[roll(s,key,a.length)];
