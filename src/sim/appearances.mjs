// Optional visual overrides. These identifiers are saved on the individual
// band and never grant a weapon, a new leader or a combat modifier.
export const looks=Object.freeze({scout:'Feather scout',mohawk:'Ridge gunner',rose:'Rose Assaultron',
  halo:'Halo commander',oracle:'Signal mystic'});
export const validLook=id=>typeof id==='string'&&Object.hasOwn(looks,id);
