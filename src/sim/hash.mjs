// Canonical JSON, then FNV-1a 64 on UTF-8 bytes. Neither object creation order
// nor whitespace in a portable file affects the result.
export function canonical(value) {
  if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
  if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
  return JSON.stringify(value);
}
export function fnv1a(str) {
  let h=0xcbf29ce484222325n;
  for(const byte of new TextEncoder().encode(str))h=BigInt.asUintN(64,(h^BigInt(byte))*0x100000001b3n);
  return h.toString(16).padStart(16,'0');
}
export const stateHash=s=>fnv1a(canonical(s));
