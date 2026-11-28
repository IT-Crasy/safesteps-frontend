import type { ModuleId } from './contracts';
export const lessons: Record<ModuleId, {name:string; brief:string; icon:string}> = {
  register: {name:'Create a practice account', brief:'Get to know a sign-up form using a made-up name and email.', icon:'profile'},
  password: {name:'Choose a stronger password', brief:'Compare sample passwords and learn why uniqueness matters.', icon:'key'},
  mfa: {name:'Try a second sign-in check', brief:'Use a practice code from a pretend inbox.', icon:'shield'},
  recovery: {name:'Recover a practice account', brief:'Follow a safe way back into a fictional account.', icon:'loop'},
  scams: {name:'Spot a suspicious message', brief:'Pause and choose what to do in three everyday situations.', icon:'chat'},
};
