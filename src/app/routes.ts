import { modules, type ModuleId } from '../contracts';
import type { Route } from '../session';

/** Primary navigation. The tutor toolkit is reached from the footer instead. */
export const navigation = [
  ['home', 'Home'],
  ['learn', 'Learn'],
  ['knowledge', 'Knowledge'],
  ['progress', 'Progress'],
] as const;

export const pageTitles: Record<Exclude<Route, ModuleId>, string> = {
  home: 'Digital confidence starts here.',
  learn: 'Your practice path',
  knowledge: 'Knowledge library',
  progress: 'Your progress',
  volunteer: 'Volunteer toolkit',
};

export function isLesson(route: Route): route is ModuleId {
  return (modules as readonly string[]).includes(route);
}
