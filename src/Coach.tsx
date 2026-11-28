/**
 * Public module surface. tests/coach.test.ts imports `askCoach` and
 * `builtInTip` from this path and exercises them against the real Worker, so
 * the specifier stays stable while the client, the offline tips and the panel
 * live in separate modules.
 */
export { askCoach, type CoachOptions } from './coach/client';
export { builtInTip, questions, noGuidance, type Intent } from './coach/tips';
export { Coach } from './coach/CoachPanel';
