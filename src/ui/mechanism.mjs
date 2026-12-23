import {GEAR} from '../sim/constants.mjs';

// Display parts have no clocks or game state. Each digit sits behind its own window.
export function fasteners(){
  return '<span class="fasteners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
}
export function counter(n,places=1){
  const value=String(n>>>0).padStart(places,'0');
  return `<span class="counter">${Array.from(value,d=>'<i>'+d+'</i>').join('')}</span>`;
}
export function illustration(item){
  if(!Object.hasOwn(GEAR,item))return '';
  return `<span aria-hidden="true" class="kit-picture ${item}" style="--object:var(--${item})"></span>`;
}
export function grille(){
  return '<span class="relief" aria-hidden="true"></span>';
}
