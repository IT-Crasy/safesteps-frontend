import type { ModuleId } from './contracts';
export const lessons: Record<ModuleId, {name:string; brief:string; icon:string}> = {
  register: {name:'Create a practice account', brief:'Join Willow Library and reserve a book for pickup.', icon:'profile'},
  password: {name:'Choose a stronger password', brief:'Protect your library reservation with a unique practice passphrase.', icon:'key'},
  mfa: {name:'Try a second sign-in check', brief:'Check your pickup notice from a new device.', icon:'shield'},
  recovery: {name:'Recover a practice account', brief:'Recover your library login and retrieve your pickup reference.', icon:'loop'},
  scams: {name:'Spot a suspicious message', brief:'Check three suspicious requests before collecting your book.', icon:'chat'},
};
