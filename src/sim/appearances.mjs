// Appearance alone never grants equipment, the services of a recruit,
// a change of faction leadership or a combat advantage.
export const originals=Object.freeze({scout:'Feather scout',mohawk:'Ridge gunner',rose:'Rose Assaultron',
  halo:'Halo commander',oracle:'Signal mystic'});
export const suits=Object.freeze({t51:'T-51 pilot',patrol:'Patrol armor',foundry:'Foundry armor',recon:'Recon armor'});
export const guests=Object.freeze({flint:'Red lens',marshal:'Brass marshal',ribbon:'Red scarf',witch:'Geiger witch',
  duelist:'Filter duelist',ranger:'Vault ranger',warden:'Ash warden'});
export const looks=Object.freeze({...originals,...suits,...guests});
export const validLook=id=>typeof id==='string'&&Object.hasOwn(looks,id);
