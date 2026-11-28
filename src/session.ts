import { modules, type ModuleId } from './contracts';
export const routes = ['home', 'learn', ...modules, 'knowledge', 'progress', 'volunteer'] as const;
export type Route = typeof routes[number];
export const routeFor = (hash: string): Route => routes.find(r => `#${r}` === hash) ?? 'home';
export type Session = { done: ModuleId[]; before: number | null; after: number | null; large: boolean };
export const freshSession = (): Session => ({ done: [], before: null, after: null, large: false });
type Action = {type:'complete'; id:ModuleId} | {type:'before'|'after'; value:number} | {type:'text'; value:boolean} | {type:'reset'};
export function sessionReducer(s: Session, a: Action): Session {
  switch (a.type) {
    case 'complete': return s.done.includes(a.id) ? s : { ...s, done:[...s.done,a.id] };
    case 'before': case 'after': return Number.isInteger(a.value) && a.value >= 1 && a.value <= 5 ? {...s,[a.type]:a.value} : s;
    case 'text': return {...s,large:a.value};
    case 'reset': return freshSession();
  }
}
